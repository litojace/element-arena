/**
 * The iPhone beta, offered in the browser (owner, 3 Dec 2026: promote the
 * TestFlight link). Element Arena for iPhone is in beta on TestFlight, with 100
 * places; people already playing in Safari on an iPhone or iPad are the
 * ones who want it most. So, once on this device, in the Lobby or the
 * Plaza and never over a match or another dialog, the game offers it:
 * Join opens the website's short link (elementarenausa.com/iphone, which
 * counts the visit and opens the TestFlight invitation), Not now closes it.
 * Either way it never asks again on this device.
 *
 * Not in the app itself (it is the app), not on other devices, and not
 * before level 2, so a new player's first match comes first. Not in an
 * automated browser either (navigator.webdriver, as the website's
 * visit.js): the visual suite's iPhone and iPad specs measure other
 * screens, and tests/visual/iphone-beta.spec.ts turns it back on. When the beta
 * fills or ends, set IPHONE_BETA.open to false: the offer stops. Words
 * say "Element Arena for iPhone", never "the Element Arena iPhone app",
 * and no Apple logo (Apple's marketing guidelines).
 */
import { iconLabel } from "./menu-icons";

export const IPHONE_BETA = {
  /** Offer it at all (false once the beta is full or over). */
  open: true,
  /** The website's short link to the TestFlight invitation. */
  url: "https://elementarenausa.com/iphone/",
  places: 100,
  /** This device answered it (localStorage). */
  key: "ea-iphone-beta",
  /** From this player level, so a first match comes first. */
  fromLevel: 2,
} as const;

export const IPHONE_BETA_MARKUP = `<div class="eyebrow">iPhone beta</div><h2 data-dialog-size="s">Play it as an app</h2><p>Element Arena for iPhone is in beta on TestFlight, Apple's app for testing new apps, with ${IPHONE_BETA.places} places. Same account, same progress: install TestFlight from the App Store, then join.</p><div class="dialog-actions is-even"><button type="button" class="primary" id="iphone-beta-join">${iconLabel("install", "Join the beta")}</button><button type="button" class="secondary" id="iphone-beta-later">${iconLabel("cancel", "Not now")}</button></div>`;

/** Whether to offer it now (before asking where it can be said). */
export function iphoneBetaDue(o: {
  ios: boolean;
  native: boolean;
  answered: boolean;
  level: number | undefined;
  automated?: boolean;
  open?: boolean;
}) {
  return (
    (o.open ?? IPHONE_BETA.open) &&
    !o.automated &&
    o.ios &&
    !o.native &&
    !o.answered &&
    (o.level ?? 0) >= IPHONE_BETA.fromLevel
  );
}

/** Offers it once, when due and where it can be said. */
export class IphoneBeta {
  private shown = false;
  constructor(
    private readonly o: {
      ios: () => boolean;
      native: () => boolean;
      level: () => number | undefined;
      /** A test browser (navigator.webdriver). */
      automated: () => boolean;
      /** In the Lobby or the Plaza, with no dialog open. */
      canShow: () => boolean;
      show: (markup: string, answer: () => void) => void;
    },
  ) {}
  private answered() {
    try {
      return localStorage.getItem(IPHONE_BETA.key) === "1";
    } catch {
      // No storage: once a launch.
      return false;
    }
  }
  private answer() {
    try {
      localStorage.setItem(IPHONE_BETA.key, "1");
    } catch {
      /* No storage: this launch only. */
    }
  }
  /** Call when the hub shows or a dialog closes. */
  sync() {
    if (this.shown) return;
    if (
      !iphoneBetaDue({
        ios: this.o.ios(),
        native: this.o.native(),
        answered: this.answered(),
        level: this.o.level(),
        automated: this.o.automated(),
      }) ||
      !this.o.canShow()
    )
      return;
    this.shown = true;
    this.o.show(IPHONE_BETA_MARKUP, () => this.answer());
  }
}
