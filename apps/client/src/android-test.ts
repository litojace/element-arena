/**
 * The Android test, offered in the browser (owner, 6 Dec 2026: find Android
 * testers). TussleTails for Android goes to Google Play, and a new developer
 * account must run a closed test, with at least 12 testers opted in for 14
 * days in a row, before it may ask for production (Play Console Help,
 * answer 14151465). People already playing in a browser on an Android phone
 * are the testers we want. So, once on this device, in the Lobby or the
 * Plaza and never over a match or another dialog, the game offers it: Join
 * opens the website's short link (tussletails.com/android, which counts the
 * visit and holds the tester list's link, a Google Group), Not now closes
 * it. Either way it never asks again on this device.
 *
 * The Google Group's link lives in one place, apps/site/android/index.html:
 * the game only ever sends players to the website's page. Until that page
 * has a real link, ANDROID_TEST.open stays false and nobody is asked
 * (tests/unit/android-test.test.ts keeps the two in step, with the
 * website's Mobile section).
 *
 * Not in the app itself (it is the app), not on an iPhone, iPad or
 * computer, and not before level 2, so a new player's first match comes
 * first. Not in an automated browser either (navigator.webdriver, as the
 * iPhone beta): tests/visual/android-test.spec.ts turns it back on. Words
 * say "TussleTails for Android" and "Google Play", never a Google or
 * Android logo (Google's brand rules). We never collect testers' emails:
 * they join the Google Group themselves.
 */
import { iconLabel } from "./menu-icons";
import { t } from "./i18n";

export const ANDROID_TEST = {
  /**
   * Offer it at all: true only once the website's /android/ page has the
   * tester list's real link (and false again when the test is over).
   */
  open: false,
  /** The website's short link, which holds the Google Group's link. */
  url: "https://tussletails.com/android/",
  /** This device answered it (localStorage). */
  key: "ea-android-test",
  /** From this player level, so a first match comes first. */
  fromLevel: 2,
} as const;

export const ANDROID_TEST_MARKUP = () =>
  `<div class="eyebrow">${t("misc.android.kicker")}</div><h2 data-dialog-size="s">${t("misc.android.title")}</h2><p>${t("misc.android.text")}</p><div class="dialog-actions is-even"><button type="button" class="primary" id="android-test-join">${iconLabel("install", t("misc.android.join"))}</button><button type="button" class="secondary" id="android-test-later">${iconLabel("cancel", t("misc.beta.notNow"))}</button></div>`;

/** Whether to offer it now (before asking where it can be said). */
export function androidTestDue(o: {
  android: boolean;
  native: boolean;
  answered: boolean;
  level: number | undefined;
  automated?: boolean;
  open?: boolean;
}) {
  return (
    (o.open ?? ANDROID_TEST.open) &&
    !o.automated &&
    o.android &&
    !o.native &&
    !o.answered &&
    (o.level ?? 0) >= ANDROID_TEST.fromLevel
  );
}

/**
 * The visual harness opens it while the real switch is off
 * (window.__androidTestOpen, dev builds only).
 */
const openInHarness = () =>
  import.meta.env.DEV &&
  (globalThis as { __androidTestOpen?: boolean }).__androidTestOpen === true;

/** Offers it once, when due and where it can be said. */
export class AndroidTest {
  private shown = false;
  constructor(
    private readonly o: {
      android: () => boolean;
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
      return localStorage.getItem(ANDROID_TEST.key) === "1";
    } catch {
      // No storage: once a launch.
      return false;
    }
  }
  private answer() {
    try {
      localStorage.setItem(ANDROID_TEST.key, "1");
    } catch {
      /* No storage: this launch only. */
    }
  }
  /** Call when the hub shows or a dialog closes. */
  sync() {
    if (this.shown) return;
    if (
      !androidTestDue({
        android: this.o.android(),
        native: this.o.native(),
        answered: this.answered(),
        level: this.o.level(),
        automated: this.o.automated(),
        open: ANDROID_TEST.open || openInHarness(),
      }) ||
      !this.o.canShow()
    )
      return;
    this.shown = true;
    this.o.show(ANDROID_TEST_MARKUP(), () => this.answer());
  }
}
