/**
 * Counts what a page makes or fetches while `window.__live` is set, into
 * `window.__made`: canvas read-backs, files, audio decoded. (Textures: the
 * spec hears them from its game.) None of it belongs in a fight
 * (match-nothing-loads.spec.ts).
 */
import type { Page } from "@playwright/test";

export async function countMade(page: Page) {
  await page.addInitScript(() => {
    const w = window as any;
    w.__made = {
      textures: [] as string[],
      reads: [] as string[],
      fetched: [] as string[],
      decodes: 0,
    };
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
            (new Error().stack ?? "").split("\n").slice(2, 5).join(" < "),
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
      for (const e of list.getEntries()) w.__made.fetched.push(e.name);
    }).observe({ type: "resource" });
  });
}
