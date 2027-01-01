This release fixes updates that failed in the app even though plain `winget upgrade` worked.

## Fixed

- **Zed, Spotify and other apps that refuse administrator rights.** The app now starts as a standard user and no longer forces the old version to be uninstalled first.
- **Missing or damaged entries in the list** when a version contained a space, the Source column was missing, or winget shortened an ID.
- **Error `0x8A150001` while scanning.** The app no longer starts two winget processes at once, and repeats a launch that crashes.
- **Wrong results on non-English Windows.** Success and failure are now based on winget's exit codes.

## New

- **The app updates itself.** It downloads a newer release at launch, checks its SHA-256 digest and uses it from the next start. You can turn this off in the settings.
- **Reinstall** for apps that winget cannot update in place, such as 1Password installed from an EXE.
- Status for every app, a plain explanation of each error, and live winget output.
- A second scan after updating, which marks updates that winget does not confirm.
- A button that stops the queue after the current app.
- Rewritten texts in all six languages.

## Good to know

- Windows may now ask for permission for individual apps. Use the shield button to restart as administrator and approve only once. Spotify cannot be updated in that mode.
- "Keep previous version" is now called "Pin this version", because pinning is what it did.
- The file is not signed, so SmartScreen may show a warning on first launch.
