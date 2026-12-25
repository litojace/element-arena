import { describe, expect, it } from "vitest";
import {
  drawGoldmendFx,
  FIGHT_RING_SEGMENTS,
  RING_SEGMENTS,
} from "../../apps/client/src/skins/goldmend-fx";
import { SMALL_GROUND_ARC_SEGMENTS } from "../../apps/client/src/skins/ground-arc";
import { MOON_JAR } from "../../apps/client/src/skins/mythic-moments/moon-jar";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";

/**
 * How finely a Goldmend's rings are cut (skins/fight-rings.ts): fewer pieces
 * at rest in a fight on a phone, every piece wherever they are drawn larger
 * (the camera close, an entrance) or painted once (the menus, the Plaza).
 */
type Pt = { x: number; y: number };
/** A halo's band, or a run of one, and the lines of each path on the floor. */
interface Layer {
  g: any;
  bands: { points: Pt[]; closed: boolean; width: number }[];
  paths: number[];
}
function layer(): Layer {
  const out: Layer = { g: undefined, bands: [], paths: [] };
  let width = 0;
  out.g = new Proxy(
    {},
    {
      get:
        (_, call) =>
        (...a: any[]) => {
          if (call === "lineStyle") width = a[0];
          if (call === "beginPath") out.paths.push(0);
          if (call === "lineTo" && out.paths.length)
            out.paths[out.paths.length - 1]++;
          if (call === "strokePoints" && a[0].length > 12)
            out.bands.push({ points: a[0], closed: !!a[1], width });
          return out.g;
        },
    },
  );
  return out;
}
const FRONT = Math.PI / 2,
  BACK = -Math.PI / 2,
  LEFT = Math.PI,
  RIGHT = 0;

function draw(angle: number, more: Partial<FxContext> = {}) {
  const front = layer(),
    under = layer();
  const ctx = {
    wearer: {},
    g: front.g,
    under: under.g,
    emit: () => {},
    chance: () => false,
    x: 100,
    y: 100,
    headX: 100,
    headY: 60,
    sc: 0.7,
    now: 5000,
    dt: 0.016,
    angle,
    facing: "down",
    ambient: false,
    zoom: () => 1.4475,
    ...more,
  } as unknown as FxContext;
  return { ctx, front, under, run: () => drawGoldmendFx(ctx, "pyranda", 3) };
}
const drawn = (angle: number, more?: Partial<FxContext>) => {
  const d = draw(angle, more);
  d.run();
  return d;
};

describe("a Goldmend's rings in a fight", () => {
  it.each([
    ["front", FRONT],
    ["back", BACK],
  ])("seven closed bands of fewer pieces from the %s", (_, angle) => {
    const { front, under } = drawn(angle);
    const bands = [...front.bands, ...under.bands];
    expect(bands).toHaveLength(7);
    for (const { points, closed } of bands) {
      expect(points).toHaveLength(FIGHT_RING_SEGMENTS);
      expect(closed).toBe(true);
    }
  });

  it.each([
    ["left", LEFT],
    ["right", RIGHT],
  ])("no gap where a band passes the fighter, facing %s", (_, angle) => {
    const { front, under } = drawn(angle);
    const n = FIGHT_RING_SEGMENTS;
    // Every band has its near run over the fighter, its far run behind.
    expect(front.bands).toHaveLength(7);
    expect(under.bands).toHaveLength(7);
    front.bands.forEach((near, band) => {
      const far = under.bands[band],
        points = [...near.points, ...far.points],
        cx = mid(points.map((p) => p.x)),
        cy = mid(points.map((p) => p.y)),
        rx = Math.max(...points.map((p) => p.x)) - cx,
        ry = Math.max(...points.map((p) => p.y)) - cy;
      /** Which of the band's samples a point is. */
      const sample = (p: Pt) =>
        (Math.round(
          (Math.atan2((p.y - cy) / ry, (p.x - cx) / rx) / Math.PI / 2) * n,
        ) +
          n) %
        n;
      const lines = new Set<number>();
      for (const { points } of [near, far])
        for (let i = 1; i < points.length; i++) {
          const from = sample(points[i - 1]);
          expect(sample(points[i])).toBe((from + 1) % n);
          lines.add(from);
        }
      expect(lines.size, `band ${band}`).toBe(n);
    });
  });

  it("the two rings on the floor take 16 pieces a half", () => {
    const { front, under } = drawn(FRONT);
    // And the short one at each end that closes the sides (ground-arc.ts).
    const half = SMALL_GROUND_ARC_SEGMENTS + 2;
    expect(front.paths).toEqual([half, half]);
    expect(under.paths).toEqual([half, half]);
  });
});

describe("a Goldmend's rings keep every piece", () => {
  const whole = (d: ReturnType<typeof drawn>) => {
    const bands = [...d.front.bands, ...d.under.bands];
    expect(bands).toHaveLength(7);
    for (const { points } of bands) expect(points).toHaveLength(RING_SEGMENTS);
  };
  it("with the camera close: a knockout, solo practice, a big monitor", () => {
    const d = drawn(BACK, { zoom: () => 0.9045 * 1.65 });
    whole(d);
    expect(d.front.paths).toEqual([34, 34]);
  });

  it("where nobody says how large they are drawn", () =>
    whole(drawn(BACK, { zoom: undefined })));

  it("in a moment that draws the halo its own way", () => {
    const d = draw(BACK, { greeting: true });
    d.run();
    Object.assign(d.ctx, {
      greeting: false,
      now: d.ctx.now + MOON_JAR.length * 700,
    });
    d.front.bands.length = d.under.bands.length = 0;
    d.run();
    const halo = [...d.front.bands, ...d.under.bands].filter(
      (b) => b.points.length >= FIGHT_RING_SEGMENTS,
    );
    expect(halo).toHaveLength(7);
    for (const { points } of halo) expect(points).toHaveLength(RING_SEGMENTS);
  });

  it("on a stage and in the Plaza, which paint them once", () => {
    const painted: Layer[] = [];
    const rings = {
      res: 1,
      ring: (key: string, _w: number, _h: number, paint: any) => {
        const under = layer(),
          front = layer();
        paint(under.g, front.g, 0, 0);
        painted.push(under, front);
        return { key };
      },
      place: () => {},
    };
    drawn(BACK, { rings: rings as unknown as FxContext["rings"] });
    const bands = painted.flatMap((l) => l.bands);
    expect(bands).toHaveLength(7);
    for (const { points } of bands) expect(points).toHaveLength(RING_SEGMENTS);
    expect(painted.flatMap((l) => l.paths)).toEqual([34, 34, 34, 34]);
  });
});

/** Halfway between the smallest and the largest. */
const mid = (v: number[]) => (Math.min(...v) + Math.max(...v)) / 2;
