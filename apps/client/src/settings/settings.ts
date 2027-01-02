import {
  type Ability,
  CHARACTERS,
  kitOf,
  ULT_SLOT,
} from "../../../../packages/shared/src/index";
import { abilityIcon } from "../ability-icons";
import { appIconCardHTML, bindAppIconCard } from "../app-icon-setting";
import {
  myId,
  reducedMotion,
  setSettingsOpen,
  setWantedPlazaClosed,
  state,
  watching,
} from "../app/app-state";
import { perfMode, setPerfMode } from "../battle-perf";
import { resetBattleQuality } from "../battle-quality";
import { showControlsScreen } from "../controls-screen";
import { rumble, setVibration, vibrationOn } from "../game-feel";
import { firstPad } from "../gamepad";
import { softwareRendering } from "../gpu-check";
import {
  autoChoosesLow,
  autoLowWhy,
  graphicsSetting,
  type GraphicsSetting,
  lowGraphics,
  setGraphicsSetting,
} from "../graphics-quality";
import { changeLanguage } from "../language/change";
import { locale, type Locale, LOCALES, t } from "../i18n";
import { plaza, plazaLow, syncHub } from "../lobby/hub";
import { iconLabel, type IconName, menuIcon } from "../menu-icons";
import { INSTAGRAM_URL, isNativeApp, PRIVACY_URL } from "../native";
import { syncPerfHud } from "../perf-hud";
import { othersHeard, setOthersHeard } from "../plaza/notes/others-heard";
import { storyShown } from "../story/world/story-entry";
import {
  installAvailable,
  runningStandalone,
  showFullscreenHelp,
} from "../pwa";
import {
  reducedMotion as reducedMotionChoice,
  setReducedMotion,
} from "../reduced-motion";
import { skillName, skillText } from "../skill-words";
import { BUILD_ID } from "../title-screen";
import { syncUiEffects } from "../ui/ui-effects";
import { openGuide, showHowToPlay } from "./help";
import type { AccountUI } from "../accounts";
import type { SettingsDeps as Deps } from "../main";

/*
 * Settings (docs/code-health-plan.md, step C9): the Settings panel and its
 * tabs (Game, Help, Account, About), the graphics, sound, vibration,
 * motion, language and display rows, the server's state on About, and the
 * screens Settings opens with a way back (your skills, credits, controls).
 * Moved out of main.ts as it was. What it uses of main.ts is handed over
 * once by main.ts (bindSettings), under the names it always used;
 * accountsUI, which main.ts sets later, is read through a getter.
 */

// main.ts's part, bound once by bindSettings.
let audio!: Deps["audio"],
  battleQuality!: Deps["battleQuality"],
  $!: Deps["$"],
  escape!: Deps["escape"],
  toast!: Deps["toast"],
  touch!: Deps["touch"],
  leave!: Deps["leave"],
  dialog!: Deps["dialog"],
  leaveButton!: Deps["leaveButton"],
  connection!: Deps["connection"],
  reportContext!: Deps["reportContext"],
  accountsUI!: () => AccountUI;
export function bindSettings(deps: Deps) {
  ({
    audio,
    battleQuality,
    $,
    escape,
    toast,
    touch,
    leave,
    dialog,
    leaveButton,
    connection,
    reportContext,
    accountsUI,
  } = deps);
}

/**
 * Settings → Graphics's own three buttons. Only these: the Lobby, the
 * Plaza, a room and each hub screen carry data-graphics too (their level,
 * for their CSS), and a bare [data-graphics] gave them this click once
 * Settings had opened. Every tap on the Lobby then chose a graphics level
 * (Auto, or Low), and the pet was drawn afresh, a blink per tap (owner,
 * 8 Dec: "pet bị chớp chớp theo tap").
 */
const GRAPHICS_CHOICE = '.prefs-choice > [role="radio"][data-graphics]';
/** Settings → Graphics: Auto, High or Low for the Plaza (graphics-quality.ts). */
function graphicsRow() {
  const setting = graphicsSetting();
  const option = (value: GraphicsSetting, label: string) =>
    `<button type="button" role="radio" data-graphics="${value}" aria-checked="${setting === value}">${label}</button>`;
  return `<div class="st-row st-graphics"><span class="st-row-text"><b id="prefs-graphics">${t("settings.graphics")}</b><small class="prefs-graphics-note">${graphicsNote(setting)}</small></span><div class="prefs-choice" role="radiogroup" aria-labelledby="prefs-graphics">${option("auto", t("settings.graphics.auto"))}${option("high", t("settings.graphics.high"))}${option("low", t("settings.graphics.low"))}</div></div>${softwareRendering() ? gpuOffNote() : ""}`;
}
/** Shown when the browser draws without the graphics card (gpu-check.ts). */
const gpuOffNote = () =>
  `<p class="prefs-gpu-off" role="note">${t("settings.gpuOff", { title: `<b>${t("settings.gpuOff.title")}</b>` })}</p>`;
function graphicsNote(setting: GraphicsSetting) {
  if (setting === "high") return t("settings.graphics.note.high");
  if (setting === "low") return t("settings.graphics.note.low");
  if (!autoChoosesLow()) return t("settings.graphics.note.auto");
  // Kept in English by the Plaza ("Plaza ran at 41 fps"): its number only.
  const fps = /(\d+) fps/.exec(autoLowWhy())?.[1];
  const why = softwareRendering()
    ? t("settings.graphics.why.gpu")
    : fps
      ? t("settings.graphics.why.fps", { fps })
      : t("settings.graphics.why.slow");
  return t("settings.graphics.note.autoLow", {
    level: `<b>${t("settings.graphics.low")}</b>`,
    why,
  });
}
/** Five taps on Graphics' title within 3 s: the frame-rate line over every
 *  screen and the battle read-out, on this device (perf-hud.ts,
 *  perf-overlay.ts).
 *  A tool to screenshot when something lags (the iPhone app has no address
 *  bar for `?perf=1`), so it adds no row to Settings, which fits a phone
 *  held sideways without scrolling. */
let perfTaps: number[] = [];
function bindGraphicsCard() {
  const title = document.querySelector<HTMLElement>("#prefs-graphics");
  if (title)
    title.onclick = () => {
      const now = performance.now();
      perfTaps = [...perfTaps.filter((t) => now - t < 3000), now];
      if (perfTaps.length < 5) return;
      perfTaps = [];
      const on = !perfMode();
      setPerfMode(on);
      toast(on ? "Frame rate read-out on" : "Frame rate read-out off");
      syncPerfHud();
    };
  for (const b of Array.from(
    document.querySelectorAll<HTMLButtonElement>(GRAPHICS_CHOICE),
  ))
    b.onclick = () => {
      const value = b.dataset.graphics as GraphicsSetting;
      setGraphicsSetting(value);
      syncUiEffects();
      // The Lobby's fighters follow at once (lobby-screen.ts).
      document.dispatchEvent(new Event("ea-graphics-change"));
      // Picking Auto again measures battles afresh too.
      if (value === "auto") battleQuality.reset(resetBattleQuality);
      for (const other of Array.from(
        document.querySelectorAll<HTMLButtonElement>(GRAPHICS_CHOICE),
      ))
        other.setAttribute("aria-checked", String(other === b));
      const note = document.querySelector(".prefs-graphics-note");
      if (note) note.innerHTML = graphicsNote(value);
      // The Plaza behind the dialog reloads at the new quality.
      if (plaza && plazaLow !== lowGraphics()) {
        setWantedPlazaClosed(true);
        plaza.close();
        setWantedPlazaClosed(false);
        syncHub();
      }
    };
}
/** A labelled slider with its value shown as a percentage beside the label. */
function prefSlider(
  id: string,
  label: string,
  value: number,
  range: { min: number; max: number; step: number },
) {
  return `<label class="prefs-slider"><span class="prefs-slider-label">${label}</span><output for="${id}" data-pref-for="${id}">${Math.round(value * 100)}%</output><input type="range" id="${id}" min="${range.min}" max="${range.max}" step="${range.step}" value="${value}"></label>`;
}
/** Keep every slider's percentage in step with its knob. */
function syncPrefOutputs(root: ParentNode) {
  for (const out of Array.from(
    root.querySelectorAll<HTMLOutputElement>("output[data-pref-for]"),
  )) {
    const input = document.getElementById(
      out.dataset.prefFor!,
    ) as HTMLInputElement | null;
    if (input) out.value = `${Math.round(Number(input.value) * 100)}%`;
  }
}
const syncDialogPrefs = () => syncPrefOutputs($<HTMLDialogElement>("dialog"));
/**
 * Settings: the gear opens it (owner, 28 Nov 2026: the gear's menu went).
 * Four tabs on its masthead, so each fits a phone held sideways without
 * scrolling (settings-screen.css):
 *
 * - Game: Sound on the left; on the right, Display in the hub (graphics,
 *   full screen where it applies, motion) or This match in a room or battle
 *   (practice tools, your skills, motion).
 * - Help: How to play, Controls, Getting started (in the hub) and Report a
 *   problem.
 * - Account (in the hub, signed in): your player card and Log out.
 * - About: the server while it isn't connected, the version, Instagram,
 *   Credits and the privacy policy.
 *
 * Leaving a room or a match stays in the footer, whatever the tab.
 */
type SettingsTab = "game" | "help" | "account" | "about";
const SETTINGS_TAB_LABEL: Record<SettingsTab, () => string> = {
  game: () => t("settings.tab.game"),
  help: () => t("settings.tab.help"),
  account: () => t("settings.tab.account"),
  about: () => t("settings.tab.about"),
};
/** The tab Settings opens on: the last one used this visit. */
let settingsTab: SettingsTab = "game";
function settingsTabs(): SettingsTab[] {
  // Logging out isn't for the middle of a match, nor before you are in.
  return !state && accountsUI()?.account
    ? ["game", "help", "account", "about"]
    : ["game", "help", "about"];
}
/** A row of Settings: what it is, a line about it, and its button. The
 *  button shows one of the game's line icons, or a brand's own mark. */
function settingsAction(
  id: string,
  title: string,
  note: string,
  icon: IconName | { html: string },
  label: string,
) {
  const content =
    typeof icon === "string"
      ? iconLabel(icon, label)
      : `${icon.html}<span>${label}</span>`;
  return `<div class="st-row"><span class="st-row-text"><b>${title}</b><small>${note}</small></span><button type="button" id="${id}" class="secondary btn-secondary st-action">${content}</button></div>`;
}
/** Instagram's own mark in its own colours, so the row is known at a glance
 *  (owner, 28 Nov). Drawn as the website's Instagram link is, so the two
 *  match; its gradient's id is one nothing else in the page uses. */
const INSTAGRAM_ICON = `<svg class="button-icon st-brand-icon" viewBox="0 0 24 24" aria-hidden="true"><defs><radialGradient id="settings-ig-app" cx="0.3" cy="1.07" r="1.3"><stop offset="0" stop-color="#fdf497"/><stop offset="0.05" stop-color="#fdf497"/><stop offset="0.45" stop-color="#fd5949"/><stop offset="0.6" stop-color="#d6249f"/><stop offset="0.9" stop-color="#285aeb"/></radialGradient></defs><rect width="24" height="24" rx="6" fill="url(#settings-ig-app)"/><g fill="none" stroke="#fff" stroke-width="1.8"><rect x="5" y="5" width="14" height="14" rx="4"/><circle cx="12" cy="12" r="3.3"/></g><circle cx="16.4" cy="7.6" r="1.1" fill="#fff"/></svg>`;
/** A row that says something and has nothing to press. */
const settingsFact = (id: string, title: string, value: string) =>
  `<div class="st-row st-fact" id="${id}"><span class="st-row-text"><b>${title}</b></span><span class="st-value">${value}</span></div>`;
/** The server's line in About: there only while it isn't connected. */
function serverRow() {
  return connection.online
    ? ""
    : `<div class="st-row st-server" id="settings-server" role="status"><span class="st-row-text"><b>${t("settings.server")}</b><small>${t("settings.server.note")}</small></span><span class="st-value">${escape(connection.text)}</span></div>`;
}
function settingsMarkup(reduced: boolean) {
  // The game's own switch, off by default (reduced-motion.ts): the device's
  // accessibility setting no longer decides it (owner, 27 Nov 2026).
  const motion = `<div class="st-row"><span class="st-row-text"><b id="prefs-motion">${t("settings.motion")}</b><small>${t("settings.motion.note")}</small></span><button type="button" class="prefs-switch" id="settings-motion" role="switch" aria-labelledby="prefs-motion" aria-checked="${reduced}"><span>${onOff(reduced)}</span></button></div>`;
  const sound = `<section class="prefs-card st-card" aria-labelledby="prefs-sound"><h3 id="prefs-sound">${menuIcon("sound")}${t("settings.sound")}</h3>${prefSlider("music", t("settings.music"), audio.music, { min: 0, max: 1, step: 0.01 })}${prefSlider("effects", t("settings.effects"), audio.effects, { min: 0, max: 1, step: 0.01 })}${vibrationRow()}${othersNotesRow()}</section>`;
  let side: string;
  if (state) {
    // In a room: what this match offers, then motion.
    const practiceTools =
      state.practice && touch.enabled
        ? `<div class="st-row settings-quick-actions"><span class="st-row-text"><b>${t("settings.practice")}</b><small>${t("settings.practice.note")}</small></span><button id="settings-practice" class="secondary btn-secondary">${iconLabel("target", t("settings.practice.button"))}</button></div>`
        : "";
    const note = state.practice
      ? ""
      : `<p class="st-note">${t("settings.match.onlineNote")}</p>`;
    // What each of your skills does: on a phone there is no hover to read
    // it, and holding a skill button casts it.
    const skills = state.players.some((p) => p.id === myId)
      ? `<div class="st-row"><span class="st-row-text"><b>${t("settings.skills")}</b><small>${t("settings.skills.note")}</small></span><button id="settings-skills" class="secondary btn-secondary">${iconLabel("info", t("settings.skills.button"))}</button></div>`
      : "";
    side = `<section class="prefs-card st-card" aria-labelledby="prefs-match"><h3 id="prefs-match">${menuIcon("battle")}${t("settings.match")}</h3>${note}${practiceTools}${skills}${motion}</section>`;
  } else
    side = `<section class="prefs-card st-card" aria-labelledby="prefs-display"><h3 id="prefs-display">${menuIcon("fullscreen")}${t("settings.display")}</h3>${graphicsRow()}${fullscreenRow()}${languageRow()}${motion}</section>`;
  const appIcon = !state && isNativeApp() ? appIconCardHTML() : "";
  const game = `<div class="st-cols">${sound}${side}${appIcon}</div>`;
  const help = `<section class="prefs-card st-card st-list" aria-label="${t("settings.tab.help")}">${settingsAction("settings-howto", t("settings.howto"), t("settings.howto.note"), "help", t("common.open"))}${settingsAction("open-controls", touch.enabled ? t("settings.controls") : t("settings.controlsKeys"), touch.enabled ? t("settings.controls.touchNote") : t("settings.controls.keysNote"), touch.enabled ? "settings" : "keyboard", t("common.open"))}${!state ? settingsAction("settings-guide", t("settings.guide"), t("settings.guide.note"), "sparkle", t("common.open")) : ""}${settingsAction("settings-report", t("settings.report"), t("settings.report.note"), "report", t("settings.report.button"))}</section>`;
  const account = accountsUI()?.account;
  const you = account
    ? `<section class="prefs-card st-card st-list" aria-label="${t("settings.tab.account")}">${settingsAction("settings-profile", escape(account.displayName), account.guest ? t("settings.profile.guestNote") : t("settings.profile.note"), "user", t("settings.profile.button"))}${settingsAction("settings-logout", t("settings.logout"), account.guest ? t("settings.logout.guestNote") : t("settings.logout.note"), "leave", t("settings.logout"))}</section>`
    : "";
  const about = `<section class="prefs-card st-card st-list" aria-label="${t("settings.tab.about")}">${serverRow()}${settingsFact("settings-version", t("settings.version"), BUILD_ID ? escape(BUILD_ID) : t("settings.version.dev"))}${settingsAction("settings-instagram", "Instagram", t("settings.instagram.note"), { html: INSTAGRAM_ICON }, t("common.open"))}${settingsAction("settings-credits", t("settings.credits"), t("settings.credits.note"), "star", t("common.open"))}${settingsAction("settings-privacy", t("settings.privacy"), t("settings.privacy.note"), "help", t("common.open"))}</section>`;
  const panes: Record<SettingsTab, string> = {
    game,
    help,
    account: you,
    about,
  };
  const tabs = settingsTabs();
  if (!tabs.includes(settingsTab)) settingsTab = "game";
  const tabRow = `<div class="settings-tabs" role="tablist" aria-label="${t("settings.title")}" data-dialog-head-tabs>${tabs.map((tab) => `<button type="button" role="tab" class="settings-tab" id="settings-tab-${tab}" data-settings-tab="${tab}" aria-controls="settings-${tab}" aria-selected="${tab === settingsTab}" tabindex="${tab === settingsTab ? 0 : -1}">${SETTINGS_TAB_LABEL[tab]()}</button>`).join("")}</div>`;
  const body = tabs
    .map(
      (tab) =>
        `<div class="settings-pane" id="settings-${tab}" role="tabpanel" aria-labelledby="settings-tab-${tab}"${tab === settingsTab ? "" : " data-pane-off inert"}>${panes[tab]}</div>`,
    )
    .join("");
  const leave = myId
    ? leaveButton()
    : watching
      ? `<button id="exit-room" class="secondary btn-secondary leave-button">${iconLabel("stop-watching", t("settings.stopWatching"))}</button>`
      : "";
  return `<div class="settings-screen st" data-tab="${settingsTab}"><h2>${t("settings.title")}</h2>${tabRow}${body}${leave ? `<div class="settings-actions">${leave}</div>` : ""}</div>`;
}
/** Show one of Settings' tabs (and remember it for the next time). */
function showSettingsTab(tab: SettingsTab, focus = false) {
  const box = $<HTMLDialogElement>("dialog");
  const screen = box.querySelector<HTMLElement>(".settings-screen");
  if (!screen) return;
  settingsTab = tab;
  screen.dataset.tab = tab;
  for (const b of Array.from(
    box.querySelectorAll<HTMLButtonElement>("[data-settings-tab]"),
  )) {
    const on = b.dataset.settingsTab === tab;
    b.setAttribute("aria-selected", String(on));
    b.tabIndex = on ? 0 : -1;
    if (on && focus) b.focus();
  }
  for (const pane of Array.from(
    box.querySelectorAll<HTMLElement>(".settings-pane"),
  )) {
    // Out of sight but still taking room (settings-screen.css), and out of
    // reach of taps, the keyboard and screen readers.
    const off = pane.id !== `settings-${tab}`;
    pane.toggleAttribute("data-pane-off", off);
    pane.inert = off;
  }
  box.querySelector(".dialog-content")?.scrollTo({ top: 0 });
}
export function setConnection(text = connection.text, online = false) {
  connection.text = text;
  connection.online = online;
  // About open: its line comes, goes or changes in place.
  const about = document.querySelector<HTMLElement>(
    "#settings-about > .st-list",
  );
  if (!about) return;
  about.querySelector("#settings-server")?.remove();
  about.insertAdjacentHTML("afterbegin", serverRow());
}
/** A switch's word: On or Off, in the player's language. */
const onOff = (on: boolean) => t(on ? "common.on" : "common.off");
/**
 * Settings → Display → Language (i18n/index.ts): the language by its own
 * name.
 */
function languageRow() {
  const name = LOCALES.find((l) => l.id === locale())!.name;
  return `<div class="st-row"><span class="st-row-text"><b id="prefs-language">${t("settings.language")}</b><small>${t("settings.language.note")}</small></span><button type="button" id="settings-language" class="secondary btn-secondary st-action" aria-describedby="prefs-language" lang="${locale()}">${iconLabel("language", name)}</button></div>`;
}
/** The Language list, from Settings or the front door's field: each
 *  language in its own words, the one in use marked; picking another loads
 *  the game again in it. Only Settings' list has a way back to Settings. */
export function showLanguages(from: "settings" | "front-door" = "settings") {
  const list = LOCALES.map(
    (l) =>
      `<li><button type="button" class="secondary btn-secondary lang-choice" data-locale="${l.id}" lang="${l.id}" aria-pressed="${l.id === locale()}">${l.name}</button></li>`,
  ).join("");
  dialog(
    `<div class="language-screen" data-dialog-size="s"${from === "front-door" ? ' data-dialog-look="sign"' : ""}>${from === "settings" ? `<button type="button" class="quiet" id="language-back">${iconLabel("back", t("settings.title"))}</button>` : ""}<h2>${t("settings.language")}</h2><ul class="lang-list">${list}</ul></div>`,
  );
  const back = () =>
    from === "settings" ? showSettings() : $("close-dialog").click();
  if (from === "settings") $("language-back").onclick = back;
  const choices = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-locale]"),
  );
  for (const b of choices)
    b.onclick = async () => {
      const id = b.dataset.locale as Locale;
      if (id === locale()) return back();
      // One pick at a time, while its words are fetched.
      for (const choice of choices) choice.disabled = true;
      // The game loads again in it (offered in the hub and at the front
      // door, never in a match, so nothing is lost).
      if (await changeLanguage(id)) return;
      for (const choice of choices) choice.disabled = false;
      toast(t("hub.toast.noResponse"), "warn");
    };
}
/**
 * Settings → Sound → Vibration (owner, 25 Nov 2026): the buzz when hits land
 * (and the Plaza's fishing), on or off. In the Sound card so it is there in
 * a match too.
 */
function vibrationRow() {
  const on = vibrationOn();
  return `<div class="st-row"><span class="st-row-text"><b id="prefs-vibration">${t("settings.vibration")}</b><small>${t("settings.vibration.note")}</small></span><button type="button" class="prefs-switch" id="settings-vibration" role="switch" aria-labelledby="prefs-vibration" aria-checked="${on}"><span>${onOff(on)}</span></button></div>`;
}
function bindVibrationRow() {
  const button = document.getElementById("settings-vibration");
  if (!button) return;
  button.onclick = () => {
    const on = !vibrationOn();
    setVibration(on);
    button.setAttribute("aria-checked", String(on));
    button.querySelector("span")!.textContent = onOff(on);
    // A short buzz so you feel it's back on.
    if (on) rumble(40, 0.5);
  };
}
/**
 * Settings → Sound → Other players' notes: the Keepers' notes others play at
 * the Plaza's fountain (plaza/notes/others-heard.ts).
 */
function othersNotesRow() {
  if (state || !storyShown()) return "";
  const on = othersHeard();
  return `<div class="st-row"><span class="st-row-text"><b id="prefs-others-notes">${t("storynotes.setting")}</b><small>${t("storynotes.setting.note")}</small></span><button type="button" class="prefs-switch" id="settings-others-notes" role="switch" aria-labelledby="prefs-others-notes" aria-checked="${on}"><span>${onOff(on)}</span></button></div>`;
}
function bindOthersNotesRow() {
  const button = document.getElementById("settings-others-notes");
  if (!button) return;
  button.onclick = () => {
    const on = !othersHeard();
    setOthersHeard(on);
    button.setAttribute("aria-checked", String(on));
    button.querySelector("span")!.textContent = onOff(on);
  };
}
function bindMotionRow() {
  const button = document.getElementById("settings-motion");
  if (!button) return;
  button.onclick = () => {
    const on = !reducedMotionChoice();
    setReducedMotion(on);
    button.setAttribute("aria-checked", String(on));
    button.querySelector("span")!.textContent = onOff(on);
  };
}
export function showSettings() {
  setSettingsOpen(true);
  dialog(settingsMarkup(reducedMotion));
  bindGraphicsCard();
  void bindAppIconCard(toast);
  for (const kind of ["music", "effects"] as const)
    $(kind).oninput = () => {
      audio.unlock();
      audio.set(kind, Number($<HTMLInputElement>(kind).value));
    };
  const box = $<HTMLDialogElement>("dialog");
  // Same function each time, so reopening Settings doesn't stack listeners.
  box.addEventListener("input", syncDialogPrefs);
  const practice = document.getElementById("settings-practice");
  if (practice)
    practice.onclick = () => {
      $<HTMLDialogElement>("dialog").close();
      setSettingsOpen(false);
      ($("practice-settings") as HTMLDetailsElement).open = true;
    };
  bindDisplayCard();
  bindVibrationRow();
  bindMotionRow();
  bindOthersNotesRow();
  const tabs = box.querySelector<HTMLElement>(".settings-tabs");
  if (tabs) {
    tabs.onclick = (event) => {
      const tab = (event.target as Element).closest<HTMLElement>(
        "[data-settings-tab]",
      );
      if (tab) showSettingsTab(tab.dataset.settingsTab as SettingsTab);
    };
    // Arrow keys move between the tabs (the tablist pattern).
    tabs.onkeydown = (event) => {
      const step =
        event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      const all = settingsTabs();
      const next =
        all[(all.indexOf(settingsTab) + step + all.length) % all.length];
      showSettingsTab(next, true);
    };
  }
  const on = (id: string, run: () => void) => {
    const button = document.getElementById(id);
    if (button) button.onclick = run;
  };
  on("open-controls", showControls);
  on("settings-howto", () => showHowToPlay());
  on("settings-guide", openGuide);
  on("settings-report", () => accountsUI().showReport(reportContext()));
  on("settings-profile", () => {
    $<HTMLDialogElement>("dialog").close();
    void accountsUI().showProfile();
  });
  // The header's own log-out button asks a guest first (accounts.ts).
  on("settings-logout", () => {
    $<HTMLDialogElement>("dialog").close();
    document.getElementById("account-logout")?.click();
  });
  on("settings-instagram", () =>
    window.open(INSTAGRAM_URL, "_blank", "noopener"),
  );
  on("settings-credits", showCredits);
  on("settings-language", () => showLanguages());
  on("settings-privacy", () => window.open(PRIVACY_URL, "_blank", "noopener"));
  on("settings-skills", showSkills);
  on("exit-room", () => void leave());
}
/**
 * Settings → Display → Full screen, only where it applies (owner, 28 Nov
 * 2026): a switch where the browser can hide its bars; on an iPhone's
 * browser, which can't, the way to the Home Screen ("Want fullscreen?",
 * pwa.ts). Nothing in the app or when opened from the Home Screen: those
 * are full screen already (the app shows App icon instead).
 */
const fullscreenSupported = () =>
  !!document.documentElement.requestFullscreen &&
  document.fullscreenEnabled !== false;
function fullscreenRow() {
  if (isNativeApp() || runningStandalone()) return "";
  if (!fullscreenSupported())
    return `<div class="st-row"><span class="st-row-text"><b id="prefs-fullscreen">${t("settings.fullscreen")}</b><small>${t("settings.fullscreen.homeNote")}</small></span><button type="button" id="settings-fullscreen-how" class="secondary btn-secondary st-action" aria-describedby="prefs-fullscreen">${iconLabel("fullscreen", t("settings.fullscreen.how"))}</button></div>`;
  const on = !!document.fullscreenElement;
  // Where the browser offers to install the game (Chrome), the way to the
  // home screen too: it then opens like an app ("Want fullscreen?").
  const install = installAvailable()
    ? `<div class="st-row"><span class="st-row-text"><b id="prefs-install">${t("settings.install")}</b><small>${t("settings.install.note")}</small></span><button type="button" id="settings-install" class="secondary btn-secondary st-action" aria-describedby="prefs-install">${iconLabel("fullscreen", t("common.add"))}</button></div>`
    : "";
  return `<div class="st-row"><span class="st-row-text"><b id="prefs-fullscreen">${t("settings.fullscreen")}</b><small>${t("settings.fullscreen.note")}</small></span><button type="button" class="prefs-switch" id="settings-fullscreen" role="switch" aria-labelledby="prefs-fullscreen" aria-checked="${on}"><span>${onOff(on)}</span></button></div>${install}`;
}
export function syncDisplayCard() {
  const button = document.getElementById("settings-fullscreen");
  if (!button) return;
  const on = !!document.fullscreenElement;
  button.setAttribute("aria-checked", String(on));
  button.querySelector("span")!.textContent = onOff(on);
}
function bindDisplayCard() {
  for (const id of ["settings-fullscreen-how", "settings-install"]) {
    const how = document.getElementById(id);
    if (how) how.onclick = showFullscreenHelp;
  }
  const button = document.getElementById("settings-fullscreen");
  if (!button) return;
  button.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      toast(t("settings.fullscreen.unavailable"), "warn");
    }
    syncDisplayCard();
  };
}
/** Settings → Your skills: the fighter you play now, with a way back. */
function showSkills() {
  const me = state?.players.find((p) => p.id === myId);
  if (!me) return showSettings();
  const c = CHARACTERS[me.character];
  const kit = kitOf(me.character, me.rites);
  // The icon goes by the English name (ability-icons.ts); the words are the player's.
  const row = (a: Ability, when: string) =>
    `<li class="sk-row"><span class="sk-icon">${abilityIcon(a.name)}</span><span class="sk-text"><b>${escape(skillName(a))}</b><small>${escape(when)}</small><span>${escape(skillText(a))}</span></span></li>`;
  const list = [
    row(c.basic, t("skills.basic")),
    ...kit.skills.map((a, i) =>
      row(
        a,
        i === ULT_SLOT
          ? t("skills.ultimate")
          : t("skills.slot", { n: i + 1, seconds: a.cooldown }),
      ),
    ),
  ].join("");
  dialog(
    `<div class="skills-screen"><button type="button" class="quiet" id="skills-back">${iconLabel("back", t("settings.title"))}</button><h2>${t("skills.title", { name: escape(c.name) })}</h2><ul class="sk-list">${list}</ul></div>`,
  );
  $("skills-back").onclick = showSettings;
}
/** Who and what made the game (opened from Settings, with a way back). */
function showCredits() {
  dialog(
    `<div class="credits-screen" data-dialog-size="m"><button type="button" class="quiet" id="credits-back">${iconLabel("back", t("settings.title"))}</button><h2>${t("misc.credits.title")}</h2><div class="credits-hero"><span class="credits-crest" aria-hidden="true"><svg viewBox="0 0 64 64"><defs><linearGradient id="credits-crest" x2="0" y2="1"><stop stop-color="#fff1a3"/><stop offset="1" stop-color="#d9a340"/></linearGradient></defs><path fill="url(#credits-crest)" fill-rule="evenodd" d="M32 2 42 21 62 32 43 43 32 62 21 43 2 32 21 21Zm0 14L16 32l16 16 16-16Z"/></svg></span><div><b>TussleTails</b><small>${t("misc.credits.tagline")}</small></div></div><div class="credits-grid"><section class="prefs-card"><h3>${menuIcon("user")}${t("misc.credits.world")}</h3><p>${t("misc.credits.worldText", { n: Object.keys(CHARACTERS).length })}</p></section><section class="prefs-card"><h3>${menuIcon("sound")}${t("misc.credits.music")}</h3><p>${t("misc.credits.musicText", { vcsl: '<a href="https://github.com/sgossner/VCSL" target="_blank" rel="noopener noreferrer">Versilian Community Sample Library</a>', vsco: '<a href="https://github.com/sgossner/VSCO-2-CE" target="_blank" rel="noopener noreferrer">VSCO 2 Community Edition</a>' })}</p></section><section class="prefs-card"><h3>${menuIcon("keyboard")}${t("misc.credits.built")}</h3><ul class="credits-tags">${["Phaser", "Socket.IO", "Express", "TypeScript", "Vite", "Supabase"].map((t) => `<li>${t}</li>`).join("")}</ul></section></div></div>`,
  );
  $("credits-back").onclick = showSettings;
}
/** Settings → Controls (see controls-screen.ts). */
export function showControls() {
  setSettingsOpen(true);
  showControlsScreen({
    open: dialog,
    box: $<HTMLDialogElement>("dialog"),
    onBack: showSettings,
    padConnected: !!firstPad(),
    touch: touch.available,
  });
}
