/**
 * TussleTails for iPhone and iPad, offered in the browser. The app is on the
 * App Store since 21 Dec 2026; people already playing in Safari on an iPhone
 * or iPad are the ones who want it most. So, once on this device, in the
 * Lobby or the Plaza and never over a match or another dialog, the game
 * offers it: Get the app opens the website's short link
 * (tussletails.com/iphone, which counts the visit and moves on to the App
 * Store), Not now closes it. Either way it never asks again on this device.
 *
 * It took the place of the TestFlight beta's offer (3 to 21 Dec 2026). A
 * device that answered that one is asked once more: this offer has its own
 * key.
 *
 * Not in the app itself (it is the app), not on other devices, and not
 * before level 2, so a new player's first match comes first. Not in an
 * automated browser either (navigator.webdriver, as the website's
 * visit.js): the visual suite's iPhone and iPad specs measure other
 * screens, and tests/visual/iphone-app-offer.spec.ts turns it back on.
 *
 * Words follow Apple's marketing guidelines: "TussleTails for iPhone",
 * never "the TussleTails iPhone app", no Apple logo, and Apple's names
 * (iPhone, App Store) only in the text, since Poster sets kickers, titles
 * and buttons in capitals, which Apple's names never take.
 */
import { iconLabel } from "./menu-icons";
import { t } from "./i18n";

export const IPHONE_APP_OFFER = {
  /** The website's short link to the App Store listing. */
  url: "https://tussletails.com/iphone/",
  /** This device answered it (localStorage). */
  key: "ea-iphone-app",
  /** From this player level, so a first match comes first. */
  fromLevel: 2,
} as const;

export const IPHONE_APP_OFFER_MARKUP = `<div class="eyebrow">${t("misc.iphoneApp.kicker")}</div><h2 data-dialog-size="s">${t("misc.iphoneApp.title")}</h2><p>${t("misc.iphoneApp.text")}</p><div class="dialog-actions is-even"><button type="button" class="primary" id="iphone-app-get">${iconLabel("install", t("misc.iphoneApp.get"))}</button><button type="button" class="secondary" id="iphone-app-later">${iconLabel("cancel", t("misc.iphoneApp.notNow"))}</button></div>`;

/** Whether to offer it now (before asking where it can be said). */
export function iphoneAppOfferDue(o: {
  ios: boolean;
  native: boolean;
  answered: boolean;
  level: number | undefined;
  automated?: boolean;
}) {
  return (
    !o.automated &&
    o.ios &&
    !o.native &&
    !o.answered &&
    (o.level ?? 0) >= IPHONE_APP_OFFER.fromLevel
  );
}

/** Offers it once, when due and where it can be said. */
export class IphoneAppOffer {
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
      return localStorage.getItem(IPHONE_APP_OFFER.key) === "1";
    } catch {
      // No storage: once a launch.
      return false;
    }
  }
  private answer() {
    try {
      localStorage.setItem(IPHONE_APP_OFFER.key, "1");
    } catch {
      /* No storage: this launch only. */
    }
  }
  /** Call when the hub shows or a dialog closes. */
  sync() {
    if (this.shown) return;
    if (
      !iphoneAppOfferDue({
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
    this.o.show(IPHONE_APP_OFFER_MARKUP, () => this.answer());
  }
}
