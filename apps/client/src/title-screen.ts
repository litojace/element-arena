/**
 * The title screen (owner, 22 Nov): opening the game shows who you are
 * playing as, with Start, Switch account and quick buttons (Settings, Help,
 * Support, Repair), as big games do. It is part of the front door
 * (home-screen.ts, welcomeGate) and replaces 20 Nov's "straight to the Lobby"
 * once per launch:
 *
 * - once per launch: a reload in the same tab, or the app coming back from
 *   the background, goes straight back in (sessionStorage lives as long as
 *   the tab or app does; killing the app clears it);
 * - never in the way of where the player was going: a room to rejoin, an
 *   invite link or a friend's notification skip it;
 * - a player who just signed in at the front door has passed it already.
 *
 * Start waits for the game connection ("Connecting…"); everything else on
 * the screen works without one.
 */
import { buildId } from "./build-id";
import { betaTag } from "./open-beta";
import { menuIcon } from "./menu-icons";
import { wordmark } from "./wordmark";
import { welcomeTools } from "./welcome-tools";
import { t, type MessageKey } from "./i18n";

const PASSED_KEY = "ea-title-passed";

/** Not yet shown on this launch. */
export function titleDue(): boolean {
  try {
    return sessionStorage.getItem(PASSED_KEY) !== "1";
  } catch {
    return false;
  }
}
/** Passed for this launch (Start, a sign-in at the front door, a skip). */
export function passTitle() {
  try {
    sessionStorage.setItem(PASSED_KEY, "1");
  } catch {
    /* No storage: shown at most until the next screen. */
  }
}

const METHOD: Record<string, string> = {
  apple: "Apple",
  google: "Google",
};

const esc = (text: string) =>
  text.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );

export interface TitleAccount {
  name: string;
  level: number | null;
  /** "apple", "google", "email" or "guest". */
  method: string;
  /** The avatar in its frame (AccountUI.identityPicture). */
  picture: string;
  /** The game connection is up: Start can go in. */
  ready: boolean;
}

export type QuickAction =
  "settings" | "language" | "help" | "support" | "repair";
const QUICK: [QuickAction, Parameters<typeof menuIcon>[0], MessageKey][] = [
  ["settings", "settings", "settings.title"],
  // Before signing in too, in one tap (owner, 4 Dec 2026).
  ["language", "language", "front.quick.language"],
  ["help", "help", "settings.tab.help"],
  ["support", "chat", "front.quick.support"],
  ["repair", "again", "front.quick.repair"],
];
/**
 * The title screen (owner's pick, 22 Nov: layout B, "tap anywhere"): the
 * painting fills the screen with the name in the middle; a tap anywhere
 * starts. Who you play as sits top left and opens Switch account; the quick
 * buttons sit top right; the version and the server's state sit in the
 * bottom corners. The tap target is one screen-sized button under the other
 * controls, so tapping those never starts the game.
 */
export function titleScreen(a: TitleAccount, build = "") {
  const how =
    a.method === "guest"
      ? t("front.how.guest")
      : (METHOD[a.method] ?? t("front.how.email"));
  const who =
    a.level === null
      ? t("front.whoNew", { name: a.name, how })
      : t("front.who", { name: a.name, level: a.level, how });
  const quick = quickButtons();
  return `<section class="welcome-gate is-title" data-title-card aria-labelledby="title-heading"><div class="gate-backdrop" aria-hidden="true"></div><div class="title-illustration" aria-hidden="true"></div><button type="button" class="title-tap" id="title-start" ${a.ready ? "" : "disabled"} aria-describedby="title-status"><span class="title-prompt">${a.ready ? `<span class="for-touch">${t("front.tap")}</span><span class="for-mouse">${t("front.click")}</span>` : `<span class="gate-spinner" aria-hidden="true"></span>${t("front.connecting")}`}</span>${a.ready ? `<small class="title-hint"><span class="for-touch">${t("front.tapHint")}</span><span class="for-mouse">${t("front.clickHint")}</span></small>` : ""}</button><div class="title-brand"><span class="gate-kicker">${t("front.kicker")}</span><h1 id="title-heading">${wordmark()}${betaTag()}</h1></div><button type="button" class="title-who" id="title-switch" aria-label="${esc(who)}"><span class="title-avatar" aria-hidden="true">${a.picture}</span><span class="title-id"><b class="title-name">${esc(a.name)}</b><small>${a.level !== null ? `<span class="title-level">${t("welcome.nav.level", { level: a.level })}</span> · ` : ""}${menuIcon("swap")}${t("front.switch")}</small></span></button>${welcomeTools("title-quick", quick)}${build ? `<p class="title-build">${t("front.version", { build: esc(build) })}</p>` : ""}<p class="title-status" id="title-status" role="status"><i class="title-dot${a.ready ? " is-on" : ""}" aria-hidden="true"></i>${a.ready ? t("front.online") : t("front.reaching")}</p></section>`;
}

/**
 * Quick buttons on every front-door screen: what a player needs before
 * they can (or want to) go in. Repair is the classic "fix client" button:
 * when an update half-arrived or a picture is stuck, it clears the game's
 * downloaded files and reloads, without touching the account.
 */
export function quickBar(build?: string) {
  return `${welcomeTools("gate-quick", quickButtons())}${build ? `<p class="gate-build">${t("front.version", { build: esc(build) })}</p>` : ""}`;
}
/**
 * The actions share their markup across the title and sign-in screens.
 * Poster groups them under MENU; the underlying look retains its round icons.
 */
function quickButtons() {
  return QUICK.map(
    ([action, icon, label]) =>
      `<button type="button" class="title-quick-btn" data-gate-quick="${action}"><span class="title-quick-icon">${menuIcon(icon)}</span><span>${t(label)}</span></button>`,
  ).join("");
}

/** The game's version for the front door ("dev" while developing). */
export const BUILD_ID = buildId() ?? "";

/**
 * Repair: unregister the service worker and empty its caches, then reload.
 * Nothing about the account or the player's settings is removed; the
 * download caches and this device's copy of the profile are rebuilt.
 */
export async function repairGame(o: {
  reload?: () => void;
  forget?: string[];
}) {
  try {
    const registrations =
      (await navigator.serviceWorker?.getRegistrations?.()) ?? [];
    await Promise.all(registrations.map((r) => r.unregister()));
  } catch {
    /* No service worker here (the app, a private window). */
  }
  try {
    const names = (await globalThis.caches?.keys()) ?? [];
    await Promise.all(names.map((n) => caches.delete(n)));
  } catch {
    /* No Cache Storage. */
  }
  for (const key of o.forget ?? [])
    try {
      localStorage.removeItem(key);
    } catch {
      /* No storage. */
    }
  (o.reload ?? (() => location.reload()))();
}
