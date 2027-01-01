import { currentLanguage, onLanguageChange, setLanguage, t } from "./i18n.js";
import { readFlag } from "./store.js";
import { confirmAction, setUpOverlay, showToast } from "./ui.js";
import { rescan } from "./updates.js";
import { byId, delay, isNewerVersion } from "./utils.js";

const { getVersion } = window.__TAURI__.app;
const { invoke } = window.__TAURI__.core;
const { getCurrentWindow } = window.__TAURI__.window;

const LATEST_RELEASE_URL =
  "https://api.github.com/repos/enviGit/winget-portable/releases/latest";
const DEFAULT_ACCENT = "#4f87f8";
const THEME_TRANSITION = 450;

const root = document.documentElement;
const checkUpdateBtn = byId("checkUpdateBtn");
const appUpdateStatus = byId("appUpdateStatus");
let releaseUrl = null;
let updateStatusKey = null;

function setUpdateStatus(key) {
  updateStatusKey = key;
  appUpdateStatus.textContent = key ? t(key) : "";
}

async function checkAppUpdates(silent) {
  if (!silent) setUpdateStatus("checking");
  checkUpdateBtn.disabled = true;

  try {
    const response = await fetch(LATEST_RELEASE_URL);
    if (!response.ok) throw new Error(`GitHub API ${response.status}`);
    const release = await response.json();

    if (isNewerVersion(release.tag_name.replace(/^v/, ""), await getVersion())) {
      releaseUrl = release.html_url;
      setUpdateStatus("updateAvailable");
      checkUpdateBtn.dataset.i18n = "downloadUpdate";
      checkUpdateBtn.textContent = t("downloadUpdate");
      checkUpdateBtn.classList.remove("outline-btn");
      byId("openSettingsBtn").classList.add("has-update");
    } else if (!silent) {
      setUpdateStatus("upToDate");
    }
  } catch (error) {
    console.error(error);
    if (!silent) setUpdateStatus("updateCheckFailed");
  } finally {
    checkUpdateBtn.disabled = false;
  }
}

function bindFlag(id, key, fallback, onChange) {
  const input = byId(id);
  input.checked = readFlag(key, fallback);
  input.addEventListener("change", () => {
    localStorage.setItem(key, input.checked);
    onChange?.(input.checked);
  });
  return input.checked;
}

function setUpLanguage() {
  const select = byId("langSelect");
  const trigger = select.querySelector(".select-trigger");
  const options = select.querySelector(".select-options");
  const showCurrent = () => {
    trigger.textContent = options.querySelector(
      `[data-value="${currentLanguage()}"]`,
    ).textContent;
  };

  showCurrent();
  trigger.addEventListener("click", () => options.classList.toggle("hidden"));
  trigger.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ")
      options.classList.toggle("hidden");
  });
  options.addEventListener("click", (event) => {
    setLanguage(event.target.dataset.value);
    options.classList.add("hidden");
  });
  document.addEventListener("click", (event) => {
    if (!select.contains(event.target)) options.classList.add("hidden");
  });
  onLanguageChange(() => {
    showCurrent();
    setUpdateStatus(updateStatusKey);
  });
}

function setUpAccent() {
  const picker = byId("accentColorPicker");
  const apply = (color) => {
    root.style.setProperty("--accent-color", color);
    picker.value = color;
  };
  const save = (color) => {
    apply(color);
    localStorage.setItem("winget_accent", color);
  };

  apply(localStorage.getItem("winget_accent") || DEFAULT_ACCENT);
  picker.addEventListener("input", () => save(picker.value));
  byId("resetAccentBtn").addEventListener("click", () => save(DEFAULT_ACCENT));
}

function setUpTheme() {
  const button = byId("themeToggleBtn");
  const apply = (theme) => {
    root.dataset.theme = theme;
    getCurrentWindow().setTheme(theme);
  };
  const saved = localStorage.getItem("winget_theme");
  if (saved) apply(saved);

  button.addEventListener("click", async () => {
    const isDark =
      root.dataset.theme === "system"
        ? matchMedia("(prefers-color-scheme: dark)").matches
        : root.dataset.theme === "dark";
    const theme = isDark ? "light" : "dark";
    button.disabled = true;
    apply(theme);
    localStorage.setItem("winget_theme", theme);
    await delay(THEME_TRANSITION);
    button.disabled = false;
  });
}

async function setUpElevation() {
  const button = byId("adminBtn");
  const elevated = await invoke("is_elevated");

  if (elevated) {
    button.classList.add("active");
    button.dataset.i18nTitle = "runningAsAdmin";
    button.title = t("runningAsAdmin");
  }
  button.addEventListener("click", async () => {
    if (elevated) return showToast(t("runningAsAdmin"));
    const accepted = await confirmAction({
      title: t("restartAsAdmin"),
      message: t("restartAsAdminMessage"),
      accept: t("restartBtn"),
    });
    if (accepted && !(await invoke("relaunch_elevated")))
      showToast(t("restartAsAdminFailed"));
  });
}

export function setUpSettings() {
  const overlay = byId("settingsOverlay");
  setUpOverlay(overlay);
  byId("openSettingsBtn").addEventListener("click", () =>
    overlay.classList.remove("hidden"),
  );

  setUpLanguage();
  setUpAccent();
  setUpTheme();
  setUpElevation();

  const toggleMotion = (reduced) =>
    root.classList.toggle("reduce-motion", reduced);
  toggleMotion(
    bindFlag("reduceMotion", "winget_reduceMotion", false, toggleMotion),
  );
  bindFlag("autoAccept", "autoAccept", true);
  bindFlag("includeUnknown", "winget_includeUnknown", true, rescan);
  bindFlag("includePinned", "winget_includePinned", false, rescan);

  checkUpdateBtn.addEventListener("click", () =>
    releaseUrl
      ? invoke("open_project_page", { url: releaseUrl })
      : checkAppUpdates(false),
  );
  if (bindFlag("startupCheck", "startupCheck", true)) checkAppUpdates(true);
}
