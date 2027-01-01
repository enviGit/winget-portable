import { onLanguageChange, t } from "./i18n.js";
import { byId, delay } from "./utils.js";

const RESIZE_DURATION = 400;
const TOAST_DURATION = 3000;
const RIPPLE_DURATION = 600;
const RESIZE_PROPERTIES = ["top", "left", "width", "height"];

const output = byId("output");
const consoleContainer = byId("consoleContainer");
const consoleSpacer = byId("consoleSpacer");
const toast = byId("toast");
let toastTimeout;
let messageKey = null;

function scrollToEnd() {
  requestAnimationFrame(() => {
    output.scrollTop = output.scrollHeight;
  });
}

export const log = {
  reset(key) {
    messageKey = key;
    output.textContent = `${t(key)}\n`;
    scrollToEnd();
  },
  write(line = "") {
    messageKey = null;
    output.append(`${line}\n`);
    scrollToEnd();
  },
};

onLanguageChange(() => {
  if (messageKey) output.textContent = `${t(messageKey)}\n`;
});

export function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(
    () => toast.classList.remove("show"),
    TOAST_DURATION,
  );
}

export function confirmAction({ title, message, accept }) {
  const overlay = byId("confirmOverlay");
  byId("confirmTitle").textContent = title;
  byId("confirmMessage").textContent = message;
  byId("confirmAcceptBtn").textContent = accept;
  overlay.classList.remove("hidden");
  byId("confirmCancelBtn").focus();

  return new Promise((resolve) => {
    const listeners = new AbortController();
    const close = (accepted) => {
      listeners.abort();
      overlay.classList.add("hidden");
      resolve(accepted);
    };
    const { signal } = listeners;
    byId("confirmAcceptBtn").addEventListener("click", () => close(true), {
      signal,
    });
    byId("confirmCancelBtn").addEventListener("click", () => close(false), {
      signal,
    });
    overlay.addEventListener(
      "click",
      (event) => event.target === overlay && close(false),
      { signal },
    );
    document.addEventListener(
      "keydown",
      (event) => event.key === "Escape" && close(false),
      { signal },
    );
  });
}

export function setUpOverlay(overlay) {
  const close = () => overlay.classList.add("hidden");
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay || event.target.closest("[data-close]"))
      close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
}

const isMaximized = () => consoleContainer.classList.contains("maximized");

function placeConsole(rect) {
  for (const property of RESIZE_PROPERTIES)
    consoleContainer.style[property] = rect ? `${rect[property]}px` : "";
}

async function toggleMaximized() {
  if (isMaximized()) {
    placeConsole(consoleSpacer.getBoundingClientRect());
    await delay(RESIZE_DURATION);
    consoleContainer.classList.remove("maximized");
    consoleSpacer.classList.remove("active");
    placeConsole(null);
  } else {
    consoleContainer.classList.remove("minimized");
    const rect = consoleContainer.getBoundingClientRect();
    consoleSpacer.classList.add("active");
    consoleContainer.classList.add("maximized");
    placeConsole(rect);
    void consoleContainer.offsetWidth;
    Object.assign(consoleContainer.style, {
      top: "0",
      left: "0",
      width: "100vw",
      height: "100vh",
    });
    await delay(RESIZE_DURATION);
  }
}

function setUpConsole() {
  let resizing = false;
  const whenIdle = (action) => async () => {
    if (resizing) return;
    resizing = true;
    await action();
    resizing = false;
  };

  new ResizeObserver(scrollToEnd).observe(output);
  byId("macClose").addEventListener("click", () => log.reset("ready"));
  byId("macMax").addEventListener("click", whenIdle(toggleMaximized));
  byId("macMin").addEventListener(
    "click",
    whenIdle(async () => {
      if (isMaximized()) {
        await toggleMaximized();
        consoleContainer.classList.add("minimized");
      } else {
        consoleContainer.classList.toggle("minimized");
      }
      await delay(RESIZE_DURATION);
    }),
  );
}

function setUpRipples() {
  document.addEventListener("mousedown", (event) => {
    const button = event.target.closest("button:not(:disabled, .mac-btn)");
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    button.append(ripple);
    setTimeout(() => ripple.remove(), RIPPLE_DURATION);
  });
}

export function setUpUi() {
  setUpConsole();
  setUpRipples();
}
