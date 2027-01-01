use super::{clean_line, Output};
use std::{
    ffi::OsStr,
    io::{self, BufRead, BufReader, Read},
    os::windows::process::CommandExt,
    path::PathBuf,
    process::{Child, Command, Stdio},
    thread,
};

const CREATE_NO_WINDOW: u32 = 0x0800_0000;

fn spawn(program: impl AsRef<OsStr>, arguments: &[&str]) -> io::Result<Child> {
    Command::new(program)
        .args(arguments)
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .creation_flags(CREATE_NO_WINDOW)
        .spawn()
}

fn spawn_winget(arguments: &[&str]) -> io::Result<Child> {
    spawn("winget", arguments).or_else(|error| {
        if error.kind() != io::ErrorKind::NotFound {
            return Err(error);
        }
        let alias = std::env::var_os("LOCALAPPDATA")
            .map(|directory| PathBuf::from(directory).join(r"Microsoft\WindowsApps\winget.exe"))
            .ok_or(error)?;
        spawn(alias, arguments)
    })
}

pub fn run(arguments: &[&str], mut on_line: impl FnMut(&str)) -> io::Result<Output> {
    let mut child = spawn_winget(arguments)?;
    let stdout = child.stdout.take().ok_or(io::ErrorKind::BrokenPipe)?;
    let mut stderr = child.stderr.take().ok_or(io::ErrorKind::BrokenPipe)?;

    let errors = thread::spawn(move || {
        let mut buffer = Vec::new();
        let _ = stderr.read_to_end(&mut buffer);
        buffer
    });

    let mut reader = BufReader::new(stdout);
    let mut buffer = Vec::new();
    let mut text = String::new();

    while reader.read_until(b'\n', &mut buffer)? > 0 {
        let line = String::from_utf8_lossy(&buffer);
        if let Some(visible) = clean_line(&line) {
            on_line(visible);
        }
        text.push_str(&line);
        buffer.clear();
    }

    let status = child.wait()?;
    let errors = errors.join().unwrap_or_default();
    for line in String::from_utf8_lossy(&errors).lines() {
        if let Some(visible) = clean_line(line) {
            on_line(visible);
        }
    }

    Ok(Output {
        code: status.code().unwrap_or(-1) as u32,
        text,
    })
}
