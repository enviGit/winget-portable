import { onLanguageChange, t, translate } from "./i18n.js";
import { ignoredApps, recordScan, recordUpdate } from "./store.js";
import { confirmAction, log, showToast } from "./ui.js";
import { byId, cloneTemplate } from "./utils.js";

const { Channel, invoke } = window.__TAURI__.core;

const REMOVAL_DURATION = 300;
const MENU_MARGIN = 8;
const ROW_STAGGER_SECONDS = 0.03;

const scanBtn = byId("scanBtn");
const updateSelectedBtn = byId("updateSelectedBtn");
const stopBtn = byId("stopBtn");
const searchWrapper = byId("searchWrapper");
const searchInput = byId("searchInput");
const tableContainer = byId("tableContainer");
const tableBody = byId("tableBody");
const selectAll = byId("selectAll");
const nameHeader = byId("nameHeader");
const contextMenu = byId("contextMenu");

let entries = [];
let menuEntry = null;
let busy = false;
let stopRequested = false;
let hasScanned = false;
let sortAscending = true;

export const isBusy = () => busy;

const scanOptions = () => ({
  includeUnknown: byId("includeUnknown").checked,
  includePinned: byId("includePinned").checked,
});

const asFailure = (error) =>
  error?.reason ? error : { reason: "unknown", code: String(error) };

const describeFailure = ({ reason, code }) =>
  t(`reason.${reason}`) + (code ? ` (${code})` : "");

function setBusy(value) {
  busy = value;
  document.body.classList.toggle("busy", value);
  scanBtn.disabled = value;
  selectAll.disabled = value;
  byId("adminBtn").disabled = value;
  closeMenu();
  refreshControls();
}

function refreshControls() {
  for (const entry of entries)
    entry.checkbox.disabled = busy || entry.status === "updated";

  const selectable = entries.filter(
    ({ row, status }) => !row.hidden && status !== "updated",
  );
  const selectedCount = entries.filter(
    ({ checkbox }) => checkbox.checked,
  ).length;

  selectAll.checked =
    selectable.length > 0 &&
    selectable.every(({ checkbox }) => checkbox.checked);
  updateSelectedBtn.hidden = entries.length === 0;
  updateSelectedBtn.disabled = busy || selectedCount === 0;
  updateSelectedBtn.textContent = t("updateSelectedBtn", {
    count: selectedCount,
  });
  searchWrapper.hidden = entries.length === 0;
  tableContainer.classList.toggle("hidden", entries.length === 0);
}

function renderStatus({ row, status, failure }) {
  row.dataset.status = status;
  row.querySelector(".status-badge").textContent =
    status === "idle" ? "" : t(`status.${status}`);
  row.querySelector(".app-failure").textContent = failure
    ? describeFailure(failure)
    : status === "unverified"
      ? t("unverifiedHint")
      : "";
  row.classList.toggle("can-reinstall", Boolean(failure?.canReinstall));
}

function setStatus(entry, status, failure = null) {
  Object.assign(entry, { status, failure });
  if (status === "updated") entry.checkbox.checked = false;
  renderStatus(entry);
}

function createEntry(app, index) {
  const row = cloneTemplate("appRowTemplate");
  const entry = {
    app,
    row,
    checkbox: row.querySelector(".app-check"),
    status: "idle",
    failure: null,
  };

  translate(row);
  row.style.animationDelay = `${index * ROW_STAGGER_SECONDS}s`;
  row.classList.toggle("pinned", app.pinned);
  row.querySelector(".app-title").textContent = app.name;
  row.querySelector(".app-id").textContent = app.id;
  row.querySelector(".version-old").textContent = app.installed;
  row.querySelector(".version-new").textContent = app.available;
  for (const cell of row.querySelectorAll(".app-title, .version-col"))
    cell.title = cell.textContent;

  entry.checkbox.addEventListener("change", refreshControls);
  row
    .querySelector(".reinstall-btn")
    .addEventListener("click", () => reinstall(entry));
  row
    .querySelector(".menu-btn")
    .addEventListener("click", (event) => toggleMenu(entry, event));
  renderStatus(entry);
  return entry;
}

function sortEntries() {
  const direction = sortAscending ? 1 : -1;
  entries.sort(
    (a, b) => direction * a.app.name.localeCompare(b.app.name, undefined, { sensitivity: "base" }),
  );
  tableBody.append(...entries.map(({ row }) => row));
}

function applySearch() {
  const term = searchInput.value.trim().toLowerCase();
  for (const { app, row } of entries)
    row.hidden = !`${app.name}\n${app.id}`.toLowerCase().includes(term);
  refreshControls();
}

function showApps(apps) {
  entries = apps
    .filter((app) => !ignoredApps.matches(app))
    .map(createEntry);
  tableBody.replaceChildren();
  sortEntries();
  applySearch();
}

export async function scan() {
  if (busy) return;
  hasScanned = true;
  showApps([]);
  setBusy(true);
  log.reset("scanning");
  recordScan();

  try {
    showApps(await invoke("scan_updates", scanOptions()));
    log.reset(entries.length > 0 ? "scanFinished" : "noUpdates");
  } catch (error) {
    log.write(`${t("error")}: ${describeFailure(asFailure(error))}`);
  } finally {
    setBusy(false);
  }
}

export function rescan() {
  if (hasScanned) scan();
}

function reportProgress({ kind, value }) {
  log.write(kind === "line" ? `  ${value.trim()}` : `  → ${t(`progress.${kind}`)}`);
}

async function runOnEntry(command, entry) {
  const progress = new Channel();
  progress.onmessage = reportProgress;
  setStatus(entry, "updating");
  entry.row.scrollIntoView({ block: "nearest" });

  try {
    await invoke(command, {
      target: {
        id: entry.app.id,
        source: entry.app.source,
        autoAccept: byId("autoAccept").checked,
        includePinned: byId("includePinned").checked,
      },
      progress,
    });
    setStatus(entry, "updated");
    log.write(`  ✓ ${t("status.updated")}`);
  } catch (error) {
    const failure = asFailure(error);
    setStatus(entry, "failed", failure);
    log.write(`  ✕ ${describeFailure(failure)}`);
  }
}

async function verifyUpdates(processed) {
  const updated = processed.filter(({ status }) => status === "updated");
  if (updated.length === 0) return;
  log.write();
  log.write(t("verifying"));

  const remaining = await invoke("scan_updates", scanOptions()).catch(() => []);
  const pending = new Map(remaining.map((app) => [app.id, app.available]));

  for (const entry of updated) {
    if (pending.get(entry.app.id) === entry.app.available)
      setStatus(entry, "unverified");
    else recordUpdate(entry.app.name);
  }
}

async function processQueue(command, queue) {
  stopRequested = false;
  stopBtn.disabled = false;
  stopBtn.hidden = queue.length < 2;
  setBusy(true);
  log.reset("updating");
  for (const entry of queue) setStatus(entry, "queued");

  const processed = [];
  for (const entry of queue) {
    if (stopRequested) {
      setStatus(entry, "idle");
      continue;
    }
    processed.push(entry);
    log.write();
    log.write(`[${processed.length}/${queue.length}] ${entry.app.name}`);
    await runOnEntry(command, entry);
  }

  await verifyUpdates(processed);

  const failed = processed.filter(({ status }) => status === "failed").length;
  const unverified = processed.filter(
    ({ status }) => status === "unverified",
  ).length;
  log.write();
  log.write(
    t("summary", {
      updated: processed.length - failed - unverified,
      failed,
      unverified,
    }),
  );
  stopBtn.hidden = true;
  setBusy(false);
}

async function reinstall(entry) {
  closeMenu();
  const accepted = await confirmAction({
    title: t("reinstallTitle", { name: entry.app.name }),
    message: t("reinstallMessage"),
    accept: t("reinstallBtn"),
  });
  if (accepted && !busy) await processQueue("reinstall_app", [entry]);
}

function closeMenu() {
  contextMenu.classList.add("hidden");
  menuEntry = null;
}

function toggleMenu(entry, event) {
  event.stopPropagation();
  if (busy || menuEntry === entry) return closeMenu();

  menuEntry = entry;
  byId("togglePinLabel").textContent = t(
    entry.app.pinned ? "unpinApp" : "pinApp",
  );
  const button = event.currentTarget.getBoundingClientRect();
  const { offsetWidth, offsetHeight } = contextMenu;
  const top = Math.min(
    button.bottom + MENU_MARGIN,
    window.innerHeight - offsetHeight - MENU_MARGIN,
  );
  contextMenu.style.top = `${top}px`;
  contextMenu.style.left = `${button.right - offsetWidth}px`;
  contextMenu.classList.remove("hidden");
}

async function togglePin() {
  const { app } = menuEntry;
  closeMenu();
  try {
    await invoke("set_pin", { id: app.id, pinned: !app.pinned });
    await scan();
  } catch (error) {
    showToast(describeFailure(asFailure(error)));
  }
}

function ignore() {
  const entry = menuEntry;
  closeMenu();
  ignoredApps.add(entry.app.id);
  showToast(t("addedToIgnored", { name: entry.app.name }));
  entries = entries.filter((other) => other !== entry);
  entry.row.classList.add("removing");
  setTimeout(() => {
    entry.row.remove();
    refreshControls();
    if (entries.length === 0) log.reset("noUpdates");
  }, REMOVAL_DURATION);
}

export function setUpUpdates() {
  scanBtn.addEventListener("click", scan);
  updateSelectedBtn.addEventListener("click", () =>
    processQueue(
      "update_app",
      entries.filter(({ checkbox }) => checkbox.checked),
    ),
  );
  stopBtn.addEventListener("click", () => {
    stopRequested = true;
    stopBtn.disabled = true;
    log.write(`  → ${t("stopping")}`);
  });
  searchInput.addEventListener("input", applySearch);
  selectAll.addEventListener("change", () => {
    for (const { row, status, checkbox } of entries)
      if (!row.hidden && status !== "updated")
        checkbox.checked = selectAll.checked;
    refreshControls();
  });
  nameHeader.addEventListener("click", () => {
    sortAscending = !sortAscending;
    nameHeader.querySelector(".sort-icon").textContent = sortAscending
      ? "▲"
      : "▼";
    sortEntries();
  });
  byId("togglePinBtn").addEventListener("click", togglePin);
  byId("reinstallBtn").addEventListener("click", () => reinstall(menuEntry));
  byId("ignoreBtn").addEventListener("click", ignore);
  document.addEventListener("click", (event) => {
    if (!contextMenu.contains(event.target)) closeMenu();
  });
  tableContainer.addEventListener("scroll", closeMenu);
  onLanguageChange(() => {
    entries.forEach(renderStatus);
    refreshControls();
  });
  refreshControls();
}
