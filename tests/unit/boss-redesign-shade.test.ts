import { readFileSync } from "node:fs";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  FLOATING,
  falloff,
  overShade,
  type FloorShade,
} from "../../apps/client/src/boss-redesign/kit/shade";
import { VIEWS, vec } from "../../apps/client/src/boss-redesign/kit/view";
import { paintShade } from "../../apps/client/src/boss-redesign/prismell/body";
import { HEM } from "../../apps/client/src/boss-redesign/prismell/shape";
import { useBossRedesign } from "../../apps/client/src/boss-redesign/registry";
import { CRAGMUFF_CROWNED } from "../../apps/client/src/boss-redesign/cragmuff-crowned/design";
import { LUMIWICK_BALLOON } from "../../apps/client/src/boss-redesign/lumiwick-balloon/design";
import { SNOOZAKU_MOON } from "../../apps/client/src/boss-redesign/snoozaku-moon/design";
import { TWINS_UMBRELLA } from "../../apps/client/src/boss-redesign/twins-umbrella/design-umbrella";
import { cragmuffCastsShade } from "../../apps/client/src/boss-cragmuff-rig";
import { lumiwickCastsShade } from "../../apps/client/src/boss-lumiwick-rig";
import { snoozakuCastsShade } from "../../apps/client/src/boss-snoozaku-rig";
import { twinsCastShade } from "../../apps/client/src/boss-vector-twins-rig";

const CASTS = [
  { id: "grumblecrag", casts: cragmuffCastsShade, design: CRAGMUFF_CROWNED },
  { id: "emberwing", casts: lumiwickCastsShade, design: LUMIWICK_BALLOON },
  { id: "somnara", casts: snoozakuCastsShade, design: SNOOZAKU_MOON },
  { id: "storm-twins", casts: twinsCastShade, design: TWINS_UMBRELLA },
] as const;

/** Snoozaku's moon cuts its pieces with paths, which node has none of. */
const page = globalThis as Record<string, unknown>,
  { Path2D: saved } = page;
beforeAll(() => {
  page.Path2D = class {
    rect() {}
  };
});
afterAll(() => {
  page.Path2D = saved;
});

describe("The soft shade under a redesigned boss", () => {
  afterEach(() =>
    CASTS.forEach(({ id, design }) => useBossRedesign(id, design as never)),
  );

  it("leaves the oval to a boss brought back to its classic drawing", () => {
    for (const { id, casts } of CASTS) {
      useBossRedesign(id, null);
      expect(casts(), id).toBe(false);
    }
  });

  it("takes the oval's place where the design's page has one", () => {
    for (const { id, casts, design } of CASTS) {
      useBossRedesign(id, design as never);
      expect(casts(), id).toBe(true);
      expect(design.pieces().filter((p) => p.name === "shade").length, id).toBe(
        1,
      );
    }
  });

  it("lies under everything, at the place of the oval and a little larger", () => {
    const oval: FloorShade = { y: 26, w: 184, h: 44, alpha: 0.27 },
      body = {
        key: "body",
        piece: "body",
        x: 0,
        y: 0,
        z: -9,
        rot: 0,
        sx: 1,
        sy: 1,
        alpha: 1,
      },
      wide = SNOOZAKU_MOON.pieces().find((p) => p.name === "shade")!.box;
    for (const unit of [1, 0.5]) {
      const [shade, ...rest] = overShade([body], oval, unit);
      expect(rest).toEqual([body]);
      expect(shade.z).toBeLessThan(body.z);
      expect(shade.y * unit).toBeGreaterThan(oval.y);
      expect(shade.y * unit).toBeLessThan(oval.y + 10);
      // Stouter feet than today's: at the oval's own size they cover it.
      const across = (wide[2] - wide[0]) * shade.sx * unit;
      expect(across).toBeGreaterThan(oval.w * 1.1);
      expect(across).toBeLessThan(oval.w * 1.25);
    }
  });

  it("is darker and further below a boss in the air", () => {
    const oval: FloorShade = { y: 4, w: 150, h: 40, alpha: 0.3 },
      [stands] = overShade([], oval),
      [floats] = overShade([], oval, 1, FLOATING);
    expect(floats.alpha).toBeGreaterThan(stands.alpha * 1.2);
    expect(floats.y).toBeGreaterThan(stands.y + 3);
    for (const { id, rig } of [
      { id: "lumiwick", rig: "boss-lumiwick-rig.ts" },
      { id: "twins", rig: "boss-vector-twins-rig.ts" },
    ])
      expect(
        readFileSync(`apps/client/src/${rig}`, "utf8"),
        `${id} is in the air`,
      ).toMatch(/overShade\([^)]*FLOATING\b/);
  });

  it("is dark to half way out, or the feet on it hide all that shows", () => {
    const dark = falloff("#000000", 1).map(([at, color]) => ({
      at,
      alpha: Number(color.match(/([\d.]+)\)$/)![1]),
    }));
    for (const { at, alpha } of dark)
      if (at <= 0.5) expect(alpha, `${at} out`).toBeCloseTo(1);
    expect(dark.at(-1)!.alpha).toBe(0);
  });

  it("reaches out from under Prismell's foot from every side", () => {
    for (const view of VIEWS) {
      let nearest = -Infinity;
      paintShade(
        {
          save() {},
          restore() {},
          beginPath() {},
          arc() {},
          fill() {},
          createRadialGradient: () => ({ addColorStop() {} }),
          // Where the oval's rim comes nearest to us.
          transform: (
            _a: number,
            b: number,
            _c: number,
            d: number,
            _e: number,
            f: number,
          ) => (nearest = f + Math.hypot(b, d)),
        } as unknown as CanvasRenderingContext2D,
        view.index,
        { shade: "#101a2d" } as never,
      );
      const foot = Math.max(
        ...HEM.flatMap(([z, out]) =>
          [-1, 1].map((side) => view.at(vec(side * out, 0, z)).y),
        ),
      );
      expect(nearest - foot, `view ${view.index}`).toBeGreaterThan(14);
    }
  });
});
