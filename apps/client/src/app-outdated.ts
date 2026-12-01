/**
 * "A newer version is out", in the iPhone app.
 *
 * The app carries its own copy of the client, built on the day it was
 * installed, while the server moves on with every deploy. On 1 Dec 2026 a
 * 29 Nov app met Terradon's reworked kit and froze on the first cast (the
 * snapshot now leaves out what a build doesn't know: unpackSnapshot). A
 * browser picks up the new client by itself (pwa.ts); the app can't, so it
 * says so. On connecting, the server sends every ability id it knows
 * ("game-content"); when one is missing here, the app asks once per launch,
 * in the Lobby or the Plaza, never over a match or another dialog.
 */
export const APP_OUTDATED_MARKUP =
  '<h2 data-dialog-size="s">A newer version is out</h2><p>The game has new skills this version of the app doesn’t know yet. You can keep playing, but you won’t see them in battle. Update Element Arena to get them.</p>';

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

export class AppOutdated {
  private missing = false;
  private shown = false;
  constructor(
    private readonly o: {
      /** The iPhone (or Android) app: a browser updates by itself. */
      native: () => boolean;
      known: ReadonlySet<string>;
      /** In the Lobby or the Plaza, with no dialog open. */
      canShow: () => boolean;
      show: (markup: string) => void;
    },
  ) {}
  /** The server's "game-content". */
  heard(data: unknown) {
    if (!this.o.native()) return;
    this.missing = unknownAbilityIds(data, this.o.known).length > 0;
    this.sync();
  }
  /** Call when the hub shows or a dialog closes: asks if it is due. */
  sync() {
    if (this.shown || !this.missing || !this.o.canShow()) return;
    this.shown = true;
    this.o.show(APP_OUTDATED_MARKUP);
  }
}
