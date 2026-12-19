import { expect, test, type Page } from "@playwright/test";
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
 * DIAGNOSTIC ONLY (the issue #1447), never merged: why Tide Pools' surround
 * read back from the battle differs from its painter's picture on CI. Prints
 * everything to the log (artifacts can't be downloaded where this is read).
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const COURT = process.env.DIAG_COURT || "tide-pools";

const say = (label: string, value: unknown) =>
  console.log(`DIAG1447|${label}|${JSON.stringify(value)}`);
function sayImage(label: string, name: string, base64: string) {
  const size = 3000;
  const n = Math.ceil(base64.length / size);
  for (let i = 0; i < n; i++)
    console.log(
      `DIAGIMG|${label}|${name}|${i}|${n}|${base64.slice(i * size, (i + 1) * size)}`,
    );
}

async function gpuInfo(page: Page) {
  const browser = page.context().browser()!;
  const cdp = await browser.newBrowserCDPSession();
  const info: any = await cdp
    .send("SystemInfo.getInfo")
    .catch((e) => ({ err: String(e) }));
  say("gpu", {
    version: browser.version(),
    features: info.gpu?.featureStatus,
    renderer: info.gpu?.auxAttributes?.glRenderer,
    workarounds: info.gpu?.driverBugWorkarounds,
    err: info.err,
    ua: await page.evaluate(() => navigator.userAgent),
    cores: await page.evaluate(() => navigator.hardwareConcurrency),
    memory: await page.evaluate(() => (navigator as any).deviceMemory),
  });
}

/** Install window.__diag: the tools every experiment uses. */
async function install(page: Page) {
  await page.evaluate(
    async ({ root, court }) => {
      const src = `/@fs${root}/apps/client/src`;
      const jobs = await import(`${src}/court-paint/jobs.ts`);
      const ground = await import(`${src}/court-paint/ground-textures.ts`);
      const job = { kind: "surround", court };
      const key: string = jobs.paintJobKey(job);
      const { width, height } = jobs.paintJobSize(job);
      const scene = () => (window as any).__pixelGame.scene.getScene("arena");
      const read = (image: CanvasImageSource) => {
        const c = document.createElement("canvas");
        c.width = width;
        c.height = height;
        const x = c.getContext("2d")!;
        x.drawImage(image, 0, 0);
        const data = x.getImageData(0, 0, width, height).data;
        c.width = c.height = 0;
        return data;
      };
      const DRAWS = new Set([
        "fill",
        "stroke",
        "fillRect",
        "strokeRect",
        "clearRect",
        "drawImage",
        "putImageData",
        "fillText",
        "strokeText",
      ]);
      /** Paint on a new canvas; `every`: force the canvas's queued drawing out after each so many draws. */
      const paint = (
        options?: CanvasRenderingContext2DSettings,
        every = 0,
        counts?: Record<string, number>,
      ) => {
        const fresh = document.createElement("canvas");
        fresh.width = width;
        fresh.height = height;
        const ctx = fresh.getContext("2d", options)!;
        let target: CanvasRenderingContext2D = ctx;
        if (every || counts) {
          const tiny = document.createElement("canvas");
          tiny.width = tiny.height = 1;
          const t = tiny.getContext("2d")!;
          let n = 0;
          target = new Proxy(ctx, {
            get(o, name) {
              const value = Reflect.get(o, name, o);
              if (typeof value !== "function") return value;
              return (...args: unknown[]) => {
                const out = value.apply(o, args);
                if (counts)
                  counts[String(name)] = (counts[String(name)] ?? 0) + 1;
                if (every && DRAWS.has(String(name)) && ++n % every === 0)
                  t.drawImage(fresh, 0, 0, 1, 1, 0, 0, 1, 1);
                return out;
              };
            },
            set(o, name, value) {
              return Reflect.set(o, name, value, o);
            },
          });
        }
        jobs.paintJob(target, job);
        return fresh;
      };
      const frames = (n: number) =>
        new Promise<void>((done) => {
          const tick = () => (n-- > 0 ? requestAnimationFrame(tick) : done());
          tick();
        });
      const hash = (d: Uint8ClampedArray) => {
        let h = 0x811c9dc5;
        for (let i = 0; i < d.length; i++) {
          h ^= d[i];
          h = Math.imul(h, 0x01000193);
        }
        return (h >>> 0).toString(16).padStart(8, "0");
      };
      const bytes = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
        let n = 0;
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
        return n;
      };
      const png = (data: Uint8ClampedArray, w: number, h: number) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        c.getContext("2d")!.putImageData(
          new ImageData(new Uint8ClampedArray(data), w, h),
          0,
          0,
        );
        const out = c.toDataURL("image/png").split(",")[1];
        c.width = c.height = 0;
        return out;
      };
      const crop = (
        d: Uint8ClampedArray,
        x0: number,
        y0: number,
        w: number,
        h: number,
      ) => {
        const out = new Uint8ClampedArray(w * h * 4);
        for (let y = 0; y < h; y++)
          out.set(
            d.subarray(
              ((y0 + y) * width + x0) * 4,
              ((y0 + y) * width + x0 + w) * 4,
            ),
            y * w * 4,
          );
        return out;
      };
      /** Where and how two pictures differ, with the mask and the busiest crops. */
      const detail = (a: Uint8ClampedArray, b: Uint8ClampedArray) => {
        const T = 40,
          cols = Math.ceil(width / T),
          rows = Math.ceil(height / T);
        const tiles = new Int32Array(cols * rows);
        const mask = new Uint8ClampedArray(width * height * 4);
        const channel = [0, 0, 0, 0],
          signed = [0, 0, 0, 0];
        const hist: Record<string, number> = {};
        let pixels = 0,
          x0 = width,
          y0 = height,
          x1 = -1,
          y1 = -1;
        const samples: unknown[] = [];
        for (let y = 0; y < height; y++)
          for (let x = 0; x < width; x++) {
            const i = (y * width + x) * 4;
            let most = 0;
            for (let k = 0; k < 4; k++) {
              const d = a[i + k] - b[i + k];
              if (d) {
                channel[k]++;
                signed[k] += d;
                most = Math.max(most, Math.abs(d));
              }
            }
            mask[i + 3] = 255;
            if (!most) continue;
            pixels++;
            mask[i] = mask[i + 1] = mask[i + 2] = 255;
            x0 = Math.min(x0, x);
            y0 = Math.min(y0, y);
            x1 = Math.max(x1, x);
            y1 = Math.max(y1, y);
            tiles[Math.floor(y / T) * cols + Math.floor(x / T)]++;
            const bucket =
              most <= 1
                ? "1"
                : most <= 2
                  ? "2"
                  : most <= 4
                    ? "3-4"
                    : most <= 8
                      ? "5-8"
                      : most <= 16
                        ? "9-16"
                        : most <= 64
                          ? "17-64"
                          : "65+";
            hist[bucket] = (hist[bucket] ?? 0) + 1;
            if (pixels % 997 === 1 && samples.length < 24)
              samples.push([
                x,
                y,
                [...a.subarray(i, i + 4)],
                [...b.subarray(i, i + 4)],
              ]);
          }
        const listed: string[] = [];
        for (let t = 0; t < tiles.length; t++)
          if (tiles[t])
            listed.push(`${t % cols},${Math.floor(t / cols)}:${tiles[t]}`);
        // The busiest 160 px squares, shown as both pictures.
        const S = 160;
        const squares: { x: number; y: number; n: number }[] = [];
        for (let sy = 0; sy < height; sy += S)
          for (let sx = 0; sx < width; sx += S) {
            let n = 0;
            for (let ty = sy / T; ty < (sy + S) / T && ty < rows; ty++)
              for (let tx = sx / T; tx < (sx + S) / T && tx < cols; tx++)
                n += tiles[ty * cols + tx];
            if (n) squares.push({ x: sx, y: sy, n });
          }
        squares.sort((p, q) => q.n - p.n);
        const crops = squares.slice(0, 3).map((s) => {
          const w = Math.min(S, width - s.x),
            h = Math.min(S, height - s.y);
          return {
            ...s,
            w,
            h,
            a: png(crop(a, s.x, s.y, w, h), w, h),
            b: png(crop(b, s.x, s.y, w, h), w, h),
          };
        });
        return {
          stats: {
            bytes: bytes(a, b),
            pixels,
            box: pixels ? [x0, y0, x1, y1] : null,
            channel,
            signed,
            hist,
            tile: T,
            tiles: listed.join(" "),
            squares: squares.slice(0, 12),
            samples,
          },
          mask: pixels ? png(mask, width, height) : "",
          crops,
        };
      };
      /** The game's own runner painting the picture again, a step a frame, added to the game's textures under another key. */
      let serial = 0;
      const gamePaint = async (frameMs: number) => {
        const s = scene();
        const made: { canvas?: HTMLCanvasElement } = {};
        const name = `diag-${++serial}-${key}`;
        const facade = {
          exists: () => !!made.canvas,
          addImage: (_key: string, canvas: HTMLCanvasElement) => {
            made.canvas = canvas;
            return s.textures.addImage(name, canvas);
          },
        };
        const g = new ground.GroundTextures(facade, new Map(), new Set());
        g.ask(job);
        const onFrame = () => g.step(frameMs);
        s.events.on("update", onFrame);
        const from = performance.now();
        while (!made.canvas && performance.now() - from < 30_000)
          await frames(1);
        s.events.off("update", onFrame);
        await frames(2);
        return made.canvas!;
      };
      (window as any).__diag = {
        key,
        width,
        height,
        read,
        paint,
        frames,
        hash,
        bytes,
        detail,
        gamePaint,
        scene,
      };
    },
    { root: ROOT, court: COURT },
  );
}

/** Every way of painting the picture, against each other. */
async function experiments(page: Page, label: string, { heavy = true } = {}) {
  const out = await page.evaluate(
    async ({ heavy }) => {
      const D = (window as any).__diag;
      const pictures: Record<string, Uint8ClampedArray> = {};
      const times: Record<string, number> = {};
      const timed = async (
        name: string,
        make: () => Promise<Uint8ClampedArray> | Uint8ClampedArray,
      ) => {
        const from = performance.now();
        pictures[name] = await make();
        times[name] = Math.round(performance.now() - from);
      };
      const source = D.scene().textures.get(D.key).getSourceImage();
      await timed("shown", () => D.read(source));
      const counts: Record<string, number> = {};
      await timed("D1", () => D.read(D.paint()));
      await timed("W1", () => D.read(D.paint({ willReadFrequently: true })));
      await timed("D2", () => D.read(D.paint()));
      if (heavy) {
        await timed("counted", () => D.read(D.paint(undefined, 0, counts)));
        // Painted in a frame's callback, read two frames later.
        await timed("R1", async () => {
          let c: HTMLCanvasElement;
          await new Promise<void>((done) =>
            requestAnimationFrame(() => {
              c = D.paint();
              done();
            }),
          );
          await D.frames(2);
          return D.read(c!);
        });
        // Painted, then added to the game's textures (uploaded) before it is read.
        await timed("U1", async () => {
          const c = D.paint();
          D.scene().textures.addImage(`diag-u-${Math.random()}`, c);
          await D.frames(2);
          return D.read(c);
        });
        // Painted and left alone half a second.
        await timed("L1", async () => {
          const c = D.paint();
          await new Promise((done) => setTimeout(done, 500));
          return D.read(c);
        });
        // The game's own runner, a step a frame, with the smallest and a big budget.
        await timed("G1", async () => D.read(await D.gamePaint(0)));
        await timed("G2", async () => D.read(await D.gamePaint(1000)));
        // The canvas's queued drawing forced out part way, every so many draws.
        for (const every of [1, 40, 400, 4000])
          await timed(`X${every}`, () => D.read(D.paint(undefined, every)));
        for (const every of [40, 4000])
          await timed(`WX${every}`, () =>
            D.read(D.paint({ willReadFrequently: true }, every)),
          );
        await timed("D3", () => D.read(D.paint()));
        await timed("shownAgain", () => D.read(source));
      }
      const names = Object.keys(pictures);
      const hashes = Object.fromEntries(
        names.map((n) => [n, D.hash(pictures[n])]),
      );
      const against: Record<string, Record<string, number>> = {};
      for (const base of ["shown", "D1", "W1"]) {
        against[base] = {};
        for (const n of names)
          if (n !== base)
            against[base][n] = D.bytes(pictures[base], pictures[n]);
      }
      // The details of the pairs that matter, each distinct difference once.
      const details: Record<string, unknown> = {};
      const seen = new Set<string>();
      const want: [string, string][] = [
        ["shown", "D1"],
        ["D2", "D1"],
        ["D3", "D1"],
        ["W1", "D1"],
        ["shown", "W1"],
        ["G1", "D1"],
        ["R1", "D1"],
        ["U1", "D1"],
        ["X40", "D1"],
        ["X4000", "D1"],
        ["WX40", "W1"],
      ];
      for (const [a, b] of want) {
        if (!pictures[a] || !pictures[b]) continue;
        const pair = `${hashes[a]}:${hashes[b]}`;
        if (hashes[a] === hashes[b] || seen.has(pair)) continue;
        seen.add(pair);
        if (Object.keys(details).length >= 6) break;
        const d = D.detail(pictures[a], pictures[b]);
        if (Object.keys(details).length >= 2) d.crops = [];
        else d.crops = d.crops.slice(0, 2);
        details[`${a}-vs-${b}`] = d;
      }
      const mem = (performance as any).memory;
      return {
        summary: {
          hashes,
          against,
          times,
          counts,
          heap: mem ? Math.round(mem.usedJSHeapSize / 1e6) : null,
          textures: D.scene().textures.getTextureKeys().length,
          canvasType: source?.constructor?.name,
        },
        details,
      };
    },
    { heavy },
  );
  say(`${label}|summary`, out.summary);
  for (const [pair, d] of Object.entries(out.details as Record<string, any>)) {
    say(`${label}|detail|${pair}`, d.stats);
    if (d.mask) sayImage(label, `${pair}-mask`, d.mask);
    for (const c of d.crops) {
      sayImage(label, `${pair}-a-${c.x}-${c.y}`, c.a);
      sayImage(label, `${pair}-b-${c.x}-${c.y}`, c.b);
    }
  }
  return out.summary;
}

const groundShows = (page: Page, prefix: string) =>
  expect
    .poll(
      () =>
        page.evaluate((prefix) => {
          (window as any).__push();
          const s = (window as any).__pixelGame.scene.getScene("arena");
          return s.floorArena.startsWith(prefix) && s.floorPending.size === 0;
        }, prefix),
      { timeout: 90_000 },
    )
    .toBe(true);

/** Into a duel; `budget`: the 1 ms budget of the failing test. */
async function intoDuel(page: Page, budget: boolean, memory: boolean) {
  // Every 2D canvas of the page drawn in memory (never on the GPU).
  if (memory)
    await page.addInitScript(() => {
      const get = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (
        this: HTMLCanvasElement,
        type: string,
        options?: any,
      ) {
        return get.call(
          this,
          type,
          type === "2d" ? { ...options, willReadFrequently: true } : options,
        );
      } as any;
    });
  page.on("console", (m) => {
    if (/court-paint|DIAGPAGE/.test(m.text())) console.log(`PAGE|${m.text()}`);
  });
  await page.route("**/court-paint/ground-textures.ts*", async (route) => {
    const response = await route.fetch();
    let body = await response.text();
    if (budget)
      body = body
        .replace("GROUND_MS_MIN = 50", "GROUND_MS_MIN = 1")
        .replace("GROUND_SHARE = 0.5", "GROUND_SHARE = 0");
    await route.fulfill({
      response,
      body:
        body +
        // When each picture is painted and added, and how long its painting took.
        "\n{ const P = GroundTextures.prototype, stage = P.paintStage, add = P.add; window.__paintLog = [];" +
        " P.paintStage = function (p) { const t = performance.now(); performance.mark('diag:paint:start:' + paintJobKey(p.job)); const done = stage.call(this, p); performance.mark('diag:paint:end:' + paintJobKey(p.job));" +
        " window.__paintLog.push(['paint', paintJobKey(p.job), Math.round(t), Math.round(performance.now() - t), done]); return done; };" +
        " P.add = function (job, canvas) { const t = performance.now(); performance.mark('diag:add:start:' + paintJobKey(job)); const out = add.call(this, job, canvas); performance.mark('diag:add:end:' + paintJobKey(job));" +
        " window.__paintLog.push(['add', paintJobKey(job), Math.round(t), Math.round(performance.now() - t)]); return out; }; }",
    });
  });
  await page.setViewportSize({ width: 844, height: 390 });
  await exposeBattleGame(page, "__pixelGame");
  await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
}

async function show(page: Page, arena: string, slow: number) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
  await page.evaluate((arena) => {
    (window as any).__snap.arena = arena;
    (window as any).__push();
  }, arena);
  await groundShows(page, `court-${arena}`);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  await cdp.detach();
}

for (const mode of ["slow-budget", "plain", "slow-budget-memory"] as const)
  test(`diag: ${COURT}'s surround, ${mode}`, async ({ page }, info) => {
    test.setTimeout(900_000);
    const label = `${mode}#${info.repeatEachIndex}`;
    const slow = mode !== "plain";
    await intoDuel(page, slow, mode === "slow-budget-memory");
    await gpuInfo(page);
    // As the failing test: this court first, at 6× on the 1 ms budget; or as
    // the 17 Dec failure: the Coliseum first, then this court, unslowed.
    if (mode === "plain") await show(page, "classic", 1);
    await show(page, COURT, slow ? 6 : 1);
    say(
      `${label}|paintLog`,
      await page.evaluate(() => (window as any).__paintLog),
    );
    await install(page);
    const first = await experiments(page, `${label}|first`);
    // Then the rest of the failing test's courts, and the same again.
    for (const arena of ["classic", "frostbite-lake", "sandstorm-canyon"])
      await show(page, arena, slow ? 6 : 1);
    await experiments(page, `${label}|later`, { heavy: false });
    say(`${label}|verdict`, {
      shownVsD1: first.against.shown.D1,
      shownVsW1: first.against.shown.W1,
    });
  });

/**
 * The failing test's own conditions, many times: when the battle's picture
 * differs from a fresh painting by itself, where and by how much.
 */
test(`diag: natural, ${COURT}'s surround`, async ({ page }, info) => {
  test.setTimeout(600_000);
  const label = `natural#${info.repeatEachIndex}`;
  await intoDuel(page, true, false);
  await show(page, COURT, 6);
  await install(page);
  const first = await experiments(page, `${label}|first`, { heavy: false });
  say(`${label}|verdict`, {
    shownVsD1: first.against.shown.D1,
    shownVsW1: first.against.shown.W1,
    D1VsD2: first.against.D1.D2,
  });
});

/**
 * What the browser does while the picture is painted: its trace events from
 * the painting's start to its upload's (or read's) end, the game's own
 * painting against a fresh one's.
 */
test(`diag: trace of ${COURT}'s surround`, async ({ page }, info) => {
  test.setTimeout(900_000);
  const label = `trace#${info.repeatEachIndex}`;
  await intoDuel(page, true, false);
  const browser = page.context().browser()!;
  await browser.startTracing(page, {
    categories: [
      "blink",
      "blink.user_timing",
      "cc",
      "gpu",
      "viz",
      "skia",
      "skia.gpu",
      "toplevel",
      "disabled-by-default-skia.gpu",
      "disabled-by-default-gpu.service",
      "disabled-by-default-cc.debug",
    ],
  });
  await show(page, COURT, 6);
  await install(page);
  const hashes = await page.evaluate(async () => {
    const D = (window as any).__diag;
    const out: Record<string, string> = {};
    out.shown = D.hash(D.read(D.scene().textures.get(D.key).getSourceImage()));
    for (const name of ["fresh1", "fresh2"]) {
      performance.mark(`diag:paint:start:${name}`);
      const c = D.paint();
      performance.mark(`diag:paint:end:${name}`);
      performance.mark(`diag:add:start:${name}`);
      const data = D.read(c);
      performance.mark(`diag:add:end:${name}`);
      out[name] = D.hash(data);
      await D.frames(2);
    }
    return { out, key: D.key };
  });
  const raw = await browser.stopTracing();
  if (process.env.DIAG_TRACE_OUT) {
    const { writeFileSync } = await import("node:fs");
    writeFileSync(
      `${process.env.DIAG_TRACE_OUT}-${info.repeatEachIndex}.json`,
      raw,
    );
    writeFileSync(
      `${process.env.DIAG_TRACE_OUT}-${info.repeatEachIndex}.hashes.json`,
      JSON.stringify(hashes),
    );
  }
  const trace = JSON.parse(raw.toString());
  const events: any[] = trace.traceEvents ?? trace;
  const marks: Record<string, number> = {};
  for (const e of events)
    if (typeof e.name === "string" && e.name.startsWith("diag:"))
      marks[e.name] = e.ts;
  const windows: Record<string, [number, number]> = {
    game: [
      marks[`diag:paint:start:${hashes.key}`],
      marks[`diag:add:end:${hashes.key}`],
    ],
    fresh1: [marks["diag:paint:start:fresh1"], marks["diag:add:end:fresh1"]],
    fresh2: [marks["diag:paint:start:fresh2"], marks["diag:add:end:fresh2"]],
  };
  const report: Record<string, unknown> = {
    hashes: hashes.out,
    total: events.length,
  };
  for (const [name, [from, to]] of Object.entries(windows)) {
    const paintEnd =
      marks[`diag:paint:end:${name === "game" ? hashes.key : name}`];
    const counts: Record<string, number> = {};
    const during: Record<string, number> = {};
    const timeline: string[] = [];
    for (const e of events) {
      if (!(e.ts >= from && e.ts <= to)) continue;
      if (e.ph !== "X" && e.ph !== "B" && e.ph !== "I" && e.ph !== "i")
        continue;
      const id = `${e.cat}|${e.name}`;
      counts[id] = (counts[id] ?? 0) + 1;
      if (e.ts <= paintEnd) during[id] = (during[id] ?? 0) + 1;
      if (/flush|raster|canvas|snapshot|EndRaster|BeginRaster/i.test(e.name))
        if (timeline.length < 60)
          timeline.push(
            `${Math.round((e.ts - from) / 1000)}ms ${e.name}${e.ts <= paintEnd ? " (while painting)" : ""}`,
          );
    }
    const top = (c: Record<string, number>) =>
      Object.entries(c)
        .filter(([id]) =>
          /flush|raster|canvas|snapshot|skia|gr|atlas|context|yield|schedul/i.test(
            id,
          ),
        )
        .sort((a, b) => b[1] - a[1])
        .slice(0, 50);
    report[name] = {
      ms: Math.round((to - from) / 1000),
      paintMs: Math.round((paintEnd - from) / 1000),
      whilePainting: top(during),
      whole: top(counts),
      timeline,
    };
  }
  say(`${label}|trace`, report);
});
