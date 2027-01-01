use crate::{
    outcome::{Failure, Reason, NO_PACKAGE_FOUND, UPDATE_NOT_APPLICABLE},
    process::{self, Output},
    table,
};
use serde::{Deserialize, Serialize};
use std::{collections::HashSet, io, thread, time::Duration};

const ELLIPSIS: char = '…';
const UNINSTALL_POLL_INTERVAL: Duration = Duration::from_secs(2);
const UNINSTALL_POLL_ATTEMPTS: usize = 15;

#[derive(Clone, Debug, Serialize)]
pub struct Package {
    pub id: String,
    pub name: String,
    pub installed: String,
    pub available: String,
    pub source: Option<String>,
    pub pinned: bool,
}

#[derive(Debug, PartialEq, Eq, Serialize)]
pub struct Pin {
    pub id: String,
    pub name: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct Target {
    pub id: String,
    pub source: Option<String>,
    pub auto_accept: bool,
    pub include_pinned: bool,
}

#[derive(Clone, Serialize)]
#[serde(tag = "kind", content = "value", rename_all = "camelCase")]
pub enum Progress {
    Line(String),
    RefreshingSources,
    RetryingWithoutSilent,
    Uninstalling,
    Installing,
}

type Report<'a> = &'a dyn Fn(Progress);

fn execute(arguments: &[&str]) -> io::Result<Output> {
    process::run(arguments, |_| {})
}

fn execute_reported(arguments: &[&str], report: Report) -> io::Result<u32> {
    process::run(arguments, |line| report(Progress::Line(line.to_owned())))
        .map(|output| output.code)
}

fn refresh_sources() -> io::Result<Output> {
    execute(&["source", "update", "--disable-interactivity"])
}

pub fn scan(include_unknown: bool, include_pinned: bool) -> Result<Vec<Package>, Failure> {
    let mut arguments = vec![
        "upgrade",
        "--accept-source-agreements",
        "--disable-interactivity",
    ];
    if include_unknown {
        arguments.push("--include-unknown");
    }
    if include_pinned {
        arguments.push("--include-pinned");
    }

    let (output, pins) = thread::scope(|scope| {
        let pins = scope.spawn(|| list_pins().unwrap_or_default());
        (execute(&arguments), pins.join().unwrap_or_default())
    });
    let mut output = output?;

    if Reason::from_code(output.code).is_fixed_by_source_refresh() {
        refresh_sources()?;
        output = execute(&arguments)?;
    }

    let pinned: HashSet<String> = pins.into_iter().map(|pin| pin.id).collect();
    let mut packages = parse_packages(&output.text, &pinned);

    if packages.is_empty() && !matches!(output.code, 0 | NO_PACKAGE_FOUND | UPDATE_NOT_APPLICABLE) {
        return Err(Failure::from_code(output.code));
    }
    if packages
        .iter()
        .any(|package| package.id.ends_with(ELLIPSIS))
    {
        restore_truncated_ids(&mut packages, &installed_package_ids());
        for package in &mut packages {
            package.pinned = pinned.contains(&package.id);
        }
    }

    Ok(packages)
}

fn parse_packages(text: &str, pinned: &HashSet<String>) -> Vec<Package> {
    let mut seen = HashSet::new();

    table::parse(text)
        .into_iter()
        .filter_map(|row| {
            let mut columns = row.into_iter();
            let name = columns.next()?;
            let id = columns.next()?;
            let installed = columns.next()?;
            let available = columns.next().filter(|version| !version.is_empty())?;
            let source = columns.next().filter(|source| !source.is_empty());

            seen.insert(id.clone()).then(|| Package {
                pinned: pinned.contains(&id),
                id,
                name,
                installed,
                available,
                source,
            })
        })
        .collect()
}

fn installed_package_ids() -> Vec<String> {
    let path = std::env::temp_dir().join(format!("winget-portable-{}.json", std::process::id()));
    let _ = execute(&[
        "export",
        "--output",
        &path.to_string_lossy(),
        "--accept-source-agreements",
        "--disable-interactivity",
    ]);
    let exported = std::fs::read_to_string(&path).unwrap_or_default();
    let _ = std::fs::remove_file(&path);
    parse_exported_ids(&exported)
}

fn parse_exported_ids(json: &str) -> Vec<String> {
    #[derive(Deserialize)]
    #[serde(rename_all = "PascalCase")]
    struct Export {
        sources: Vec<Source>,
    }

    #[derive(Deserialize)]
    #[serde(rename_all = "PascalCase")]
    struct Source {
        packages: Vec<Entry>,
    }

    #[derive(Deserialize)]
    #[serde(rename_all = "PascalCase")]
    struct Entry {
        package_identifier: String,
    }

    serde_json::from_str::<Export>(json.trim_start_matches('\u{feff}'))
        .map(|export| {
            export
                .sources
                .into_iter()
                .flat_map(|source| source.packages)
                .map(|entry| entry.package_identifier)
                .collect()
        })
        .unwrap_or_default()
}

fn restore_truncated_ids(packages: &mut [Package], installed: &[String]) {
    for package in packages {
        let Some(prefix) = package.id.strip_suffix(ELLIPSIS) else {
            continue;
        };
        let mut matches = installed.iter().filter(|id| id.starts_with(prefix));
        if let (Some(id), None) = (matches.next(), matches.next()) {
            package.id = id.clone();
        }
    }
}

fn selector<'a>(id: &'a str, source: Option<&'a str>) -> Vec<&'a str> {
    let mut arguments = match id.strip_suffix(ELLIPSIS) {
        Some(prefix) => vec!["--id", prefix],
        None => vec!["--id", id, "--exact"],
    };
    if let Some(source) = source.filter(|source| !source.ends_with(ELLIPSIS)) {
        arguments.extend(["--source", source]);
    }
    arguments
}

impl Target {
    fn arguments<'a>(&'a self, command: &'a str, silent: bool) -> Vec<&'a str> {
        let mut arguments = vec![command];
        arguments.extend(selector(&self.id, self.source.as_deref()));
        arguments.push("--disable-interactivity");
        if self.auto_accept {
            arguments.extend(["--accept-source-agreements", "--accept-package-agreements"]);
        }
        if silent {
            arguments.push("--silent");
        }
        arguments
    }

    fn upgrade_arguments(&self, silent: bool) -> Vec<&str> {
        let mut arguments = self.arguments("upgrade", silent);
        arguments.push("--include-unknown");
        if self.include_pinned {
            arguments.push("--include-pinned");
        }
        arguments
    }
}

fn attempt<'a>(
    arguments: impl Fn(bool) -> Vec<&'a str>,
    silent: bool,
    report: Report,
) -> Result<(), Failure> {
    let mut code = execute_reported(&arguments(silent), report)?;

    if Reason::from_code(code).is_fixed_by_source_refresh() {
        report(Progress::RefreshingSources);
        refresh_sources()?;
        code = execute_reported(&arguments(silent), report)?;
    }
    if silent && Reason::from_code(code) == Reason::InstallerFailed {
        report(Progress::RetryingWithoutSilent);
        code = execute_reported(&arguments(false), report)?;
    }

    match code {
        0 => Ok(()),
        code => Err(Failure::from_code(code)),
    }
}

pub fn update(target: &Target, report: Report) -> Result<(), Failure> {
    attempt(
        |silent| target.upgrade_arguments(silent),
        target.auto_accept,
        report,
    )
}

pub fn reinstall(target: &Target, report: Report) -> Result<(), Failure> {
    let mut uninstall = vec!["uninstall"];
    uninstall.extend(selector(&target.id, target.source.as_deref()));
    uninstall.extend([
        "--accept-source-agreements",
        "--disable-interactivity",
        "--silent",
    ]);

    report(Progress::Uninstalling);
    match execute_reported(&uninstall, report)? {
        0 => wait_until_uninstalled(target)?,
        NO_PACKAGE_FOUND => {}
        code => return Err(Failure::from_code(code).allowing_reinstall()),
    }

    report(Progress::Installing);
    attempt(
        |silent| target.arguments("install", silent),
        target.auto_accept,
        report,
    )
    .map_err(Failure::allowing_reinstall)
}

fn wait_until_uninstalled(target: &Target) -> io::Result<()> {
    let mut arguments = vec!["list"];
    arguments.extend(selector(&target.id, target.source.as_deref()));
    arguments.extend(["--accept-source-agreements", "--disable-interactivity"]);

    for _ in 0..UNINSTALL_POLL_ATTEMPTS {
        if execute(&arguments)?.code == NO_PACKAGE_FOUND {
            break;
        }
        thread::sleep(UNINSTALL_POLL_INTERVAL);
    }
    Ok(())
}

pub fn list_pins() -> Result<Vec<Pin>, Failure> {
    let output = execute(&["pin", "list", "--disable-interactivity"])?;
    let pins: Vec<Pin> = table::parse(&output.text)
        .into_iter()
        .filter_map(|row| {
            let mut columns = row.into_iter();
            Some(Pin {
                name: columns.next()?,
                id: columns.next()?,
            })
        })
        .collect();

    match output.code {
        0 => Ok(pins),
        code => Err(Failure::from_code(code)),
    }
}

pub fn set_pin(id: &str, pinned: bool) -> Result<(), Failure> {
    let action = if pinned { "add" } else { "remove" };
    let mut arguments = vec!["pin", action];
    arguments.extend(selector(id, None));
    arguments.extend(["--accept-source-agreements", "--disable-interactivity"]);

    match execute(&arguments)?.code {
        0 => Ok(()),
        code => Err(Failure::from_code(code)),
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn target(id: &str) -> Target {
        Target {
            id: id.to_owned(),
            source: Some("winget".to_owned()),
            auto_accept: true,
            include_pinned: false,
        }
    }

    #[test]
    fn upgrades_respect_the_manifest_upgrade_behavior() {
        let target = target("ZedIndustries.Zed");
        let arguments = target.upgrade_arguments(true);
        assert!(!arguments.contains(&"--uninstall-previous"));
        assert_eq!(
            arguments[..6],
            [
                "upgrade",
                "--id",
                "ZedIndustries.Zed",
                "--exact",
                "--source",
                "winget"
            ]
        );
    }

    #[test]
    fn truncated_ids_are_matched_by_prefix() {
        assert_eq!(selector("Vendor.Long…", None), ["--id", "Vendor.Long"]);
    }

    #[test]
    fn truncated_ids_are_restored_only_when_unambiguous() {
        let package = |id: &str| Package {
            id: id.to_owned(),
            name: String::new(),
            installed: String::new(),
            available: String::new(),
            source: None,
            pinned: false,
        };
        let mut packages = [package("Vendor.Uni…"), package("Vendor.Many…")];
        let installed = ["Vendor.Unique", "Vendor.ManyA", "Vendor.ManyB"].map(str::to_owned);
        restore_truncated_ids(&mut packages, &installed);
        assert_eq!(packages[0].id, "Vendor.Unique");
        assert_eq!(packages[1].id, "Vendor.Many…");
    }

    #[test]
    fn exported_ids_are_read_from_every_source() {
        let json = r#"{"Sources":[
            {"Packages":[{"PackageIdentifier":"A.A"}],"SourceDetails":{}},
            {"Packages":[{"PackageIdentifier":"B.B"}],"SourceDetails":{}}
        ]}"#;
        assert_eq!(parse_exported_ids(json), ["A.A", "B.B"]);
    }

    #[test]
    fn repeated_entries_are_listed_once() {
        let text = "Name Id  Version Available\n--------------------------\n\
                    App  A.A 1       2\nApp  A.A 1       2\n";
        assert_eq!(parse_packages(text, &HashSet::new()).len(), 1);
    }

    #[cfg(windows)]
    #[test]
    #[ignore = "needs winget, network access and an outdated jqlang.jq"]
    fn updates_a_real_package() {
        const ID: &str = "jqlang.jq";
        let find = || {
            scan(true, false)
                .unwrap()
                .into_iter()
                .find(|package| package.id == ID)
        };

        let outdated = find().expect("outdated package is listed");
        let target = Target {
            source: outdated.source,
            ..target(ID)
        };
        update(&target, &|event| {
            if let Progress::Line(line) = event {
                println!("{line}");
            }
        })
        .unwrap();
        assert!(find().is_none());

        let repeated = update(&target, &|_| {}).unwrap_err();
        assert_eq!(repeated.reason, Reason::NotApplicable);

        set_pin(ID, true).unwrap();
        assert!(list_pins().unwrap().iter().any(|pin| pin.id == ID));
        set_pin(ID, false).unwrap();

        reinstall(&target, &|_| {}).unwrap();
        assert!(find().is_none());
    }
}
