use crate::elevation;
use semver::Version;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    error::Error,
    ffi::OsString,
    fs::{self, File},
    io::{self, BufWriter, Read, Write},
    path::{Path, PathBuf},
    sync::LazyLock,
    time::Duration,
};
use ureq::{
    tls::{RootCerts, TlsConfig, TlsProvider},
    Agent,
};

const RELEASES_URL: &str =
    "https://api.github.com/repos/enviGit/winget-portable/releases?per_page=20";
const DOWNLOAD_URL_PREFIX: &str = "https://github.com/enviGit/winget-portable/releases/download/";
const ASSET_NAME: &str = "winget-portable.exe";
const USER_AGENT: &str = concat!("winget-portable/", env!("CARGO_PKG_VERSION"));
const CONNECT_TIMEOUT: Duration = Duration::from_secs(15);
const TOTAL_TIMEOUT: Duration = Duration::from_secs(600);
const CHUNK_SIZE: usize = 64 * 1024;
const DOWNLOAD_SUFFIX: &str = ".new";
const REPLACED_SUFFIX: &str = ".old";

static EXECUTABLE: LazyLock<io::Result<PathBuf>> = LazyLock::new(std::env::current_exe);

type Result<T> = std::result::Result<T, Box<dyn Error + Send + Sync>>;

#[derive(Deserialize)]
struct Release {
    tag_name: String,
    html_url: String,
    draft: bool,
    assets: Vec<Asset>,
}

#[derive(Clone, Deserialize)]
struct Asset {
    name: String,
    size: u64,
    digest: Option<String>,
    browser_download_url: String,
}

struct Candidate {
    version: Version,
    page_url: String,
    asset: Asset,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AvailableUpdate {
    version: String,
    page_url: String,
}

fn executable() -> Result<&'static Path> {
    EXECUTABLE
        .as_deref()
        .map_err(|error| error.to_string().into())
}

fn agent() -> Agent {
    Agent::config_builder()
        .user_agent(USER_AGENT)
        .https_only(true)
        .timeout_connect(Some(CONNECT_TIMEOUT))
        .timeout_global(Some(TOTAL_TIMEOUT))
        .tls_config(
            TlsConfig::builder()
                .provider(TlsProvider::NativeTls)
                .root_certs(RootCerts::PlatformVerifier)
                .build(),
        )
        .build()
        .into()
}

fn newest_update(releases: Vec<Release>, current: &Version) -> Option<Candidate> {
    releases
        .into_iter()
        .filter(|release| !release.draft)
        .filter_map(|release| {
            Some(Candidate {
                version: Version::parse(release.tag_name.trim_start_matches('v')).ok()?,
                page_url: release.html_url,
                asset: release
                    .assets
                    .into_iter()
                    .find(|asset| asset.name == ASSET_NAME)?,
            })
        })
        .filter(|candidate| candidate.version > *current)
        .filter(|candidate| candidate.version.pre.is_empty() || !current.pre.is_empty())
        .max_by(|left, right| left.version.cmp(&right.version))
}

fn find_update(agent: &Agent) -> Result<Option<Candidate>> {
    let releases = agent
        .get(RELEASES_URL)
        .header("Accept", "application/vnd.github+json")
        .call()?
        .body_mut()
        .read_json()?;
    Ok(newest_update(
        releases,
        &Version::parse(env!("CARGO_PKG_VERSION"))?,
    ))
}

fn with_suffix(path: &Path, suffix: &str) -> PathBuf {
    let mut name = OsString::from(path);
    name.push(suffix);
    name.into()
}

fn save_verified(
    mut source: impl Read,
    asset: &Asset,
    destination: &Path,
    mut on_percent: impl FnMut(u64),
) -> Result<()> {
    let expected = asset
        .digest
        .as_deref()
        .and_then(|digest| digest.strip_prefix("sha256:"))
        .ok_or("the release has no SHA-256 digest")?;

    let mut file = BufWriter::new(File::create(destination)?);
    let mut hasher = Sha256::new();
    let mut chunk = vec![0; CHUNK_SIZE];
    let mut received = 0;
    let mut reported = None;

    loop {
        let length = source.read(&mut chunk)?;
        if length == 0 {
            break;
        }
        received += length as u64;
        if received > asset.size {
            return Err("the download is larger than expected".into());
        }
        hasher.update(&chunk[..length]);
        file.write_all(&chunk[..length])?;

        let percent = received * 100 / asset.size;
        if reported.replace(percent) != Some(percent) {
            on_percent(percent);
        }
    }

    if !format!("{:x}", hasher.finalize()).eq_ignore_ascii_case(expected) {
        return Err("the download does not match its SHA-256 digest".into());
    }
    file.into_inner()?.sync_all()?;
    Ok(())
}

fn swap(executable: &Path, downloaded: &Path) -> io::Result<()> {
    let replaced = with_suffix(executable, REPLACED_SUFFIX);
    if replaced.exists() {
        fs::remove_file(&replaced)?;
    }
    fs::rename(executable, &replaced)?;
    fs::rename(downloaded, executable).inspect_err(|_| {
        let _ = fs::rename(&replaced, executable);
    })
}

fn replace(
    agent: &Agent,
    asset: &Asset,
    executable: &Path,
    on_percent: impl FnMut(u64),
) -> Result<()> {
    if !asset.browser_download_url.starts_with(DOWNLOAD_URL_PREFIX) {
        return Err("the download is not hosted in the project repository".into());
    }
    let downloaded = with_suffix(executable, DOWNLOAD_SUFFIX);
    let mut response = agent.get(&asset.browser_download_url).call()?;

    save_verified(
        response.body_mut().as_reader(),
        asset,
        &downloaded,
        on_percent,
    )
    .and_then(|()| Ok(swap(executable, &downloaded)?))
    .inspect_err(|_| {
        let _ = fs::remove_file(&downloaded);
    })
}

pub fn remove_replaced_executable() {
    if let Ok(executable) = executable() {
        let _ = fs::remove_file(with_suffix(executable, REPLACED_SUFFIX));
    }
}

pub fn check() -> Result<Option<AvailableUpdate>> {
    Ok(find_update(&agent())?.map(|candidate| AvailableUpdate {
        version: candidate.version.to_string(),
        page_url: candidate.page_url,
    }))
}

pub fn install(on_percent: impl FnMut(u64)) -> Result<()> {
    if cfg!(not(windows)) {
        return Err("updates are published for Windows only".into());
    }
    let agent = agent();
    let candidate = find_update(&agent)?.ok_or("no newer version is available")?;
    replace(&agent, &candidate.asset, executable()?, on_percent)
}

pub fn restart() -> Result<()> {
    elevation::relaunch(executable()?)?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    const CONTENT: &[u8] = b"new version";

    fn release(tag: &str, draft: bool, asset: &str) -> Release {
        Release {
            tag_name: tag.to_owned(),
            html_url: format!("https://example.invalid/{tag}"),
            draft,
            assets: vec![Asset {
                name: asset.to_owned(),
                size: 1,
                digest: None,
                browser_download_url: String::new(),
            }],
        }
    }

    fn newest(releases: Vec<Release>, current: &str) -> Option<String> {
        newest_update(releases, &Version::parse(current).unwrap())
            .map(|candidate| candidate.version.to_string())
    }

    fn published() -> Vec<Release> {
        vec![
            release("v1.6.0-beta.10", false, ASSET_NAME),
            release("v1.6.0-beta.9", false, ASSET_NAME),
            release("v1.5.10", false, ASSET_NAME),
            release("v1.5.9", false, ASSET_NAME),
            release("v9.0.0", true, ASSET_NAME),
            release("v8.0.0", false, "source.zip"),
            release("nightly", false, ASSET_NAME),
        ]
    }

    fn directory(name: &str) -> PathBuf {
        let path = std::env::temp_dir().join(format!("{name}-{}", std::process::id()));
        fs::create_dir_all(&path).unwrap();
        path
    }

    fn asset(digest: String) -> Asset {
        Asset {
            name: ASSET_NAME.to_owned(),
            size: CONTENT.len() as u64,
            digest: Some(digest),
            browser_download_url: String::new(),
        }
    }

    #[test]
    fn regular_versions_are_not_offered_prereleases() {
        assert_eq!(newest(published(), "1.5.4").as_deref(), Some("1.5.10"));
        assert_eq!(newest(published(), "1.5.10"), None);
    }

    #[test]
    fn prereleases_are_offered_newer_prereleases_and_the_final_version() {
        assert_eq!(
            newest(published(), "1.6.0-beta.9").as_deref(),
            Some("1.6.0-beta.10")
        );
        let mut releases = published();
        releases.push(release("v1.6.0", false, ASSET_NAME));
        assert_eq!(newest(releases, "1.6.0-beta.10").as_deref(), Some("1.6.0"));
    }

    #[test]
    fn verified_download_replaces_the_executable() {
        let directory = directory("winget-portable-swap");
        let executable = directory.join("renamed by user.exe");
        let downloaded = with_suffix(&executable, DOWNLOAD_SUFFIX);
        fs::write(&executable, "old version").unwrap();
        fs::write(with_suffix(&executable, REPLACED_SUFFIX), "older").unwrap();

        let digest = format!("sha256:{:x}", Sha256::digest(CONTENT));
        let mut percents = Vec::new();
        save_verified(CONTENT, &asset(digest), &downloaded, |percent| {
            percents.push(percent)
        })
        .unwrap();
        swap(&executable, &downloaded).unwrap();

        assert_eq!(percents, [100]);
        assert_eq!(fs::read(&executable).unwrap(), CONTENT);
        assert_eq!(
            fs::read(with_suffix(&executable, REPLACED_SUFFIX)).unwrap(),
            b"old version"
        );
        assert!(!downloaded.exists());
        fs::remove_dir_all(directory).unwrap();
    }

    #[test]
    fn tampered_or_unverifiable_downloads_are_rejected() {
        let directory = directory("winget-portable-digest");
        let destination = directory.join("download");
        let wrong = asset(format!("sha256:{:x}", Sha256::digest(b"other")));
        let missing = Asset {
            digest: None,
            ..wrong.clone()
        };
        let oversized = Asset {
            size: 3,
            ..wrong.clone()
        };
        for asset in [wrong, missing, oversized] {
            assert!(save_verified(CONTENT, &asset, &destination, |_| {}).is_err());
        }
        fs::remove_dir_all(directory).unwrap();
    }

    #[test]
    fn failed_swap_restores_the_executable() {
        let directory = directory("winget-portable-rollback");
        let executable = directory.join("app.exe");
        fs::write(&executable, "old version").unwrap();
        assert!(swap(&executable, &directory.join("missing")).is_err());
        assert_eq!(fs::read(&executable).unwrap(), b"old version");
        fs::remove_dir_all(directory).unwrap();
    }

    #[test]
    #[ignore = "downloads a published release"]
    fn replaces_an_executable_with_a_published_release() {
        let directory = directory("winget-portable-download");
        let executable = directory.join("app.exe");
        fs::write(&executable, "old version").unwrap();
        let asset = Asset {
            name: ASSET_NAME.to_owned(),
            size: 8_695_296,
            digest: Some(
                "sha256:336704b2bd206fd62107b6d7dccb4b22bd79239fe105ee2e2b3745d3316f40ce"
                    .to_owned(),
            ),
            browser_download_url: format!("{DOWNLOAD_URL_PREFIX}v1.5.4/{ASSET_NAME}"),
        };
        replace(&agent(), &asset, &executable, |_| {}).unwrap();
        assert_eq!(fs::metadata(&executable).unwrap().len(), asset.size);
        fs::remove_dir_all(directory).unwrap();
    }
}
