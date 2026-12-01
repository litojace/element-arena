/**
 * "A new version is out", in the iPhone app.
 *
 * The app carries its own copy of the client, built on the day it was
 * installed, while the server moves on with every deploy. On 1 Dec 2026 a
 * 29 Nov app met Terradon's reworked kit and froze on the first cast (the
 * snapshot now leaves out what a build doesn't know: unpackSnapshot). A
 * browser picks up the new client by itself (pwa.ts); the app can't.
 *
 * On connecting, the server sends every ability id it knows ("game-content")
 * and the app's version on the App Store ("app-store", from Apple's lookup:
 * apps/server/src/app-store.ts). Once per launch, in the Lobby or the Plaza,
 * never over a match or another dialog, the app says:
 * - when the App Store has a newer version than this one: "A new version is
 *   out", with an Update button that opens the game's App Store page
 *   (owner, 1 Dec 2026: tell the player and take them there);
 * - when the server has skills this app lacks but the App Store has nothing
 *   newer yet (the update is still in review, or a TestFlight build is
 *   behind): "An update is on its way", with no button, rather than send
 *   them to an App Store with nothing to install.
 */
import { iconLabel } from "./menu-icons";

/** The App Store has this newer version: offer it. */
export const appUpdateMarkup = (version: string) =>
  `<div class="eyebrow">App Store</div><h2 data-dialog-size="s">A new version is out</h2><p>Element Arena ${escapeVersion(version)} is on the App Store, with the game’s newest fighters, skills and fixes. Your coins and progress stay.</p><div class="dialog-actions is-even"><button type="button" class="primary" id="app-update-store">${iconLabel("install", "Update")}</button><button type="button" class="secondary" id="app-update-later">${iconLabel("cancel", "Later")}</button></div>`;

/** The server is ahead, but there is nothing newer to install yet. */
export const APP_COMING_MARKUP =
  '<h2 data-dialog-size="s">An update is on its way</h2><p>The game has new skills this version of the app doesn’t know yet. You can keep playing, but you won’t see them in battle. A new version of the app is coming soon.</p>';

const escapeVersion = (v: string) => v.replace(/[^\d.]/g, "");

/** The ids the server sent that this build doesn't know (none if malformed). */
export function unknownAbilityIds(
  sent: unknown,
  known: ReadonlySet<string>,
): string[] {
  const ids = (sent as { abilities?: unknown } | null)?.abilities;
  if (!Array.isArray(ids)) return [];
  return ids.filter(
    (id): id is string =>
      typeof id === "string" && id.length <= 64 && !known.has(id),
  );
}

/**
 * Compares two dotted versions ("1.10" > "1.9"; "1.2" = "1.2.0"):
 * negative, zero or positive, like a sort.
 */
export function compareVersions(a: string, b: string) {
  const pa = a.split(".").map((n) => Number.parseInt(n, 10) || 0),
    pb = b.split(".").map((n) => Number.parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
}

/** The server's "app-store": a version and the page to get it, or null. */
export function storeOffer(
  sent: unknown,
): { version: string; url: string } | null {
  const { version, url } = (sent ?? {}) as { version?: unknown; url?: unknown };
  if (typeof version !== "string" || !/^\d{1,4}(\.\d{1,4}){0,3}$/.test(version))
    return null;
  if (typeof url !== "string" || !/^https:\/\/apps\.apple\.com\//.test(url))
    return null;
  return { version, url };
}

export type AppNotice =
  | { kind: "store"; markup: string; url: string }
  | { kind: "coming"; markup: string };

export class AppOutdated {
  private missing = false;
  /** The server's answer about the App Store (undefined: not heard yet). */
  private store: { version: string; url: string } | null | undefined;
  /** This app's version (CFBundleShortVersionString), once read. */
  private installed: string | undefined;
  private shown = new Set<AppNotice["kind"]>();
  constructor(
    private readonly o: {
      /** The iPhone (or Android) app: a browser updates by itself. */
      native: () => boolean;
      /** The App Store only sells the iPhone app. */
      ios: () => boolean;
      /** This app's version, from the native shell. */
      installedVersion: () => Promise<string | undefined>;
      known: ReadonlySet<string>;
      /** In the Lobby or the Plaza, with no dialog open. */
      canShow: () => boolean;
      show: (notice: AppNotice) => void;
    },
  ) {
    if (o.native())
      void o
        .installedVersion()
        .then((v) => {
          this.installed = v;
          this.sync();
        })
        .catch(() => {
          /* An app too old to say: no store offer. */
        });
  }
  /** The server's "game-content". */
  heard(data: unknown) {
    if (!this.o.native()) return;
    this.missing = unknownAbilityIds(data, this.o.known).length > 0;
    this.sync();
  }
  /** The server's "app-store". */
  heardStore(data: unknown) {
    if (!this.o.native()) return;
    this.store = storeOffer(data);
    this.sync();
  }
  /** What to say now, if anything (before asking where it can be said). */
  notice(): AppNotice | undefined {
    if (!this.o.native()) return;
    const store = this.store;
    if (
      this.o.ios() &&
      store &&
      this.installed &&
      compareVersions(store.version, this.installed) > 0
    )
      return {
        kind: "store",
        markup: appUpdateMarkup(store.version),
        url: store.url,
      };
    // Wait for the store's answer, so "on its way" never comes first and a
    // store offer straight after.
    if (this.missing && store !== undefined)
      return { kind: "coming", markup: APP_COMING_MARKUP };
  }
  /** Call when the hub shows or a dialog closes: says it if it is due. */
  sync() {
    const n = this.notice();
    if (!n || this.shown.has(n.kind) || !this.o.canShow()) return;
    // A store offer after "on its way" this launch is news; the reverse isn't.
    if (n.kind === "coming" && this.shown.has("store")) return;
    this.shown.add(n.kind);
    this.o.show(n);
  }
}
