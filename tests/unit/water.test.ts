import { readFileSync, readdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  PAINTED_DIR,
  WATER_DIR,
  inputsHash,
} from "../../scripts/water-paint/inputs.mjs";
import { height } from "../../apps/client/src/water/waves";
import {
  COLUMNS,
  LOOP,
  SHEETS,
  type SheetName,
} from "../../apps/client/src/water/sheets";
import { swell } from "../../apps/client/src/water/swell";
import { createMeltingLayer } from "../../apps/client/src/water/melting-layer";
import { createWaterLayer } from "../../apps/client/src/water/water-layer";
import {
  drawLoop,
  drawRings,
  sliverAt,
} from "../../apps/client/src/water/water-marks";

// The game's water (docs/water.md): painted once by a script, moved live.
vi.mock("../../apps/client/src/water/water-pictures", () => ({
  waterPiece: () => ({}),
}));
afterEach(() => vi.unstubAllGlobals());

describe("the water's painted pieces", () => {
  it("are of the painter as it is now", () => {
    const noted = JSON.parse(
      readFileSync(PAINTED_DIR + "inputs.json", "utf8"),
    ).inputs;
    expect(
      noted,
      "The water's painter or its sizes changed: paint again with `npx playwright test --config scripts/water-paint/paint.config.ts` and commit water/painted/",
    ).toBe(inputsHash());
  });

  it("are each shipped, and no other", () => {
    expect(
      readdirSync(PAINTED_DIR)
        .filter((f) => f.endsWith(".webp"))
        .sort(),
    ).toEqual(
      Object.keys(SHEETS)
        .map((name) => `water-${name}.webp`)
        .sort(),
    );
  });

  it("are never painted by the game", () => {
    const client = join(WATER_DIR, ".."),
      /** The client's files, not themselves painters, that import `what`. */
      importers = (what: (file: string) => boolean) =>
        readdirSync(client, { recursive: true, encoding: "utf8" })
          .filter((f) => f.endsWith(".ts"))
          .map((f) => join(client, f))
          .filter((f) => basename(dirname(f)) !== "paint")
          .filter((f) =>
            [
              ...readFileSync(f, "utf8").matchAll(
                /(?:from|import\()\s*["'](\.[^"']+)["']/g,
              ),
            ].some(([, to]) => what(join(dirname(f), to))),
          );
    expect(
      importers((f) => dirname(f) === join(WATER_DIR, "paint")),
      "the painter",
    ).toEqual([]);
    expect(
      importers((f) => f === join(WATER_DIR, "waves")),
      "the swell's shape, too slow for a frame",
    ).toEqual([]);
  });

  it("fit a phone's largest texture, in whole rows of frames", () => {
    for (const [name, { w, h, frames }] of Object.entries(SHEETS)) {
      if (frames > 1) expect(frames % COLUMNS, name).toBe(0);
      expect(w * COLUMNS, name).toBeLessThanOrEqual(4096);
      expect((h * frames) / COLUMNS, name).toBeLessThanOrEqual(4096);
    }
  });

  it("close on every side and round the loop: no seam, no jump", () => {
    for (let i = 0; i < 40; i++) {
      const a = i / 40,
        t = (i * 7) / 40;
      expect(height(0, a, t)).toBeCloseTo(height(1, a, t), 2);
      expect(height(a, 0, t)).toBeCloseTo(height(a, 1, t), 2);
      expect(height(a, 1 - a, 0)).toBeCloseTo(height(a, 1 - a, 1), 2);
    }
  });
});

/** A canvas context that notes how strongly each picture is laid. */
function noting() {
  const laid: { alpha: number; from: string }[] = [],
    g = {
      globalAlpha: 1,
      imageSmoothingQuality: "high",
      getTransform: () => ({ a: 1 }),
      drawImage: (_: unknown, ...at: number[]) =>
        void laid.push({
          alpha: g.globalAlpha,
          from: at.slice(0, 2).join(),
        }),
    };
  return { g: g as unknown as CanvasRenderingContext2D, laid };
}

describe("the water moving", () => {
  it("melts from frame to frame, round the loop too", () => {
    const shown = (time: number) => {
      const { g, laid } = noting();
      drawLoop(g, "face-day", time, [[0, 0, 1, 1]], { top: 0, end: 1 });
      return new Map(laid.map(({ from, alpha }) => [from, alpha]));
    };
    let last = shown(0);
    for (let time = 1 / 60; time < LOOP * 1.2; time += 1 / 60) {
      const now = shown(time);
      expect([...now.values()].reduce((a, b) => a + b, 0)).toBeGreaterThan(
        0.97,
      );
      for (const frame of new Set([...now.keys(), ...last.keys()]))
        expect(
          Math.abs((now.get(frame) ?? 0) - (last.get(frame) ?? 0)),
        ).toBeLessThan(0.08);
      last = now;
    }
  });

  it("rings come and go without a jump", () => {
    let last = 0;
    for (let k = 0; k <= 1.001; k += 1 / 120) {
      const { g, laid } = noting();
      drawRings(g, "day", 0, 0, 4, 40, 0.4, k);
      const alpha = laid[0]?.alpha ?? 0;
      expect(Math.abs(alpha - last)).toBeLessThan(0.2);
      last = alpha;
    }
    expect(last).toBeLessThan(0.05);
  });

  it("a sliver of light moves only while it is out", () => {
    for (let i = 0; i < 6; i++) {
      let last = sliverAt(i, 0);
      for (let t = 1 / 60; t < 12; t += 1 / 60) {
        const now = sliverAt(i, t);
        if (now.u !== last.u) expect(now.up).toBeLessThan(0.01);
        last = now;
      }
    }
  });

  it("the swell stays low and moves little in a frame", () => {
    for (let t = 0; t < 20; t += 1 / 60) {
      expect(Math.abs(swell(40, 90, t))).toBeLessThanOrEqual(1);
      expect(
        Math.abs(swell(40, 90, t) - swell(40, 90, t + 1 / 60)),
      ).toBeLessThan(0.03);
    }
  });
});

describe("the water's layer", () => {
  /** A page whose canvases only count, and note in `laid` how strongly each
   * picture is laid on them. */
  function page(laid: number[] = []) {
    let made = 0;
    vi.stubGlobal("document", {
      createElement: () => {
        made++;
        const known: Record<string | symbol, unknown> = {
          globalAlpha: 1,
          save: () => void (known.globalAlpha = 1),
          drawImage: () => void laid.push(known.globalAlpha as number),
        };
        const quiet: unknown = new Proxy(known, {
          get: (t, k) => t[k] ?? (() => undefined),
          set: (t, k, v) => ((t[k] = v), true),
        });
        return { width: 0, height: 0, getContext: () => quiet };
      },
    });
    return () => made;
  }
  const place = { x: 0, y: 0, w: 100, h: 60, scale: 1, rate: 10 };

  it("is as smooth at 30 frames a second as at 60 or 120", () => {
    page();
    for (const fps of [30, 60, 90, 120]) {
      const layer = createWaterLayer({ what: "test", stripes: 6 });
      let stripes = 0;
      layer.ready(place, 0, () => {});
      for (let i = 1; i <= fps * 4; i++)
        layer.ready(place, i / fps, () => void stripes++);
      expect(stripes / 6 / 4, `${fps} fps`).toBeGreaterThan(7);
      expect(stripes / 6 / 4, `${fps} fps`).toBeLessThan(10.5);
    }
  });

  it("made ready ahead, makes no canvas when it is first shown", () => {
    const made = page(),
      layer = createWaterLayer({ what: "test", stripes: 6 }),
      { g } = noting();
    layer.ready(place, 0, () => {});
    const before = made();
    expect(before).toBe(6);
    for (let i = 0; i < 60; i++) layer.lay(g, place, i / 60, () => {});
    expect(made()).toBe(before);
  });

  it("melting: every frame moves a little, and paints a little", () => {
    const mixed: number[] = [];
    page(mixed);
    const layer = createMeltingLayer({
        what: "test",
        stripes: 10,
        seconds: 0.36,
        within: () => {},
      }),
      box = { x: 0, y: 0, w: 100, h: 60, scale: 1 };
    let last = -1,
      parts = 0,
      rows = 0;
    // A slow phone, a common one and a fast one, one after another.
    for (const fps of [30, 60, 120])
      for (let i = 1; i <= fps * 3; i++) {
        const { g, laid } = noting();
        mixed.length = parts = rows = 0;
        const time = (last < 0 ? 0 : last) + 1 / fps;
        layer.lay(g, box, time, (_, moment, part) => {
          parts++;
          rows += part.end - part.top;
          // Always for a moment still to come, once it runs.
          if (last >= 0) expect(moment).toBeGreaterThan(time);
        });
        // The first picture whole, the next one in as far as its time is.
        expect(mixed).toHaveLength(2);
        expect(mixed[0]).toBe(1);
        expect(mixed[1]).toBeCloseTo((time / 0.36) % 1, 6);
        // The scene's own pixels, the dear ones, are laid once.
        expect(laid.map((l) => l.alpha)).toEqual([1]);
        if (last >= 0) {
          expect(parts).toBeLessThanOrEqual(1);
          expect(rows).toBeLessThanOrEqual(12.1);
        }
        last = time;
      }
  });

  it("melting: after a long pause, all it shows is there at once", () => {
    page();
    const layer = createMeltingLayer({
        what: "test",
        stripes: 10,
        seconds: 0.36,
        within: () => {},
      }),
      box = { x: 0, y: 0, w: 100, h: 60, scale: 1 },
      { g } = noting();
    layer.lay(g, box, 0, () => {});
    const whole: number[] = [];
    layer.lay(g, box, 100.01, (_, moment, { top, end }) => {
      if (top === 0 && end === 60) whole.push(Math.round(moment / 0.36));
    });
    expect(whole).toEqual([277, 278]);
  });
});
