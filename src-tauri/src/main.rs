#![cfg_attr(
    all(not(debug_assertions), target_os = "windows"),
    windows_subsystem = "windows"
)]

mod elevation;
mod outcome;
mod process;
mod table;
mod updater;
mod winget;

use outcome::{Failure, Reason};
use tauri::{async_runtime::spawn_blocking, ipc::Channel, AppHandle};
use updater::AvailableUpdate;
use winget::{Package, Pin, Progress, Target};

const PROJECT_URL: &str = "https://github.com/enviGit/winget-portable/";

async fn run_blocking<T: Send + 'static>(
    task: impl FnOnce() -> Result<T, Failure> + Send + 'static,
) -> Result<T, Failure> {
    spawn_blocking(task).await.unwrap_or(Err(Failure {
        reason: Reason::Unknown,
        code: None,
        can_reinstall: false,
    }))
}

#[tauri::command]
async fn scan_updates(
    include_unknown: bool,
    include_pinned: bool,
) -> Result<Vec<Package>, Failure> {
    run_blocking(move || winget::scan(include_unknown, include_pinned)).await
}

#[tauri::command]
async fn update_app(target: Target, progress: Channel<Progress>) -> Result<(), Failure> {
    run_blocking(move || {
        winget::update(&target, &|event| {
            let _ = progress.send(event);
        })
    })
    .await
}

#[tauri::command]
async fn reinstall_app(target: Target, progress: Channel<Progress>) -> Result<(), Failure> {
    run_blocking(move || {
        winget::reinstall(&target, &|event| {
            let _ = progress.send(event);
        })
    })
    .await
}

#[tauri::command]
async fn get_pins() -> Result<Vec<Pin>, Failure> {
    run_blocking(winget::list_pins).await
}

#[tauri::command]
async fn set_pin(id: String, pinned: bool) -> Result<(), Failure> {
    run_blocking(move || winget::set_pin(&id, pinned)).await
}

#[tauri::command]
fn is_elevated() -> bool {
    elevation::is_elevated()
}

#[tauri::command]
fn relaunch_elevated(app: AppHandle) -> bool {
    let relaunched = elevation::relaunch_elevated();
    if relaunched {
        app.exit(0);
    }
    relaunched
}

#[tauri::command]
async fn check_app_update() -> Result<Option<AvailableUpdate>, String> {
    spawn_blocking(updater::check)
        .await
        .map_err(|error| error.to_string())?
        .map_err(|error| error.to_string())
}

#[tauri::command]
async fn install_app_update(progress: Channel<u64>) -> Result<(), String> {
    spawn_blocking(move || {
        updater::install(|percent| {
            let _ = progress.send(percent);
        })
    })
    .await
    .map_err(|error| error.to_string())?
    .map_err(|error| error.to_string())
}

#[tauri::command]
fn restart_app(app: AppHandle) -> Result<(), String> {
    updater::restart().map_err(|error| error.to_string())?;
    app.exit(0);
    Ok(())
}

#[tauri::command]
fn open_project_page(url: String) {
    if url.starts_with(PROJECT_URL) {
        let _ = tauri_plugin_opener::open_url(url, None::<&str>);
    }
}

fn main() {
    elevation::wait_for_predecessor();
    updater::remove_replaced_executable();

    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            scan_updates,
            update_app,
            reinstall_app,
            get_pins,
            set_pin,
            is_elevated,
            relaunch_elevated,
            check_app_update,
            install_app_update,
            restart_app,
            open_project_page
        ])
        .run(tauri::generate_context!())
        .expect("failed to run Winget Portable");
}
