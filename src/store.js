function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

const writeJson = (key, value) =>
  localStorage.setItem(key, JSON.stringify(value));

export function readFlag(key, fallback) {
  const stored = localStorage.getItem(key);
  return stored === null ? fallback : stored === "true";
}

const IGNORED_KEY = "winget_blacklist";
let ignored = readJson(IGNORED_KEY, []);

export const ignoredApps = {
  all: () => ignored,
  matches: ({ id, name }) => ignored.includes(id) || ignored.includes(name),
  add(id) {
    if (!ignored.includes(id)) ignored.push(id);
    writeJson(IGNORED_KEY, ignored);
  },
  remove(entry) {
    ignored = ignored.filter((item) => item !== entry);
    writeJson(IGNORED_KEY, ignored);
  },
};

const STATS_KEY = "winget_stats";

export const stats = {
  firstRunDate: Date.now(),
  runs: 0,
  scans: 0,
  totalUpdates: 0,
  appUpdateCounts: {},
  ...readJson(STATS_KEY, {}),
};

const saveStats = () => writeJson(STATS_KEY, stats);

export function recordRun() {
  stats.runs += 1;
  saveStats();
}

export function recordScan() {
  stats.scans += 1;
  saveStats();
}

export function recordUpdate(name) {
  stats.totalUpdates += 1;
  stats.appUpdateCounts[name] = (stats.appUpdateCounts[name] || 0) + 1;
  saveStats();
}
