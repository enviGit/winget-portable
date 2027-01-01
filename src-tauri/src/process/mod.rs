#[cfg(not(windows))]
mod simulated;
#[cfg(windows)]
mod windows;

#[cfg(not(windows))]
pub use simulated::run;
#[cfg(windows)]
pub use windows::run;

pub struct Output {
    pub code: u32,
    pub text: String,
}

#[cfg(any(windows, test))]
fn clean_line(line: &str) -> Option<&str> {
    line.rsplit('\r')
        .map(str::trim_end)
        .find(|segment| !is_progress(segment))
}

#[cfg(any(windows, test))]
fn is_progress(segment: &str) -> bool {
    let trimmed = segment.trim();
    trimmed.is_empty() || trimmed.contains(['█', '▒']) || matches!(trimmed, "-" | "\\" | "|" | "/")
}

#[cfg(test)]
mod tests {
    use super::clean_line;

    #[test]
    fn drops_spinners_and_progress_bars() {
        assert_eq!(clean_line("\r   - \r   \\ \r"), None);
        assert_eq!(clean_line("\r  ██████▒▒▒▒  12.0 MB / 20.0 MB\r\n"), None);
    }

    #[test]
    fn keeps_messages_that_follow_progress() {
        assert_eq!(
            clean_line("\r   | \r  Successfully installed\r\n"),
            Some("  Successfully installed")
        );
    }
}
