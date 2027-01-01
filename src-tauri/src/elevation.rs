#[cfg(windows)]
mod platform {
    use std::{
        ffi::OsStr, io, iter::once, os::windows::ffi::OsStrExt, path::Path, process::Command,
        ptr::null, time::Duration,
    };
    use windows_sys::Win32::{
        Foundation::CloseHandle,
        System::Threading::{OpenProcess, WaitForSingleObject, PROCESS_SYNCHRONIZE},
        UI::{
            Shell::{IsUserAnAdmin, ShellExecuteW},
            WindowsAndMessaging::SW_SHOWNORMAL,
        },
    };

    const PREDECESSOR_ARGUMENT: &str = "--replaces-process=";
    const PREDECESSOR_TIMEOUT_MS: u32 = 10_000;
    const WEBVIEW_SHUTDOWN_GRACE: Duration = Duration::from_millis(750);
    const SHELL_EXECUTE_SUCCESS_THRESHOLD: isize = 32;

    fn wide(value: impl AsRef<OsStr>) -> Vec<u16> {
        value.as_ref().encode_wide().chain(once(0)).collect()
    }

    pub fn is_elevated() -> bool {
        unsafe { IsUserAnAdmin() != 0 }
    }

    fn predecessor_argument() -> String {
        format!("{PREDECESSOR_ARGUMENT}{}", std::process::id())
    }

    pub fn relaunch(executable: &Path) -> io::Result<()> {
        Command::new(executable)
            .arg(predecessor_argument())
            .spawn()
            .map(drop)
    }

    pub fn relaunch_elevated() -> bool {
        let Ok(executable) = std::env::current_exe() else {
            return false;
        };
        let verb = wide("runas");
        let executable = wide(executable);
        let arguments = wide(predecessor_argument());

        let instance = unsafe {
            ShellExecuteW(
                std::ptr::null_mut(),
                verb.as_ptr(),
                executable.as_ptr(),
                arguments.as_ptr(),
                null(),
                SW_SHOWNORMAL,
            )
        };
        instance as isize > SHELL_EXECUTE_SUCCESS_THRESHOLD
    }

    pub fn wait_for_predecessor() {
        let Some(process_id) = std::env::args().find_map(|argument| {
            argument
                .strip_prefix(PREDECESSOR_ARGUMENT)
                .and_then(|id| id.parse().ok())
        }) else {
            return;
        };

        unsafe {
            let process = OpenProcess(PROCESS_SYNCHRONIZE, 0, process_id);
            if !process.is_null() {
                WaitForSingleObject(process, PREDECESSOR_TIMEOUT_MS);
                CloseHandle(process);
            }
        }
        std::thread::sleep(WEBVIEW_SHUTDOWN_GRACE);
    }
}

#[cfg(not(windows))]
mod platform {
    use std::{io, path::Path};

    pub fn is_elevated() -> bool {
        false
    }

    pub fn relaunch(_executable: &Path) -> io::Result<()> {
        Err(io::ErrorKind::Unsupported.into())
    }

    pub fn relaunch_elevated() -> bool {
        false
    }

    pub fn wait_for_predecessor() {}
}

pub use platform::{is_elevated, relaunch, relaunch_elevated, wait_for_predecessor};
