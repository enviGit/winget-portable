#[cfg(not(windows))]
mod simulated;
#[cfg(windows)]
mod windows;

#[cfg(not(windows))]
use simulated as platform;
use std::{io, thread, time::Duration};
#[cfg(windows)]
use windows as platform;

use crate::outcome::INTERNAL_ERROR;

const LAUNCH_ATTEMPTS: u32 = 4;
const LAUNCH_RETRY_DELAY: Duration = Duration::from_millis(150);

pub struct Output {
    pub code: u32,
    pub text: String,
}

impl Output {
    fn crashed_on_launch(&self) -> bool {
        self.code == INTERNAL_ERROR && self.text.trim().is_empty()
    }
}

pub fn run(arguments: &[&str], on_line: impl FnMut(&str)) -> io::Result<Output> {
    retry_launch(on_line, |on_line| platform::run(arguments, on_line))
}

fn retry_launch<L: FnMut(&str)>(
    mut on_line: L,
    mut launch: impl FnMut(&mut L) -> io::Result<Output>,
) -> io::Result<Output> {
    for attempt in 1..LAUNCH_ATTEMPTS {
        let output = launch(&mut on_line)?;
        if !output.crashed_on_launch() {
            return Ok(output);
        }
        thread::sleep(LAUNCH_RETRY_DELAY * attempt);
    }
    launch(&mut on_line)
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
    use super::*;

    fn output(code: u32, text: &str) -> io::Result<Output> {
        Ok(Output {
            code,
            text: text.to_owned(),
        })
    }

    #[test]
    fn crashed_launches_are_repeated() {
        let mut launches = 0;
        let result = retry_launch(
            |_: &str| {},
            |_| {
                launches += 1;
                output(if launches < 3 { INTERNAL_ERROR } else { 0 }, "")
            },
        );
        assert_eq!(result.unwrap().code, 0);
        assert_eq!(launches, 3);
    }

    #[test]
    fn crashes_after_work_has_started_are_not_repeated() {
        let mut launches = 0;
        let result = retry_launch(
            |_: &str| {},
            |_| {
                launches += 1;
                output(INTERNAL_ERROR, "Starting package install...")
            },
        );
        assert_eq!(result.unwrap().code, INTERNAL_ERROR);
        assert_eq!(launches, 1);
    }

    #[cfg(windows)]
    #[test]
    #[ignore = "needs winget"]
    fn simultaneous_launches_succeed() {
        const ARGUMENTS: [&str; 3] = ["pin", "list", "--disable-interactivity"];
        const ROUNDS: usize = 8;
        const LAUNCHES: usize = 8;

        let crashes = |launch: fn() -> io::Result<Output>| -> usize {
            (0..ROUNDS)
                .map(|_| {
                    let launches: Vec<_> = (0..LAUNCHES).map(|_| thread::spawn(launch)).collect();
                    launches
                        .into_iter()
                        .map(|launch| launch.join().unwrap().unwrap())
                        .filter(|output| output.code == INTERNAL_ERROR)
                        .count()
                })
                .sum()
        };

        println!(
            "crashes without retry: {}",
            crashes(|| platform::run(&ARGUMENTS, |_| {}))
        );
        assert_eq!(crashes(|| run(&ARGUMENTS, |_| {})), 0);
    }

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
