# Winget Portable

A portable Windows app that finds updates for your installed software and installs them with [winget](https://learn.microsoft.com/windows/package-manager/winget/), the package manager built into Windows. It is a single `.exe` built with Tauri, Rust and plain JavaScript.

<picture>
  <source media="(prefers-color-scheme: light)" srcset="docs/screenshot-light.webp">
  <img src="docs/screenshot-dark.webp" alt="Winget Portable updating a list of apps and showing winget's live output">
</picture>

## Features

- **Scan first, then choose.** See every available update and select what to install.
- **Status for every app.** Each row shows whether the update is queued, running, finished or failed, and the console shows winget's output live.
- **Readable errors.** Winget exit codes are translated into a plain explanation and a next step, for example "the app is running, close it and try again".
- **Automatic retries.** Winget sources are refreshed after a download or catalog error, and a failed silent installation is repeated in winget's default mode.
- **Result check.** After updating, the app scans again and marks updates that winget does not confirm.
- **Reinstall.** Replaces an app that winget cannot update in place, after you confirm.
- **Pin or ignore apps** that you do not want to update.
- **Updates itself.** Downloads a newer release at launch, verifies its SHA-256 digest and uses it from the next start. Can be turned off in the settings. Beta versions are only offered to beta users.
- **Six languages** (English, Polish, Spanish, German, French, Italian), light and dark themes, and a custom accent color.

## Download

Get `winget-portable.exe` from the [latest release](../../releases/latest). There is nothing to install.

Requirements: Windows 10 1809 or later with winget (included in [App Installer](https://apps.microsoft.com/detail/9nblggh4nns1)) and the WebView2 runtime, which Windows 11 already includes.

## Administrator rights

The app starts without administrator rights, just like winget in a regular terminal. Windows asks for permission when an installer needs it.

To approve only once for a larger batch, use the shield button to restart as administrator. Some apps, such as Spotify, refuse to update in that mode and have to be updated from a normal start.

## When an update fails

| Message | What it means | What to do |
| --- | --- | --- |
| Different type of installer | The publisher changed the installer, for example from EXE to MSIX. Winget cannot switch between them. 1Password is a common case. | Choose **Reinstall**. Some apps lose their settings or sign you out. |
| The app is running | Its files are in use. | Close the app, including its tray icon, and update again. |
| File does not match the catalog | The publisher released a new build before the winget catalog was updated. | Try again in a few hours. |
| Cannot be updated with administrator rights | The installer only works for a standard user. | Start Winget Portable normally. |
| Unconfirmed | The installer reported success, but winget still sees the old version. | Restart the app or Windows and scan again. |

The code shown next to a message is the winget exit code. All of them are listed in the [winget documentation](https://github.com/microsoft/winget-cli/blob/master/doc/windows/package-manager/winget/returnCodes.md).

## Development

You need [Node.js](https://nodejs.org/) and [Rust](https://rustup.rs/).

```bash
npm install
npm run tauri dev
```

On Linux and macOS the app uses a simulated winget, so you can work on the interface without Windows.

Run the tests:

```bash
cargo test --manifest-path src-tauri/Cargo.toml
```

To release, change the version in `package.json`, run `npm run sync`, update `RELEASE_NOTES.md` and push:

- to `beta` for a pre-release, with a version such as `1.6.0-beta.1`,
- to `main` for a regular release, with a version such as `1.6.0`.

GitHub Actions creates the tag and the release. Nothing is published while the version already has a tag.

## License

[MIT](LICENSE)
