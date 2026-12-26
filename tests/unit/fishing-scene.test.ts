import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  FIGHT_DIR,
  PAINTED_DIR,
  inputsHash,
} from "../../scripts/fishing-scene/inputs.mjs";
import { fishAt, mouthOf } from "../../apps/client/src/plaza/fight/fish";
import { PIECES } from "../../apps/client/src/plaza/fight/pieces";
import type { Scene } from "../../apps/client/src/plaza/fight/scene";
import {
  clipAtWater,
  createSplash,
} from "../../apps/client/src/plaza/fight/splash";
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

describe("the hooked fish", () => {
  const scene = { w: 844, h: 390, calm: false } as Parameters<typeof fishAt>[1];
  const view = { progress: 0.5, thrash: true } as FightView;

  it("faces the rod whenever it breaks out", () => {
    for (let t = 0; t < 12; t += 0.13)
      expect(fishAt(view, scene, t).dir).toBe(1);
  });

  it("keeps the line at its mouth as it tips", () => {
    const f = { x: 100, y: 100, s: 1, dir: 1 },
      level = mouthOf({ ...f, tilt: 0 }),
      up = mouthOf({ ...f, tilt: -0.45 });
    expect(up.y).toBeLessThan(level.y - 15);
    expect(Math.hypot(up.x - f.x, up.y - f.y)).toBeCloseTo(
      Math.hypot(level.x - f.x, level.y - f.y),
    );
  });

  it("comes about over several frames, never in one", () => {
    const under = { ...view, thrash: false },
      dirs = Array.from(
        { length: 600 },
        (_, i) => fishAt(under, scene, i / 60).dir,
      );
    expect(Math.min(...dirs)).toBeLessThan(-0.95);
    expect(Math.max(...dirs)).toBeGreaterThan(0.95);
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
    f = { x: 400, y: 200, s: 1, dir: 1, tilt: 0 };

  it("rises and falls over several frames, never blinks", () => {
    const splash = createSplash();
    /** How strongly the near crown shows after one more frame. */
    const frame = (thrash: boolean) => {
      const c = noting();
      splash.behind(c.g, { thrash } as FightView, f, sc, 0, 1 / 60);
      c.g.globalAlpha = 1;
      c.fills.length = 0;
      splash.before(c.g, f, sc, 0);
      return Math.max(0, ...c.fills);
    };
    const seen = [
      0,
      ...Array.from({ length: 20 }, () => frame(true)),
      ...Array.from({ length: 30 }, () => frame(false)),
    ];
    expect(Math.max(...seen)).toBeCloseTo(1);
    expect(seen.at(-1)).toBe(0);
    for (let i = 1; i < seen.length; i++)
      expect(Math.abs(seen[i] - seen[i - 1])).toBeLessThan(0.25);
  });

  it("hides the fish under the front wave: its waterline bows toward you", () => {
    const c = noting();
    clipAtWater(c.g, f, sc, true);
    const at = (x: number) => c.points.find(([px]) => px === x)![1];
    expect(at(f.x)).toBeGreaterThan(at(f.x - 60) + 10);
    // Above the water means up to the top of the screen, and past it.
    expect(Math.min(...c.points.map(([, y]) => y))).toBeLessThan(0);
  });
});
