use super::Output;
use std::{
    collections::HashSet,
    io,
    sync::{LazyLock, Mutex},
    thread::sleep,
    time::Duration,
};

const PACKAGES: [(&str, &str, &str, &str, u32); 7] = [
    (
        "1Password",
        "AgileBits.1Password",
        "< 8.12.50.20",
        "8.12.50.20",
        0x8A15_008E,
    ),
    ("Discord", "Discord.Discord", "1.0.9180", "1.0.9212", 0),
    (
        "Google Chrome",
        "Google.Chrome.EXE",
        "143.0.7499.41",
        "143.0.7499.110",
        0,
    ),
    (
        "Microsoft Visual Studio Code (User)",
        "Microsoft.VisualStudioCode",
        "1.106.2",
        "1.107.1",
        0,
    ),
    ("Node.js", "OpenJS.NodeJS.LTS", "24.11.1", "24.12.0", 0),
    (
        "Spotify",
        "Spotify.Spotify",
        "1.3.12.1899",
        "1.3.14.3042",
        0x8A15_0101,
    ),
    ("Zed", "ZedIndustries.Zed", "1.32.0", "1.33.0", 0),
];

static UPDATED: LazyLock<Mutex<HashSet<String>>> = LazyLock::new(Mutex::default);
static PINNED: LazyLock<Mutex<HashSet<String>>> = LazyLock::new(Mutex::default);

pub fn run(arguments: &[&str], mut on_line: impl FnMut(&str)) -> io::Result<Output> {
    sleep(Duration::from_millis(400));
    let id = arguments
        .iter()
        .position(|argument| *argument == "--id")
        .and_then(|index| arguments.get(index + 1).copied());

    let (code, text) = match (arguments, id) {
        (["upgrade", ..], None) => (0, upgrade_table(arguments.contains(&"--include-pinned"))),
        (["upgrade", ..], Some(id)) => {
            let code = PACKAGES
                .iter()
                .find(|package| package.1 == id)
                .map_or(0x8A15_0014, |package| package.4);
            install(id, code, &mut on_line)
        }
        (["install", ..], Some(id)) => install(id, 0, &mut on_line),
        (["list", ..], Some(_)) => (0x8A15_0014, String::new()),
        (["pin", "list", ..], _) => (0, pin_table()),
        (["pin", action, ..], Some(id)) => {
            let mut pinned = PINNED.lock().unwrap();
            if *action == "add" {
                pinned.insert(id.to_owned());
            } else {
                pinned.remove(id);
            }
            (0, String::new())
        }
        _ => (0, String::new()),
    };

    Ok(Output { code, text })
}

fn install(id: &str, code: u32, on_line: &mut impl FnMut(&str)) -> (u32, String) {
    let result = if code == 0 {
        UPDATED.lock().unwrap().insert(id.to_owned());
        "Successfully installed"
    } else {
        "Installation failed"
    };

    for line in [
        &format!("Found {id}"),
        "Successfully verified installer hash",
        result,
    ] {
        on_line(line);
        sleep(Duration::from_millis(300));
    }
    (code, String::new())
}

fn row(columns: [&str; 5]) -> String {
    let [name, id, installed, available, source] = columns;
    format!("{name:<36}{id:<28}{installed:<15}{available:<16}{source}\n")
}

fn upgrade_table(include_pinned: bool) -> String {
    let updated = UPDATED.lock().unwrap();
    let pinned = PINNED.lock().unwrap();
    let rows: String = PACKAGES
        .iter()
        .filter(|package| !updated.contains(package.1))
        .filter(|package| include_pinned || !pinned.contains(package.1))
        .map(|package| row([package.0, package.1, package.2, package.3, "winget"]))
        .collect();
    let header = row(["Name", "Id", "Version", "Available", "Source"]);
    format!("{header}{}\n{rows}", "-".repeat(101))
}

fn pin_table() -> String {
    let header = row(["Name", "Id", "Version", "Source", "Pin type"]);
    let rows: String = PINNED
        .lock()
        .unwrap()
        .iter()
        .map(|id| row([id, id, "1.0", "winget", "Pinning"]))
        .collect();
    format!("{header}{}\n{rows}", "-".repeat(101))
}
