import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  FIGHT_DIR,
  PAINTED_DIR,
  inputsHash,
} from "../../scripts/fishing-scene/inputs.mjs";
import {
  createFishPose,
  mouthOf,
} from "../../apps/client/src/plaza/fight/fish-pose";
import { PIECES } from "../../apps/client/src/plaza/fight/pieces";
import type { Scene } from "../../apps/client/src/plaza/fight/scene";
import { clipAtWater } from "../../apps/client/src/plaza/fight/splash";
import type { FightView } from "../../apps/client/src/plaza/plaza-fishing";

// The fishing close-up's scene is painted once, by scripts/fishing-scene,
// and shipped as pictures (docs/fishing-scene.md).
const RUN =
  "npx playwright test --config scripts/fishing-scene/paint.config.ts";

describe("the fishing close-up's painted pictures", () => {
  it("are of the painters as they are now", () => {
    const noted = JSON.parse(
      readFileSync(PAINTED_DIR + "inputs.json", "utf8"),
    ).inputs;
    expect(
      noted,
      `A painter of the close-up or a brush it borrows changed (scripts/fishing-scene/inputs.mjs lists them): paint again with \`${RUN}\` and commit plaza/fight/painted/`,
    ).toBe(inputsHash());
  });

  it("has each picture by day and by night, and no other", () => {
    const want = ["sky", "land", "water", ...Object.keys(PIECES)]
      .flatMap((p) => ["day", "night"].map((t) => `plaza-fight-${p}-${t}.webp`))
      .sort();
    const onDisk = readdirSync(PAINTED_DIR).filter((f) => f.endsWith(".webp"));
    expect(onDisk.sort()).toEqual(want);
  });

  it("the game never paints it itself", () => {
    // Only the script loads the painters: no other client file imports them.
    const PAINTERS = FIGHT_DIR + "paint",
      client = join(FIGHT_DIR, "../../"),
      importers = readdirSync(client, { recursive: true, encoding: "utf8" })
        .filter((f) => f.endsWith(".ts"))
        .map((f) => join(client, f))
        .filter((f) => dirname(f) !== PAINTERS)
        .filter((f) =>
          [
            ...readFileSync(f, "utf8").matchAll(
              /(?:from|import\()\s*["'](\.[^"']+)["']/g,
            ),
          ].some(([, to]) => dirname(join(dirname(f), to)) === PAINTERS),
        );
    expect(importers).toEqual([]);
  });
});

/** A fight's fish, stepped frame by frame from `clock`. */
function swim(clock: number) {
  const scene = { w: 844, h: 390, calm: false } as Scene,
    pose = createFishPose();
  let t = clock;
  return (thrash: boolean, frames = 1) => {
    let f = pose.step({ progress: 0.5, thrash } as FightView, scene, t, 0);
    for (let i = 0; i < frames; i++) {
      t += 1 / 60;
      f = pose.step({ progress: 0.5, thrash } as FightView, scene, t, 1 / 60);
    }
    return f;
  };
}

describe("the hooked fish", () => {
  // Swimming right, then left, then about to turn.
  for (const clock of [0.2, 2, 1.1])
    it(`leaps the way it swam, and turns only when the foam is gone (${clock})`, () => {
      const step = swim(clock),
        side = Math.sign(step(false).dir);
      for (let i = 0; i < 90; i++) expect(Math.sign(step(true).dir)).toBe(side);
      for (let i = 0; i < 60; i++) {
        const f = step(false);
        if (f.foam > 0) expect(f.dir * side).toBeGreaterThan(0.95);
      }
    });

  it("comes up after the foam and is under before it falls", () => {
    const step = swim(0.2);
    step(false);
    let last = step(true);
    expect(last.foam).toBeGreaterThan(0);
    expect(last.out).toBe(0);
    const frames = [
      ...Array.from({ length: 30 }, () => step(true)),
      ...Array.from({ length: 40 }, () => step(false)),
    ];
    expect(Math.max(...frames.map((f) => f.out))).toBe(1);
    for (const f of frames) {
      expect(Math.abs(f.out - last.out)).toBeLessThan(0.2);
      expect(Math.abs(f.foam - last.foam)).toBeLessThan(0.2);
      if (f.foam < 1 && f.foam < last.foam) expect(f.out).toBe(0);
      last = f;
    }
    expect(last).toMatchObject({ out: 0, foam: 0 });
  });

  it("the line never jumps from its mouth", () => {
    const step = swim(2);
    let last = mouthOf(step(false));
    for (let i = 0; i < 90; i++) {
      const m = mouthOf(step(i < 50));
      expect(Math.hypot(m.x - last.x, m.y - last.y)).toBeLessThan(14);
      last = m;
    }
  });

  it("comes about over several frames, never in one", () => {
    const step = swim(0),
      dirs = Array.from({ length: 600 }, () => step(false).dir);
    expect(Math.min(...dirs)).toBe(-1);
    expect(Math.max(...dirs)).toBe(1);
    for (let i = 1; i < dirs.length; i++)
      expect(Math.abs(dirs[i] - dirs[i - 1])).toBeLessThan(0.7);
  });
});

/** A canvas that notes the alpha of each fill and the points of its path. */
function noting() {
  const fills: number[] = [],
    points: [number, number][] = [],
    g = new Proxy({ globalAlpha: 1 } as Record<string, unknown>, {
      get: (own, key) => {
        if (key in own) return own[key as string];
        if (key === "fill")
          return () => void fills.push(own.globalAlpha as number);
        if (key === "lineTo")
          return (x: number, y: number) => void points.push([x, y]);
        if (key === "createLinearGradient" || key === "createRadialGradient")
          return () => ({ addColorStop() {} });
        return () => {};
      },
    }) as unknown as CanvasRenderingContext2D;
  return { g, fills, points };
}

describe("the splash", () => {
  const sc = { w: 844, h: 390, calm: false, low: true } as Scene,
    f = { x: 400, y: 200, s: 1, dir: 1, tilt: 0, out: 1, foam: 1 };

  it("hides the fish under the front wave: its waterline bows toward you", () => {
    const c = noting();
    clipAtWater(c.g, f, sc, true);
    const at = (x: number) => c.points.find(([px]) => px === x)![1];
    expect(at(f.x)).toBeGreaterThan(at(f.x - 60) + 10);
    // Above the water means up to the top of the screen, and past it.
    expect(Math.min(...c.points.map(([, y]) => y))).toBeLessThan(0);
  });
});
