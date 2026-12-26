// The player's language before the game's scripts run, as boot.ts does on
// the page, but at once: every language is in the harness's scripts, so
// main.ts loads with the page as it used to, and specs that reach the game
// right after page.goto() find it started.
import { locale, useLanguage } from "../../../apps/client/src/i18n";
import { MESSAGES } from "../../../apps/client/src/i18n/all";

useLanguage(MESSAGES[locale()]);
