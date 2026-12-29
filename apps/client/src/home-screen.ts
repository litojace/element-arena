import { CHARACTERS, type CharacterId } from "@arena/shared";
import { iconLabel, menuIcon } from "./menu-icons";
import "./welcome-scene.css";
import { wordmark } from "./wordmark";
import { welcomeDeck } from "./welcome-deck/deck";
import { t } from "./i18n";

export type HomeMode = "duel" | "teams" | "ffa" | "raid";
export const HOME_MODES = [
  ["duel", "hub.mode.duel", "hub.mode.room.hint"],
  ["teams", "hub.mode.teams", "hub.mode.room.hint"],
  ["ffa", "hub.mode.ffa", "hub.mode.ffa.hint"],
  ["raid", "hub.mode.raid", "hub.mode.raid.hint"],
] as const;

export function lastHomeFighter(): CharacterId {
  try {
    const id = localStorage.getItem("arena-featured-fighter");
    if (id && Object.hasOwn(CHARACTERS, id)) return id as CharacterId;
  } catch {
    /* Optional preference. */
  }
  return "voltkit";
}
let onRemember: ((id: CharacterId) => void) | undefined;
/** Told of every fighter you pick (main.ts keeps it with your account). */
export function onHomeFighterRemembered(listener: (id: CharacterId) => void) {
  onRemember = listener;
}
export function rememberHomeFighter(id: CharacterId) {
  try {
    localStorage.setItem("arena-featured-fighter", id);
  } catch {
    /* Optional preference. */
  }
  onRemember?.(id);
}
/**
 * What #menu holds in the hub: the Play panel that slides over the Lobby,
 * Plaza. (Fighters is a hub screen, screens/roster.ts.)
 */
export function homeShell(controls: string) {
  return `<div class="home-screen"><button type="button" class="home-panel-scrim" data-home-close aria-label="${t("lobby.drawer.closePanel")}" tabindex="-1" hidden></button><section id="home-play-panel" class="home-drawer home-play-drawer" role="dialog" aria-modal="true" aria-labelledby="home-play-title" tabindex="-1" hidden><header class="home-drawer-head"><div><span class="eyebrow">${t("lobby.drawer.kicker")}</span><h2 id="home-play-title">${t("lobby.drawer.title")}</h2></div><button type="button" class="home-panel-close btn-secondary" data-home-close aria-label="${t("lobby.drawer.close")}">×</button></header><div class="home-drawer-scroll"><aside class="room-panel card">${controls}</aside></div></section></div>`;
}

export type GateStatus =
  | "loading"
  | "title"
  | "connecting"
  /** Its card is filled by screens/terms-gate.ts. */
  | "terms"
  | "signed-out"
  | "error"
  /** The account is suspended (screens/suspended-gate.ts fills the card). */
  | "suspended"
  | "unavailable"
  | "session-replaced";
/**
 * The front door: the name on the left and the account panel in the middle,
 * over the airship's deck with its crew on both sides (welcome-deck/).
 */
export function welcomeGate(
  status: GateStatus,
  invite?: string | null,
  /** The quick buttons (title-screen.ts). */
  parts: { quick?: string } = {},
) {
  const wait = (text: string) =>
    `<div class="gate-wait" role="status"><span class="gate-spinner" aria-hidden="true"></span><p>${text}</p></div>`;
  const panel =
    status === "session-replaced"
      ? `<div class="gate-wait" role="status"><h2>${t("front.replaced.title")}</h2><p>${t("front.replaced.text")}</p><p>${t("front.replaced.note")}</p><div class="gate-actions"><button type="button" class="auth-submit" id="gate-retry">${iconLabel("enter", t("front.replaced.here"))}</button><button type="button" class="auth-link" id="gate-login">${t("front.otherAccount")}</button></div></div>`
      : status === "loading"
        ? wait(t("front.checking"))
        : status === "connecting"
          ? wait(t("front.connectingPlaza"))
          : status === "error"
            ? `<div class="gate-wait" role="status"><p>${t("front.error")}</p><div class="gate-actions"><button type="button" class="auth-submit" id="gate-retry">${iconLabel("again", t("front.retry"))}</button><button type="button" class="auth-link" id="gate-login">${t("front.otherAccount")}</button></div></div>`
            : status === "unavailable"
              ? `<div class="gate-wait" role="status"><p>${t("front.unavailable")}</p></div>`
              : "";
  return `<section class="welcome-gate" aria-labelledby="gate-title">${welcomeDeck("sign-in")}<div class="gate-layout"><div class="gate-intro"><div class="gate-heading"><h1 id="gate-title">${wordmark()}</h1>${invite ? `<p class="gate-invite">${t("front.invite", { room: `<b>${invite}</b>` })}</p>` : ""}</div>${parts.quick ?? ""}</div><div class="gate-account-stage"><div class="gate-card" id="gate-auth">${panel}</div></div></div></section>`;
}

/** Start a room: the mode choice and Create button, for the hub's Play panel. */
export function startRoomSection(mode: HomeMode) {
  const icons = {
    duel: "battle",
    teams: "friends",
    ffa: "target",
    raid: "bestiary",
  } as const;
  return `<section class="play-start"><h3>${t("lobby.start.title")}</h3><div class="mode-grid" role="radiogroup" aria-label="${t("lobby.start.type")}">${HOME_MODES.map(([value, label, hint]) => `<button type="button" role="radio" class="bot-level mode-level mode-card${mode === value ? " active" : ""}" data-mode="${value}" aria-checked="${mode === value}"><span class="mode-card-icon" aria-hidden="true">${menuIcon(icons[value])}</span><span class="mode-card-text"><b>${t(label)}</b><small>${t(hint)}</small></span><span class="mode-card-check" aria-hidden="true">${menuIcon("check")}</span></button>`).join("")}</div><button type="button" class="primary btn-primary full" id="play-create">${menuIcon("battle")}<span>${t("lobby.start.create")}</span></button></section>`;
}
