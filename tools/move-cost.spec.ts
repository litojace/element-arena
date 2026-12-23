/**
 * What a move costs a frame, in a match whose clock moves only in steps, so
 * two checkouts draw the very same frames. Goes in scripts/effect-sheets/.
 *   MOVES=tidefin:ult,tidefin:0 GRAPHICS=low OUT=cost.json npx playwright test
 *   --config scripts/effect-sheets/playwright.config.ts move-cost
 * For each frame from the cast on: the game's own work in ms (the median of
 * ROUNDS casts, the first dropped), the vertices, and the device pixels its
 * triangles cover, over what the same frame costs without a cast.
 * `edges` is how far round its triangles are, in device pixels on the screen:
 * the software renderer pays for those too. COLOURS=1 splits area and edges by
 * the colour painted, in OUT with .colours.json for its ending.
 * PROFILE=name also writes name-<move>.cpuprofile of those casts.
 */
import { test, type Browser } from "@playwright/test";
import { writeFileSync } from "node:fs";
import { ULT_SLOT, type CharacterId } from "@arena/shared";
import {
  cast,
  castSeats,
  clearLane,
  openMatch,
  seat,
  step,
  moveDistance,
  targetDistance,
  type Slot,
} from "./stage";

const MOVES = (process.env.MOVES ?? "tidefin:ult").split(",");
const ROUNDS = Number(process.env.ROUNDS) || 7;
const FRAMES = Number(process.env.FRAMES) || 75;
const COURT = process.env.COURT ?? "frostbite-lake";

interface Frame {
  ms: number;
  vertices: number;
  pixels: number;
  /** Of the vertices, those of triangles wholly off the screen. */
  unseen: number;
  /** How far round its triangles are, in device pixels. */
  edges: number;
}
/** Every number of a frame at none. */
const NONE: Frame = { ms: 0, vertices: 0, pixels: 0, unseen: 0, edges: 0 };

/** A page that keeps the real clock, which the stepped one hides. */
const keepingTime = (browser: Browser) =>
  ({
    newContext: async (options: any) => {
      const context = await browser.newContext(options);
      await context.addInitScript(() => {
        const now = performance.now.bind(performance);
        (window as any).__realNow = now;
      });
      return context;
    },
  }) as unknown as Browser;

/** Runs in the page: note every step of the game's loop. */
function meter() {
  const w = window as any,
    game = w.__battle,
    frame = { drawn: 0, ms: 0, vertices: 0, pixels: 0, unseen: 0, edges: 0 },
    colours: Record<string, { pixels: number; edges: number; n: number }> = {},
    step = game.loop.callback;
  w.__frame = frame;
  w.__colours = colours;
  game.loop.callback = (time: number, delta: number) => {
    const from = w.__realNow();
    step(time, delta);
    frame.ms += w.__realNow() - from;
    frame.drawn++;
  };
  for (const pipeline of game.renderer.pipelines.pipelines.values()) {
    const flush = pipeline.flush;
    if (pipeline.currentShader?.vertexComponentCount !== 7) continue;
    pipeline.flush = function (...args: any[]) {
      if (w.__counting && this.vertexCount) {
        const f = this.vertexViewF32,
          u = this.vertexViewU32,
          W = game.canvas.width,
          H = game.canvas.height;
        frame.vertices += this.vertexCount;
        for (let i = 0; i + 2 < this.vertexCount; i += 3) {
          const { area, round } = covered(f, i * 7, W, H);
          frame.pixels += area;
          frame.edges += round;
          if (!area) frame.unseen += 3;
          if (!w.__byColour || !area) continue;
          // The buffer holds blue first; tint effect 2 is a drawn shape.
          const t = u[i * 7 + 6],
            hex = [t & 255, (t >> 8) & 255, (t >> 16) & 255]
              .reverse()
              .map((c) => c.toString(16).padStart(2, "0"))
              .join(""),
            of = (colours[f[i * 7 + 5] === 2 ? hex : "pictures"] ??= {
              pixels: 0,
              edges: 0,
              n: 0,
            });
          of.pixels += area;
          of.edges += round;
          of.n++;
        }
      }
      return flush.apply(this, args);
    };
  }
  /** The area of a triangle inside the canvas, and how far round it is. */
  function covered(f: Float32Array, at: number, W: number, H: number) {
    let pts = [0, 7, 14].map((d) => [f[at + d], f[at + d + 1]]);
    for (const [axis, limit, sign] of [
      [0, 0, 1],
      [0, W, -1],
      [1, 0, 1],
      [1, H, -1],
    ]) {
      if (pts.every((p) => (p[axis] - limit) * sign >= 0)) continue;
      pts = pts.flatMap((p, i) => {
        const q = pts[(i + 1) % pts.length],
          a = (p[axis] - limit) * sign,
          b = (q[axis] - limit) * sign,
          kept = a >= 0 ? [p] : [];
        if (a >= 0 === b >= 0) return kept;
        const k = a / (a - b);
        return [...kept, [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]];
      });
    }
    let sum = 0,
      round = 0;
    pts.forEach((p, i) => {
      const q = pts[(i + 1) % pts.length];
      sum += p[0] * q[1] - q[0] * p[1];
      round += Math.hypot(q[0] - p[0], q[1] - p[1]);
    });
    const area = Math.abs(sum) / 2;
    return { area, round: area ? round : 0 };
  }
}

const median = (list: number[]) =>
  [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];

test("cost of moves", async ({ browser }) => {
  test.setTimeout(3_600_000);
  const page = await openMatch(keepingTime(browser)),
    result: Record<string, Frame[]> = {},
    colours: Record<string, object> = {};
  let wrapped = false;
  const film = async (count: boolean, slot?: Slot) => {
    await page.evaluate((c) => ((window as any).__counting = c), count);
    if (slot !== undefined) await cast(page, slot);
    const frames: Frame[] = [];
    for (let f = 0; f < FRAMES; f++) {
      if (slot === "basic" && f === 6)
        await page.evaluate(() => ((window as any).__casting = {}));
      await page.evaluate(
        (none) => Object.assign((window as any).__frame, none, { drawn: 0 }),
        NONE,
      );
      await step(page, 1);
      // A tick of the arena is two or three frames of the game.
      frames.push(
        await page.evaluate(() => {
          const { drawn, ...all } = (window as any).__frame,
            each = Math.max(1, drawn);
          return Object.fromEntries(
            Object.entries(all).map(([name, n]) => [
              name,
              (n as number) / each,
            ]),
          ) as unknown as Frame;
        }),
      );
    }
    return frames;
  };
  const cdp = process.env.PROFILE
    ? await page.context().newCDPSession(page)
    : undefined;
  await cdp?.send("Profiler.enable");
  await cdp?.send("Profiler.setSamplingInterval", { interval: 100 });
  for (const move of MOVES) {
    const [id, name] = move.split(":") as [CharacterId, string],
      slot: Slot =
        name === "ult" ? ULT_SLOT : name === "basic" ? name : Number(name),
      dx = name === "ult" ? targetDistance(id) : moveDistance(id, slot),
      stage = async () => {
        await seat(page, castSeats(id, dx), {
          court: COURT,
          at: clearLane(COURT, dx),
        });
        if (!wrapped) await page.evaluate(meter);
        wrapped = true;
      },
      runs: Frame[][] = [],
      still: Frame[][] = [];
    for (let r = 0; r < ROUNDS; r++) {
      await stage();
      still.push(await film(r === 0));
      if (r === 1) await cdp?.send("Profiler.start");
      await page.evaluate(
        (on) => ((window as any).__byColour = on),
        r === 0 && !!process.env.COLOURS,
      );
      runs.push(await film(r === 0, slot));
      if (r === 0)
        colours[move] = await page.evaluate(() => {
          const all = (window as any).__colours,
            now = { ...all };
          for (const name in all) delete all[name];
          return now;
        });
    }
    if (cdp) {
      const { profile } = await cdp.send("Profiler.stop");
      writeFileSync(
        `${process.env.PROFILE}-${id}-${name}.cpuprofile`,
        JSON.stringify(profile),
      );
    }
    const rest = still[0][FRAMES - 1],
      over = (f: number, name: keyof Frame) => runs[0][f][name] - rest[name];
    result[move] = runs[0].map((_, f) => ({
      ms:
        median(runs.slice(1).map((r) => r[f].ms)) -
        median(still.slice(1).flatMap((r) => r.map((x) => x.ms))),
      vertices: over(f, "vertices"),
      pixels: over(f, "pixels"),
      unseen: over(f, "unseen"),
      edges: over(f, "edges"),
    }));
  }
  const out = process.env.OUT ?? "move-cost.json";
  writeFileSync(out, JSON.stringify(result));
  if (process.env.COLOURS)
    writeFileSync(
      out.replace(/\.json$/, ".colours.json"),
      JSON.stringify(colours),
    );
});
