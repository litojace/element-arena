import { test, type CDPSession, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createRoom,
  exposeBattleGame,
  openLobby,
  openPlayPanel,
  pushUntilBattle,
} from "../../../tests/visual/helpers";

const ROOT = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const OUT = resolve(ROOT, process.env.OCTAVE_OUT ?? "octave-measure");
const KEEPERS = [
  "grumblecrag",
  "tidewyrm",
  "gloomshade",
  "somnara",
  "prismatail",
  "emberwing",
  "storm-twins",
];
const save = (name: string, data: unknown) => {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}/${name}.json`, JSON.stringify(data, null, 1));
  console.log(name, JSON.stringify(data));
};

/** MB held, by process and allocator (Chromium's own memory dump). */
async function memoryDump(browserCdp: CDPSession, page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("HeapProfiler.collectGarbage");
  await cdp.detach();
  const chunks: any[] = [];
  const collect = (e: any) => chunks.push(...e.value);
  browserCdp.on("Tracing.dataCollected", collect);
  await browserCdp.send("Tracing.start", {
    traceConfig: {
      includedCategories: ["disabled-by-default-memory-infra"],
      excludedCategories: ["*"],
      memoryDumpConfig: { triggers: [] },
    },
    transferMode: "ReportEvents",
  } as any);
  await browserCdp.send("Tracing.requestMemoryDump", {
    levelOfDetail: "detailed",
  } as any);
  const done = new Promise((r) =>
    browserCdp.once("Tracing.tracingComplete", r),
  );
  await browserCdp.send("Tracing.end");
  await done;
  browserCdp.off("Tracing.dataCollected", collect);
  const names: Record<number, string> = {};
  for (const e of chunks)
    if (e.name === "process_name") names[e.pid] = e.args.name;
  const mb = (hex?: string) =>
    hex ? Math.round((parseInt(hex, 16) / 1048576) * 10) / 10 : 0;
  const out: Record<string, Record<string, number>> = {};
  for (const e of chunks) {
    const d = e.args?.dumps;
    if (!d) continue;
    const row = (out[`${names[e.pid] ?? "?"}:${e.pid}`] ??= {});
    if (d.process_totals)
      row.footprint = mb(
        d.process_totals.private_footprint_bytes ??
          d.process_totals.resident_set_bytes,
      );
    for (const [k, v] of Object.entries<any>(d.allocators ?? {}))
      if (!k.includes("/") && v.attrs?.size) {
        const size = mb(v.attrs.size.value);
        if (size >= 1) row[k] = size;
      }
  }
  return out;
}

/** The page the boss-review harness shows its seven Keepers in. */
async function openReview(page: Page) {
  await page.route("**/octave-page", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: '<body style="margin:0"></body>',
    }),
  );
  await page.goto("/octave-page");
  await page.evaluate("window.__name = (f) => f");
  await page.evaluate(async () => {
    const { reviewBosses } = await import("/boss-review.ts" as string);
    const w = window as any;
    w.__review = reviewBosses(true);
    await w.__review.loaded;
    w.__review.game.loop.sleep();
  });
}

test("each Keeper's atlas: its size, and its paint time", async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  const paint = () =>
    page.evaluate(async (ids) => {
      const w = window as any;
      const scene = w.__review.rows[0].g.scene;
      const textures = () =>
        new Map<string, any>(
          scene.textures
            .getTextureKeys()
            .map((k: string) => [k, scene.textures.get(k).source[0]]),
        );
      const out: Record<string, unknown> = {};
      for (const id of ids) {
        const before = textures();
        const t0 = performance.now();
        // The Keeper's first frame paints what it draws from, as the
        // loading screen would.
        w.__review.frame(1, 1, false, [id]);
        const first = performance.now() - t0;
        const t1 = performance.now();
        for (let i = 0; i < 20; i++)
          w.__review.frame(1, 1.1 + i / 60, false, [id]);
        out[id] = {
          firstMs: Math.round(first),
          frameMs: Math.round(((performance.now() - t1) / 20) * 100) / 100,
          textures: [...textures()]
            .filter(([k]) => !before.has(k))
            .map(([k, s]) => ({
              key: k,
              size: `${s.width}x${s.height}`,
              mb: Math.round((s.width * s.height * 4) / 10485.76) / 100,
            })),
        };
      }
      return out;
    }, KEEPERS);
  await openReview(page);
  save("atlases-1x", await paint());
  await openReview(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  save("atlases-4x", await paint());
});

test("seven Keepers live against one live and six stills", async ({ page }) => {
  await openReview(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const out = await page.evaluate((ids) => {
    const w = window as any,
      scene = w.__review.rows[0].g.scene;
    w.__review.frame(1, 1, false, ids);
    /** Screen area the drawn images cover, in 1600 x 900 court views. */
    const cover = () => {
      let images = 0,
        area = 0;
      const walk = (o: any, sx: number) => {
        if (!o.visible) return;
        const s = sx * Math.abs(o.scaleX ?? 1);
        if (o.list) for (const c of o.list) walk(c, s);
        else if (o.type === "Image") {
          images++;
          area += o.displayWidth * o.displayHeight * sx * sx;
        }
      };
      for (const o of scene.children.list) walk(o, 1);
      // The harness draws all but the Twins at 1.35: back to fight size.
      return {
        images,
        courtViews: Math.round((area / 1.8 / 1_440_000) * 100) / 100,
      };
    };
    const time = (list: string[]) => {
      for (let i = 0; i < 10; i++) w.__review.frame(1, 2 + i / 60, false, list);
      const c = cover();
      const each: number[] = [];
      for (let i = 0; i < 120; i++) {
        const t = performance.now();
        w.__review.frame(1, 3 + i / 60, false, list);
        each.push(performance.now() - t);
      }
      each.sort((a, b) => a - b);
      return {
        medianMs: Math.round(each[60] * 100) / 100,
        p95Ms: Math.round(each[114] * 100) / 100,
        ...c,
      };
    };
    const one: Record<string, unknown> = {};
    for (const id of ids) one[id] = time([id]);
    return { none: time([]), one, seven: time(ids) };
  }, KEEPERS);
  save("frames-4x", out);
});

test("the atlases as baked pictures: their size and how fast they open", async ({
  page,
}) => {
  await openReview(page);
  const baked = await page.evaluate(async (ids) => {
    const w = window as any,
      scene = w.__review.rows[0].g.scene;
    w.__review.frame(1, 1, false, ids);
    const out: Record<string, { kb: number; data: string }> = {};
    for (const key of scene.textures.getTextureKeys()) {
      if (!/atlas|lotl-/.test(key)) continue;
      const src = scene.textures.get(key).source[0].image as HTMLCanvasElement;
      const blob = await new Promise<Blob>((r) =>
        src.toBlob((b) => r(b!), "image/webp", 0.92),
      );
      const data = await new Promise<string>((r) => {
        const f = new FileReader();
        f.onload = () => r(f.result as string);
        f.readAsDataURL(blob);
      });
      out[key] = { kb: Math.round(blob.size / 1024), data };
    }
    return out;
  }, KEEPERS);
  mkdirSync(OUT, { recursive: true });
  for (const [k, b] of Object.entries(baked))
    writeFileSync(
      `${OUT}/${k}.webp`,
      Buffer.from(b.data.split(",")[1], "base64"),
    );
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const open = await page.evaluate(
    async (all) => {
      const out: Record<string, number> = {};
      for (const [k, data] of Object.entries(all)) {
        const img = new Image();
        img.src = data;
        const t = performance.now();
        await img.decode();
        out[k] = Math.round(performance.now() - t);
      }
      return out;
    },
    Object.fromEntries(Object.entries(baked).map(([k, b]) => [k, b.data])),
  );
  save("baked", {
    kb: Object.fromEntries(Object.entries(baked).map(([k, b]) => [k, b.kb])),
    decodeMs4x: open,
  });
});

test.describe("on an older phone's screen", () => {
  test.use({
    viewport: { width: 844, height: 390 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });

  test("a real fight, then the other Keepers' atlases added", async ({
    page,
    browser,
  }) => {
    const browserCdp = await browser.newBrowserCDPSession();
    await exposeBattleGame(page, "__octGame");
    await openLobby(page);
    const steps: Record<string, unknown> = {
      lobby: await memoryDump(browserCdp, page),
    };
    await page.evaluate(() =>
      (window as any).__room("raid", { boss: "grumblecrag" }),
    );
    await openPlayPanel(page);
    await createRoom(page);
    await page.evaluate(() => ((window as any).__snap.phase = "playing"));
    await pushUntilBattle(page);
    await page.waitForTimeout(4000);
    const held = () =>
      page.evaluate(() => {
        const t = (window as any).__octGame.textures;
        const rows = t.getTextureKeys().map((k: string) => {
          const s = t.get(k).source[0];
          return [k, (s.width * s.height * 4) / 1048576] as const;
        });
        const mb = (n: number) => Math.round(n * 10) / 10;
        return {
          count: rows.length,
          totalMb: mb(rows.reduce((n: number, r: any) => n + r[1], 0)),
          biggest: rows
            .sort((a: any, b: any) => b[1] - a[1])
            .slice(0, 14)
            .map(([k, v]: any) => `${k} ${mb(v)}`),
        };
      });
    steps.raid = await memoryDump(browserCdp, page);
    steps.raidTextures = await held();
    const kit = `/@fs${ROOT}/apps/client/src/boss-vector-prewarm.ts`;
    for (const id of KEEPERS.slice(1)) {
      await page.evaluate(
        async ([url, id]) => {
          const { prewarmBossAtlas } = await import(/* @vite-ignore */ url!);
          const game = (window as any).__octGame;
          prewarmBossAtlas(game.scene.getScene("arena"), id, 1);
        },
        [kit, id],
      );
      await page.waitForTimeout(600);
    }
    steps.sevenTextures = await held();
    // Uploaded, as drawing them would: each atlas shown once.
    steps.seven = await memoryDump(browserCdp, page);
    save("memory", steps);
  });
});
