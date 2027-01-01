import { t } from "./i18n.js";
import { ignoredApps, stats } from "./store.js";
import { setUpOverlay, showToast } from "./ui.js";
import { isBusy, rescan } from "./updates.js";
import { byId, cloneTemplate } from "./utils.js";

const { invoke } = window.__TAURI__.core;

const MS_PER_DAY = 86_400_000;
const LONG_NAME_LENGTH = 12;

const overlay = byId("dashboardOverlay");
const pinnedBody = byId("pinnedBody");

function renderStats() {
  const counts = Object.entries(stats.appUpdateCounts);
  const [mostUpdated] = counts.reduce(
    (best, current) => (current[1] > best[1] ? current : best),
    ["–", 0],
  );
  const mostUpdatedElement = byId("statMostUpdated");

  byId("statTotalUpdates").textContent = stats.totalUpdates;
  byId("statUniqueApps").textContent = counts.length;
  byId("statDays").textContent = Math.floor(
    (Date.now() - stats.firstRunDate) / MS_PER_DAY,
  );
  byId("statScans").textContent = stats.scans;
  byId("statRuns").textContent = stats.runs;
  mostUpdatedElement.textContent = mostUpdated;
  mostUpdatedElement.title = mostUpdated;
  mostUpdatedElement.classList.toggle(
    "compact",
    mostUpdated.length > LONG_NAME_LENGTH,
  );
}

function messageRow(message) {
  const row = document.createElement("tr");
  const cell = row.insertCell();
  cell.className = "list-message";
  cell.textContent = message;
  return row;
}

function listRow(label, detail, removeTitle, onRemove) {
  const row = cloneTemplate("listRowTemplate");
  const button = row.querySelector("button");
  row.querySelector(".list-name").textContent = label;
  row.querySelector(".list-name").title = detail;
  button.title = removeTitle;
  button.addEventListener("click", () => onRemove(button));
  return row;
}

function renderIgnored() {
  const rows = ignoredApps.all().map((entry) =>
    listRow(entry, entry, t("removeFromBlacklist"), () => {
      ignoredApps.remove(entry);
      renderIgnored();
    }),
  );
  byId("blacklistBody").replaceChildren(
    ...(rows.length > 0 ? rows : [messageRow(t("listIsEmpty"))]),
  );
}

async function unpin(id, button) {
  if (isBusy()) return;
  button.disabled = true;
  try {
    await invoke("set_pin", { id, pinned: false });
    await renderPinned();
    rescan();
  } catch {
    button.disabled = false;
    showToast(t("unpinFailed"));
  }
}

async function renderPinned() {
  pinnedBody.replaceChildren(messageRow(t("loadingPins")));
  try {
    const rows = (await invoke("get_pins")).map(({ id, name }) =>
      listRow(name || id, id, t("unpinTitle"), (button) => unpin(id, button)),
    );
    pinnedBody.replaceChildren(
      ...(rows.length > 0 ? rows : [messageRow(t("noPinnedApps"))]),
    );
  } catch {
    pinnedBody.replaceChildren(messageRow(t("errorLoadingPins")));
  }
}

const TAB_RENDERERS = {
  "tab-stats": renderStats,
  "tab-blacklist": renderIgnored,
  "tab-pinned": renderPinned,
};

function openTab(target) {
  for (const button of overlay.querySelectorAll(".tab-btn"))
    button.classList.toggle("active", button.dataset.target === target);
  for (const content of overlay.querySelectorAll(".tab-content"))
    content.classList.toggle("active", content.id === target);
  TAB_RENDERERS[target]();
}

export function setUpDashboard() {
  setUpOverlay(overlay);
  byId("openDashboardBtn").addEventListener("click", () => {
    openTab(overlay.querySelector(".tab-btn.active").dataset.target);
    overlay.classList.remove("hidden");
  });
  for (const button of overlay.querySelectorAll(".tab-btn"))
    button.addEventListener("click", () => openTab(button.dataset.target));
}
