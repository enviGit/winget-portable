import { currentLanguage, onLanguageChange, setLanguage, t } from "./i18n.js";
import { readFlag } from "./store.js";
import { confirmAction, setUpOverlay, showToast } from "./ui.js";
import { isBusy, rescan } from "./updates.js";
import { byId, delay } from "./utils.js";

const { Channel, invoke } = window.__TAURI__.core;
const { getCurrentWindow } = window.__TAURI__.window;

const DEFAULT_ACCENT = "#4f87f8";
const THEME_TRANSITION = 450;

const root = document.documentElement;
const checkUpdateBtn = byId("checkUpdateBtn");
const appUpdateStatus = byId("appUpdateStatus");
const appUpdate = { state: "idle", version: null, pageUrl: null, percent: 0 };

const UPDATE_STATES = {
  idle: { button: "checkAppUpdate" },
  checking: { button: "checkAppUpdate", status: "checking", locked: true },
  current: { button: "checkAppUpdate", status: "upToDate" },
  checkFailed: { button: "checkAppUpdate", status: "updateCheckFailed" },
  available: {
    button: "installAppUpdate",
    status: "updateAvailable",
    highlighted: true,
  },
  downloading: {
    button: "installAppUpdate",
    status: "downloadingUpdate",
    highlighted: true,
    locked: true,
  },
  installed: {
    button: "restartBtn",
    status: "updateInstalled",
    highlighted: true,
  },
  installFailed: {
    button: "downloadUpdate",
    status: "updateInstallFailed",
    highlighted: true,
  },
};

function renderAppUpdate() {
  const { button, status, highlighted, locked } = UPDATE_STATES[appUpdate.state];
  checkUpdateBtn.textContent = t(button);
  checkUpdateBtn.disabled = Boolean(locked);
  checkUpdateBtn.classList.toggle("outline-btn", !highlighted);
  appUpdateStatus.textContent = status ? t(status, appUpdate) : "";
  byId("openSettingsBtn").classList.toggle("has-update", Boolean(highlighted));
}

function setAppUpdate(changes) {
  Object.assign(appUpdate, changes);
  renderAppUpdate();
}

async function checkAppUpdate() {
  setAppUpdate({ state: "checking" });
  try {
    const update = await invoke("check_app_update");
    setAppUpdate(update ? { state: "available", ...update } : { state: "current" });
  } catch (error) {
    console.warn(error);
    setAppUpdate({ state: "checkFailed" });
  }
}

async function installAppUpdate() {
  setAppUpdate({ state: "downloading", percent: 0 });
  const progress = new Channel();
  progress.onmessage = (percent) => {
    if (appUpdate.state === "downloading") setAppUpdate({ percent });
  };
  try {
    await invoke("install_app_update", { progress });
    setAppUpdate({ state: "installed" });
    showToast(t("updateInstalled", appUpdate));
  } catch (error) {
    console.warn(error);
    setAppUpdate({ state: "installFailed" });
  }
}

async function updateAutomatically() {
  await checkAppUpdate();
  if (appUpdate.state === "available") await installAppUpdate();
  else setAppUpdate({ state: "idle" });
}

async function restartApp() {
  if (isBusy()) return showToast(t("waitForUpdates"));
  try {
    await invoke("restart_app");
  } catch (error) {
    console.warn(error);
    showToast(t("restartFailed"));
  }
}

const UPDATE_ACTIONS = {
  available: installAppUpdate,
  installed: restartApp,
  installFailed: () => invoke("open_project_page", { url: appUpdate.pageUrl }),
};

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
    renderAppUpdate();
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
    if (accepted && isBusy()) return showToast(t("waitForUpdates"));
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

  renderAppUpdate();
  checkUpdateBtn.addEventListener("click", () =>
    (UPDATE_ACTIONS[appUpdate.state] ?? checkAppUpdate)(),
  );
  if (bindFlag("startupCheck", "startupCheck", true)) updateAutomatically();
}
