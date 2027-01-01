import { setUpDashboard } from "./dashboard.js";
import { initializeLanguage } from "./i18n.js";
import { setUpSettings } from "./settings.js";
import { recordRun } from "./store.js";
import { log, setUpUi } from "./ui.js";
import { setUpUpdates } from "./updates.js";

initializeLanguage();
setUpUi();
setUpUpdates();
setUpDashboard();
setUpSettings();
log.reset("ready");
recordRun();
