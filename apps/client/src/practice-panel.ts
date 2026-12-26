import { CHARACTERS, type CharacterId } from "@arena/shared";
import { iconLabel, menuIcon } from "./menu-icons";
import { PRACTICE_DPS_WINDOW } from "./practice-meter";
import "./practice-panel.css";
import { t } from "./i18n";

/**
 * Solo test mode's panel: the numbers on top, then the set-up (fighter and
 * three switches, two by two), then Reset and Exit. Laid out to fit a phone
 * held sideways without scrolling (practice-panel.css). The ids are the
 * ones main.ts wires up.
 */
export const PRACTICE_STATS = [
  ["last"],
  ["dps"],
  ["dealt"],
  ["taken"],
  ["skills"],
] as const;
export type PracticeStat = (typeof PRACTICE_STATS)[number][0];
const statLabel = (id: PracticeStat) =>
  id === "dps"
    ? t("lobby.practice.dps", { s: PRACTICE_DPS_WINDOW })
    : t(`lobby.practice.${id}`);

/** One switch: a real checkbox (tests and keyboards use it), drawn as a toggle. */
function toggle(id: string, label: string, hint: string) {
  return `<label class="pp-item pp-toggle" for="${id}"><span class="pp-item-text"><b>${label}</b><small>${hint}</small></span><input id="${id}" type="checkbox" role="switch"></label>`;
}

export function practicePanelMarkup(current: CharacterId) {
  const options = Object.values(CHARACTERS)
    .map(
      (c) =>
        `<option value="${c.id}"${current === c.id ? " selected" : ""}>${c.name}</option>`,
    )
    .join("");
  const stats = PRACTICE_STATS.map(
    ([id]) =>
      `<span class="pp-stat"><b class="ui-num" id="practice-${id}">0</b><small>${statLabel(id)}</small></span>`,
  ).join("");
  return (
    `<details id="practice-settings" class="practice-settings"><summary>${t("lobby.practice.summary")}</summary>` +
    `<div class="practice-panel pp" role="group" aria-labelledby="pp-title">` +
    `<header class="pp-head"><span class="pp-title"><span class="pp-icon" aria-hidden="true">${menuIcon("target")}</span><span><b id="pp-title">${t("hub.mode.practice")}</b><small>${t("lobby.practice.sub")}</small></span></span><button type="button" class="pp-close" id="practice-close" aria-label="${t("lobby.practice.close")}">×</button></header>` +
    `<div class="pp-stats" id="practice-stats" role="group" aria-label="${t("lobby.practice.numbers")}">${stats}</div>` +
    `<div class="pp-grid">` +
    `<label class="pp-item pp-fighter" for="practice-character"><span class="pp-item-text"><b>${t("lobby.practice.fighter")}</b><small>${t("lobby.practice.fighter.hint")}</small></span><select id="practice-character">${options}</select></label>` +
    toggle(
      "practice-unlimited",
      t("lobby.practice.noCooldowns"),
      t("lobby.practice.noCooldowns.hint"),
    ) +
    toggle(
      "practice-attacks",
      t("lobby.practice.attacks"),
      t("lobby.practice.attacks.hint"),
    ) +
    toggle("practice-ex", t("lobby.practice.ex"), t("lobby.practice.ex.hint")) +
    `</div>` +
    `<div class="pp-actions"><button type="button" class="secondary btn-secondary" id="practice-reset">${iconLabel("again", t("lobby.practice.reset"))}</button><button type="button" class="quiet leave-button" id="practice-exit">${iconLabel("leave", t("lobby.practice.exit"))}</button></div>` +
    `</div></details>`
  );
}

/** Solo test's switches, kept on this device for the next Solo test. */
export interface PracticePrefs {
  unlimitedCooldowns: boolean;
  targetAttacks: boolean;
  ex: boolean;
}
const PREFS_KEY = "ea-practice";
export function loadPracticePrefs(): PracticePrefs {
  let saved: Partial<PracticePrefs> = {};
  try {
    saved = JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}") ?? {};
  } catch {
    /* No storage, or a broken entry: start from off. */
  }
  return {
    unlimitedCooldowns: saved.unlimitedCooldowns === true,
    targetAttacks: saved.targetAttacks === true,
    ex: saved.ex === true,
  };
}
export function savePracticePrefs(prefs: PracticePrefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* Private mode: this visit only. */
  }
}
