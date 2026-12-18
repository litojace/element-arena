import { test, type Page } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "./helpers";

/**
 * TEMPORARY (Refs #1447, removed before merge): court-paint-pixels' compare
 * run many times on CI's renderer, printing for every picture that differs
 * from its painter how it differs, and against which way of painting it
 * matches (picture canvas and helper canvases on the GPU or in memory).
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

async function probe(page: Page, baseline: boolean) {
  return page.evaluate(
    async ({ root, baseline }) => {
      const src = `/@fs${root}/apps/client/src`;
      const jobs = await import(`${src}/court-paint/jobs.ts`);
      const courts = await import(`${src}/arena-courts.ts`);
      const { ARENAS } = await import(
        `/@fs${root}/packages/shared/src/index.ts`
      );
      const scene = (window as any).__pixelGame.scene.getScene("arena");
      const report: Record<string, unknown> = {};
      // Helper canvases (texture(), layer(), shadowLayer()) in memory on demand.
      const proto = HTMLCanvasElement.prototype as any;
      const original = proto.getContext;
      let helpersInMemory = false;
      proto.getContext = function (type: string, options?: unknown) {
        if (type === "2d" && helpersInMemory && !options)
          options = { willReadFrequently: true };
        return original.call(this, type, options);
      };
      try {
        for (const key of scene.textures.getTextureKeys() as string[]) {
          const density = scene.floorScale.get(key) ?? 1;
          let job: unknown;
          let m: RegExpMatchArray | null;
          if ((m = key.match(/^arena-floor-(.+)$/))) {
            const court = jobs.courtOfFloor(m[1]);
            job = {
              kind: "floor",
              id: m[1],
              layout: court ? ARENAS[court] : undefined,
              bake: density,
            };
          } else if ((m = key.match(/^court-(stands|apron)-(.+)$/)))
            job = { kind: m[1], court: m[2], bake: density };
          else if ((m = key.match(/^court-(beyond|surround)-(.+)$/)))
            job = { kind: m[1], court: m[2] };
          else if ((m = key.match(/^court-block-(.+)-(\d+)$/))) {
            const court = m[1];
            const index = Number(m[2]);
            const piece = courts.courtBlocks(ARENAS[court])[index];
            job = {
              kind: "block",
              court,
              layoutKey: court,
              index,
              foot: piece.o,
              shifting: piece.shifting,
              bake: density,
            };
          } else continue;
          const { width, height } = jobs.paintJobSize(job);
          const read = (image: CanvasImageSource, memory = false) => {
            const c = document.createElement("canvas");
            c.width = width;
            c.height = height;
            const x = original.call(c, "2d", { willReadFrequently: memory });
            x.drawImage(image, 0, 0);
            return x.getImageData(0, 0, width, height)
              .data as Uint8ClampedArray;
          };
          const painted = (main: boolean, helpers: boolean) => {
            const fresh = document.createElement("canvas");
            fresh.width = width;
            fresh.height = height;
            const ctx = original.call(fresh, "2d", {
              willReadFrequently: main,
            });
            helpersInMemory = helpers;
            try {
              jobs.paintJob(ctx, job);
            } finally {
              helpersInMemory = false;
            }
            return read(fresh);
          };
          const count = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
            let n = 0;
            for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
            return n;
          };
          const how = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
            const GX = 8,
              GY = 6;
            const grid = Array.from({ length: GY }, () => Array(GX).fill(0));
            const channel = [0, 0, 0, 0];
            const deltas: Record<number, number> = {};
            let pixels = 0,
              max = 0,
              soft = 0,
              x0 = width,
              y0 = height,
              x1 = -1,
              y1 = -1;
            for (let p = 0; p < width * height; p++) {
              let d = 0;
              for (let k = 0; k < 4; k++) {
                const dk = Math.abs(a[p * 4 + k] - b[p * 4 + k]);
                if (dk) channel[k]++;
                d = Math.max(d, dk);
              }
              if (!d) continue;
              pixels++;
              max = Math.max(max, d);
              deltas[d] = (deltas[d] ?? 0) + 1;
              if (a[p * 4 + 3] < 255 || b[p * 4 + 3] < 255) soft++;
              const x = p % width,
                y = (p / width) | 0;
              x0 = Math.min(x0, x);
              x1 = Math.max(x1, x);
              y0 = Math.min(y0, y);
              y1 = Math.max(y1, y);
              grid[Math.floor((y * GY) / height)][
                Math.floor((x * GX) / width)
              ]++;
            }
            return {
              pixels,
              max,
              channel,
              deltas,
              notOpaque: soft,
              box: [x0, y0, x1, y1],
              grid: grid.map((row) => row.join(" ")),
            };
          };
          const image = scene.textures.get(key).getSourceImage();
          const shown = read(image);
          const gpu = painted(false, false);
          const first = count(shown, gpu);
          const wanted =
            baseline && key === "court-surround-tide-pools" ? true : !!first;
          if (!wanted) continue;
          const mem = painted(true, false);
          const gpuHelpersMem = painted(false, true);
          const allMem = painted(true, true);
          const variants = { gpu, mem, gpuHelpersMem, allMem };
          const entry: Record<string, unknown> = {
            size: [width, height],
            shownVs: Object.fromEntries(
              Object.entries(variants).map(([k, v]) => [k, count(shown, v)]),
            ),
            shownReadAgain: count(shown, read(image)),
            shownReadInMemory: count(shown, read(image, true)),
            gpuTwice: count(gpu, painted(false, false)),
            gpuVsMem: count(gpu, mem),
            gpuVsGpuHelpersMem: count(gpu, gpuHelpersMem),
            gpuVsAllMem: count(gpu, allMem),
            memVsAllMem: count(mem, allMem),
          };
          if (first) {
            entry.shownVsGpuHow = how(shown, gpu);
            entry.shownVsMemHow = how(shown, mem);
            entry.shownVsAllMemHow = how(shown, allMem);
          }
          report[key] = entry;
        }
      } finally {
        proto.getContext = original;
      }
      return report;
    },
    { root: ROOT, baseline },
  );
}

const groundShows = (page: Page, prefix: string) =>
  test.expect
    .poll(
      () =>
        page.evaluate((prefix) => {
          (window as any).__push();
          const s = (window as any).__pixelGame.scene.getScene("arena");
          return s.floorArena.startsWith(prefix) && s.floorPending.size === 0;
        }, prefix),
      { timeout: 60_000 },
    )
    .toBe(true);

for (let run = 1; run <= 12; run++)
  test(`probe ${run}: how a court picture differs from its painter`, async ({
    page,
  }) => {
    test.setTimeout(480_000);
    const slow = run % 3 === 0 ? 6 : 1;
    await page.setViewportSize({ width: 844, height: 390 });
    await exposeBattleGame(page, "__pixelGame");
    await openHub(page);
    await page.evaluate(() =>
      (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await pushUntilBattle(page);
    const cdp = await page.context().newCDPSession(page);
    for (const arena of ["tide-pools", "classic", "frostbite-lake"]) {
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
      await page.evaluate((arena) => {
        (window as any).__snap.arena = arena;
        (window as any).__push();
      }, arena);
      await groundShows(page, `court-${arena}`);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      const report = await probe(page, arena === "tide-pools");
      console.log(
        `PROBE run=${run} slow=${slow} court=${arena} ${JSON.stringify(report)}`,
      );
    }
  });
