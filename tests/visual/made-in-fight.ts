/**
 * What a battle makes or fetches while its fight runs (docs/match-preload.md:
 * all must be none): textures added to the game, canvas read-backs, files
 * fetched, audio decoded and sheets to draw on. For match-nothing-loads.spec.ts and any spec
 * that holds a moment of its own to the same rule.
 */
import type { Page } from "@playwright/test";
import { exposeBattleGame } from "./helpers";

export interface Made {
  textures: string[];
  reads: string[];
  fetched: string[];
  decodes: number;
  /** Sheets to draw on (framebuffers). */
  sheets: number;
  /** The first few textures made, each with where it was made. */
  from: string[];
}

/** A floating label's own canvas (Phaser names it with a UUID). */
export const label = (key: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-/.test(key);
/** Marks what was made, or fetched whole, between two Spire floors (no fight
 * on). */
export const BETWEEN = " (between floors)";
/** Not the dev server's own files, nor the tab's icon (index.html), which
 *  the browser fetches whenever it likes. */
export const ownFile = (url: string) =>
  !/\/@vite\/|\/__|\/icons\/arena-192\.png$/.test(url);

/**
 * Before the page opens: count what is made while the game's page says
 * `__live` (countTextures sets it). The battle's game is `window[game]`.
 */
export async function instrument(page: Page, game = "__perfGame") {
  await exposeBattleGame(page, game);
  await page.addInitScript((BETWEEN) => {
    const w = window as any;
    w.__made = {
      from: [] as string[],
      textures: [] as string[],
      reads: [] as string[],
      fetched: [] as string[],
      decodes: 0,
      sheets: 0,
    };
    for (const proto of [
      w.WebGLRenderingContext?.prototype,
      w.WebGL2RenderingContext?.prototype,
    ]) {
      if (!proto) continue;
      const make = proto.createFramebuffer;
      proto.createFramebuffer = function () {
        if (w.__live) w.__made.sheets++;
        return make.call(this);
      };
    }
    const read = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function (
      ...args: Parameters<typeof read>
    ) {
      // (Not the one pixel Phaser reads from every new canvas texture, a
      // floating label's own among them: CanvasTexture's constructor.)
      const [, , width, height] = args;
      if (w.__live && width * height > 4)
        w.__made.reads.push(
          `${width}x${height} ` +
            (new Error().stack ?? "").split("\n").slice(2, 5).join(" < ") +
            (w.__between ? BETWEEN : ""),
        );
      return read.apply(this, args);
    };
    for (const proto of [
      (window as any).BaseAudioContext?.prototype,
      (window as any).OfflineAudioContext?.prototype,
    ]) {
      if (!proto?.decodeAudioData) continue;
      const decode = proto.decodeAudioData;
      proto.decodeAudioData = function (...args: unknown[]) {
        if (w.__live) w.__made.decodes++;
        return decode.apply(this, args);
      };
    }
    new PerformanceObserver((list) => {
      if (!w.__live) return;
      // (Told of late: one that was here before the count isn't the fight's.)
      for (const e of list.getEntries() as PerformanceResourceTiming[])
        if (e.responseEnd >= w.__liveFrom) {
          const { from = Infinity, to = Infinity } = w.__stairs ?? {};
          const between = e.startTime >= from && e.responseEnd <= to;
          w.__made.fetched.push(e.name + (between ? BETWEEN : ""));
        }
    }).observe({ type: "resource" });
  }, BETWEEN);
}

/**
 * Gives the page the browser's cache back, as players have it, once every file
 * a spec changes on its way (`page.route`: instrument, hearSheets) is in.
 * Playwright turns the cache off while anything is routed. CI's Chromium (141)
 * then asks again for a picture it already shows each time it is written to
 * the page, which no player's does (run 52745308602: a climb's blessing
 * tiles). Call it while nothing loads: a request on its way can be left
 * hanging.
 */
export const cacheAsPlayersHave = (page: Page) =>
  page.unrouteAll({ behavior: "wait" });

/**
 * A new renderer looks at every fighter's art 0.7 s and 3 s after it is
 * made, one fighter a frame, reading a 16 px copy of each layer back
 * (rig-health.ts: a fighter drawn as nothing is found and loaded again).
 * In a match both looks are over before the fight: the renderer is made
 * for the briefing, and after "I'm ready" comes a 3 s countdown. Here the
 * fight starts the moment the loading screen lets go, so after a quick
 * load the second look fell in it: 16 and 8 read-backs of 16x16 from
 * sourceLooksBlank on CI once the loading itself was quick (10 Dec), and
 * the same when a look is asked for just before the fight. So the fight
 * starts once they are over, as it does in a match.
 */
export async function artLooksOver(page: Page) {
  await page.waitForFunction(
    () => {
      const scene = (window as any).__perfGame?.scene.getScene("arena");
      return (
        !!scene && scene.artChecks.length === 0 && scene.artQueue.length === 0
      );
    },
    null,
    { timeout: 30_000 },
  );
}

/** From here on everything made counts, until `__live` is false. */
export const countTextures = (page: Page, game = "__perfGame") =>
  page.evaluate(
    ([BETWEEN, game]) => {
      const w = window as any;
      w[game].textures.on("addtexture", (key: string) => {
        if (!w.__live) return;
        w.__made.textures.push(key + (w.__between ? BETWEEN : ""));
        // Where the first few came from, for the failure's message.
        if (w.__made.from.length < 3)
          w.__made.from.push(
            `${key} < ` +
              (new Error().stack ?? "").split("\n").slice(3, 9).join(" < "),
          );
      });
      w.__liveFrom = performance.now();
      w.__live = true;
    },
    [BETWEEN, game] as const,
  );
