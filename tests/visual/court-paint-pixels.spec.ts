import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The worker paints what the page painted (court-paint/, docs/match-preload.md
 * "The court is painted off the frame"). Every ground picture a match shows
 * (each court's floor, stands, apron, beyond, surround and blocks, each raid's
 * floor and world, the Spire's floors and summits) is painted twice: on the
 * page's <canvas>, as before the worker, and in the court-paint worker. They
 * must match within TOLERANCE.
 *
 * An OffscreenCanvas never antialiases a clip, and the painters clip
 * hundreds of times: unsoftened, slab, snow-cap and shadow edges came out
 * stair-stepped (Frostbite Lake's pines: 13% of their pixels off). The
 * worker softens its clips (soft-clip.ts); what is left is an edge pixel
 * where several draws meet a clip's edge, a step or two of 255 and rarely
 * more.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

/**
 * Per picture, the share of pixels off by more than 8 (of 255) in any
 * channel. A block is small and nearly all edge (Frostbite Lake's pines:
 * 0.84% on 17 Dec, 4.7% with hard clips); everything else stays under
 * 0.006%.
 */
const TOLERANCE = { block: 0.01, other: 0.0005 };

test("every ground picture the worker paints matches the page's", async ({
  page,
}, info) => {
  test.setTimeout(300_000);
  await page.route("**/court-paint-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/court-paint-page");
  await page.evaluate("window.__name = (f) => f");
  const results: { key: string; overEight: number; max: number }[] =
    await page.evaluate(async (root) => {
      const src = `/@fs${root}/apps/client/src`;
      const jobs = await import(`${src}/court-paint/jobs.ts`);
      const courts = await import(`${src}/arena-courts.ts`);
      const spire = await import(`${src}/spire-court-rig.ts`);
      const worlds = await import(`${src}/world-art/index.ts`);
      const { ARENAS } = await import(
        `/@fs${root}/packages/shared/src/index.ts`
      );
      const list: unknown[] = [];
      for (const court of courts.COURT_ARENAS as string[]) {
        const layout = ARENAS[court];
        list.push({ kind: "floor", id: `court-${court}`, layout, bake: 1 });
        list.push({ kind: "stands", court, bake: 1 });
        list.push({ kind: "apron", court, bake: 1 });
        list.push({ kind: "beyond", court });
        list.push({ kind: "surround", court });
        courts
          .courtBlocks(layout)
          .forEach((b: { o: unknown; shifting: boolean }, index: number) =>
            list.push({
              kind: "block",
              court,
              layoutKey: court,
              index,
              foot: b.o,
              shifting: b.shifting,
              bake: 1,
            }),
          );
      }
      for (const world of Object.keys(worlds.RAID_WORLDS)) {
        list.push({ kind: "floor", id: world, bake: 1 });
        list.push({ kind: "raid-world", world });
      }
      for (let zone = 1; zone <= 7; zone++) {
        list.push({ kind: "floor", id: `spire-z${zone}`, bake: 1 });
        list.push({
          kind: "floor",
          id: spire.spireSummitFloorId(zone),
          bake: 1,
        });
      }
      // A phone's density, once.
      list.push({ kind: "floor", id: "court-frostbite-lake", bake: 2 });

      const worker = new Worker(`${src}/court-paint/paint.worker.ts`, {
        type: "module",
      });
      let serial = 0;
      const inWorker = (job: unknown) =>
        new Promise<ImageBitmap>((done, fail) => {
          const id = ++serial;
          const answer = (e: MessageEvent) => {
            if (e.data.id !== id) return;
            worker.removeEventListener("message", answer);
            if (e.data.error) fail(new Error(e.data.error));
            else done(e.data.bitmap);
          };
          worker.addEventListener("message", answer);
          worker.postMessage({ id, job });
        });
      const pixels = (image: CanvasImageSource, w: number, h: number) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const x = c.getContext("2d")!;
        x.drawImage(image, 0, 0);
        return x.getImageData(0, 0, w, h).data;
      };
      const out = [];
      for (const job of list) {
        const { width, height } = jobs.paintJobSize(job);
        const onPage = document.createElement("canvas");
        onPage.width = width;
        onPage.height = height;
        jobs.paintJob(onPage.getContext("2d"), job);
        const a = pixels(onPage, width, height);
        const b = pixels(await inWorker(job), width, height);
        let overEight = 0,
          max = 0;
        for (let i = 0; i < a.length; i += 4) {
          let d = 0;
          for (let k = 0; k < 4; k++)
            d = Math.max(d, Math.abs(a[i + k] - b[i + k]));
          if (d > 8) overEight++;
          if (d > max) max = d;
        }
        const bake = (job as { bake?: number }).bake ?? 1;
        out.push({
          key: `${jobs.paintJobKey(job)}${bake !== 1 ? ` @${bake}x` : ""}`,
          overEight: overEight / (width * height),
          max,
        });
      }
      worker.terminate();
      return out;
    }, ROOT);
  const report = results
    .map(
      (r) =>
        `${r.key}: ${(r.overEight * 100).toFixed(3)}% over 8, max ${r.max}`,
    )
    .join("\n");
  await info.attach("court-paint-pixels.txt", { body: report });
  console.log(report);
  expect(results.length).toBeGreaterThan(80);
  for (const r of results)
    expect(r.overEight, `${r.key} (max ${r.max})`).toBeLessThanOrEqual(
      r.key.startsWith("court-block-") ? TOLERANCE.block : TOLERANCE.other,
    );
});
