// Lumiwick's redrawn attacks: the wax and the ring end exactly where they
// hurt for as long as they hurt, and nothing it stands up hides what is under it.
import { describe, expect, it } from "vitest";
import {
  ASCENDANT_LUMIWICK,
  EMBERWING as E,
} from "../../packages/shared/src/raid";
import {
  along,
  drawSnap,
  pairsOf,
  wicksWarning,
} from "../../apps/client/src/boss-skills/lumiwick/wicks";
import { drawDive } from "../../apps/client/src/boss-skills/lumiwick/dive";
import { drawMoment } from "../../apps/client/src/boss-skills/lumiwick/moments";
import { galeWarning } from "../../apps/client/src/boss-skills/lumiwick/gale";
import {
  drawRing,
  drawRingStart,
} from "../../apps/client/src/boss-skills/lumiwick/ring";
import {
  drawSealBreak,
  sealWarning,
} from "../../apps/client/src/boss-skills/lumiwick/seal";
import {
  drawBurning,
  drawSet,
  flamesOn,
  waxNow,
} from "../../apps/client/src/boss-skills/lumiwick/wax";
import { LANTERN } from "../../apps/client/src/boss-skills/lumiwick/palette";
import cells from "../../apps/client/src/boss-skills/sheets/lumiwick.json";
import type { PicturePlace } from "../../apps/client/src/battle/fx-pictures";
import {
  LEFT_BEHIND,
  type Stage,
} from "../../apps/client/src/boss-skills/kit/stage";
import {
  bandsAbout,
  cast,
  type Flat,
  type Pane,
  pictured,
} from "./boss-skills-stage";
import { fireBox } from "./fire-boxes";

const patch = (more: object = {}) => ({
  id: 4,
  x: 700,
  y: 420,
  radius: 88,
  until: 30,
  growAt: 12,
  ...more,
});
const lane = { x: 300, y: 300, tx: 900, ty: 500, until: 13, width: 38 };
const draw = (
  raid: object,
  go: (stage: Stage) => void,
  more: {
    low?: boolean;
    calm?: boolean;
    me?: { x: number; y: number };
    glows?: number[];
    view?: { x: number; y: number; width: number; height: number };
  } = {},
) => {
  const flat: Flat = {
    circles: [],
    boxes: [],
    rings: [],
    pens: [],
    lines: [],
    triangles: [],
    panes: [],
    ovals: [],
  };
  const { low = false, ...rest } = more;
  const placed = pictured(low, { boss: "emberwing", flat, raid, ...rest }, go);
  return { flat, placed };
};
/** The painted fire it stands up (fire/), and how much of the court it covers. */
const fireOf = (all: readonly PicturePlace[]) =>
  all.flatMap((p) => {
    const box = fireBox(p);
    return box ? [{ ...p, ...box }] : [];
  });
const named = (all: readonly PicturePlace[], name: string) =>
  all.filter((p) => p.frame.startsWith(name));
/** What flat wax covers about (x, y): how near, how far, and how much paint. */
function covered({ triangles }: Flat, x: number, y: number) {
  const far = triangles!.flat().map((p) => Math.hypot(p.x - x, p.y - y));
  return {
    from: Math.min(...far),
    to: Math.max(...far),
    paint: triangles!.reduce(
      (sum, [a, b, c]) =>
        sum +
        Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) / 2,
      0,
    ),
  };
}
/** The seal's wax is solid this far out at its narrowest, as painted (px). */
const SEAL_SOLID = 40.7;
/** Half across, as it is drawn (px). */
const half = (p: PicturePlace) =>
  ((cells as unknown as Record<string, number[]>)[p.frame][2] / 2) * p.scaleX;

describe("wax that burns", () => {
  for (const low of [false, true])
    for (const calm of [false, true])
      it(`is as wide as it hurts, edge and all (low ${low}, calm ${calm})`, () => {
        for (const radius of [60, 88, 180]) {
          const { flat, placed } = draw(
            { emberPatches: [patch({ radius })] },
            (s) => drawBurning(s, waxNow(s)),
            { low, calm },
          );
          expect(flat.rings!.map((r) => r.r)).toContain(radius);
          const [pool] = named(placed, "pool-0");
          expect(Math.abs(half(pool) - radius)).toBeLessThan(radius * 0.04 + 2);
          expect(pool.alpha).toBe(1);
        }
      });
  it("draws its new edge the moment it has grown, and runs out to it", () => {
    const { flat, placed } = draw(
      { emberPatches: [patch({ growAt: 17 })] },
      (s) => drawBurning(s, waxNow(s)),
    );
    expect(flat.rings!.map((r) => r.r)).toContain(88);
    expect(half(named(placed, "pool-0")[0])).toBeLessThan(88 - 20);
  });
  it("covers a dive's whole lane, round at both ends", () => {
    const { placed } = draw({ emberTrails: [lane] }, (s) =>
      drawBurning(
        s,
        waxNow(s).map((w) => ({ ...w, ran: 2 })),
      ),
    );
    const ends = named(placed, "stub-0");
    expect(ends.map((p) => [p.x, p.y])).toEqual([
      [300, 300],
      [900, 500],
    ]);
    const long = Math.hypot(600, 200),
      pours = named(placed, "pour-0"),
      reach = pours.reduce((sum, p) => sum + half(p) * 2, 0);
    expect(reach).toBeGreaterThanOrEqual(long);
    expect(reach).toBeLessThan(long * 1.06);
  });
  it("stands small flames on it, a few on Low, all inside its edge", () => {
    for (const low of [false, true]) {
      for (const [radius, count] of [
        [60, 3],
        [88, low ? 3 : 4],
        [180, low ? 3 : 5],
      ]) {
        const [pool] = waxNow({
            state: { time: 10, raid: { emberPatches: [patch({ radius })] } },
          } as never),
          flames = flamesOn(pool, low);
        expect(flames).toHaveLength(count);
        for (const f of flames)
          expect(Math.hypot(f.x - pool.x, f.y - pool.y)).toBeLessThan(
            radius * 0.9,
          );
      }
      const [w] = waxNow({
        state: { time: 10, raid: { emberTrails: [lane] } },
      } as never);
      expect(flamesOn(w, low)).toHaveLength(low ? 3 : 8);
    }
  });
  it("is dull at once and gone within a second when its time is up", () => {
    const at = (age: number) =>
      draw({}, (s) => {
        const [w] = waxNow({
          ...s,
          state: {
            ...s.state,
            raid: { ...s.state.raid, emberPatches: [patch()] },
          },
        } as never);
        drawSet(s, { ...w, age, seed: 1 });
      }).placed;
    expect(named(at(0.21), "pool-1")[0].alpha).toBeCloseTo(1);
    expect(named(at(0.24), "flame")).toHaveLength(0);
    expect(at(0.9).every((p) => (p.alpha ?? 1) < 0.01)).toBe(true);
  });
});
/** A phone's view of the court, cut off at the bottom. */
const SCREEN = { x: 0, y: 0, width: 1600, height: 740 };
describe("the Flame Ring", () => {
  it("starts with its own flames leaping up, and nothing bare on the floor", () => {
    for (const more of [{}, { low: true }, { calm: true }]) {
      const start = draw(
        {},
        (s) =>
          drawRingStart(s, {
            cast: cast("flame-ring", { x: 800, y: 450 }),
            landed: 10,
            age: 0.05,
          }),
        more,
      );
      expect(start.flat.ovals).toEqual([]);
      // No second ring of fire beside the one that hits.
      expect(fireOf(start.placed)).toEqual([]);
    }
    const tallest = (radius: number) =>
      Math.max(
        ...fireOf(
          draw({}, (s) => drawRing(s, { x: 800, y: 450, radius })).placed,
        ).map((p) => p.y - Math.min(...p.corners.map((c) => c.y))),
      );
    expect(tallest(50)).toBeGreaterThan(tallest(260));
  });
  /** What the ring on the floor is painted with, from first to last. */
  const painted = (
    radius: number,
    more: { low?: boolean; view?: typeof SCREEN } = {},
  ) => {
    const { panes } = draw(
      {},
      (s) => drawRing(s, { x: 800, y: 450, radius }),
      more,
    ).flat;
    return { panes: panes!, bands: bandsAbout(panes!, 800, 450) };
  };
  it("covers exactly what hits, with a line along each of its edges", () => {
    for (const low of [false, true]) {
      const { bands } = painted(300, { low }),
        wax = bands.find((b) => b.color === LANTERN.paper[0])!,
        middles = bands.map((b) => (b.from + b.to) / 2);
      expect(wax.alpha).toBe(1);
      expect(wax.from).toBeCloseTo(300 - E.ring.width);
      expect(wax.to).toBeCloseTo(300 + E.ring.width);
      expect(middles).toContainEqual(expect.closeTo(300 - E.ring.width));
      expect(middles).toContainEqual(expect.closeTo(300 + E.ring.width));
    }
  });
  it("is brightest along its front, the edge a raider jumps", () => {
    const light = (color: number) =>
      0.3 * (color >> 16) + 0.59 * ((color >> 8) & 255) + 0.11 * (color & 255);
    for (const low of [false, true]) {
      const { bands } = painted(300, { low }),
        best = bands.reduce((a, b) =>
          light(b.color) > light(a.color) ? b : a,
        ),
        behind = bands.filter((b) => b.to < 300 - E.ring.width + 2);
      // Over all the others, and nothing over it.
      expect(best).toBe(bands.at(-1));
      expect((best.from + best.to) / 2).toBeCloseTo(300 + E.ring.width);
      expect(best.to - best.from).toBeGreaterThan(4);
      expect(behind.length).toBeGreaterThan(0);
      for (const b of behind) expect(light(b.color)).toBeLessThan(60);
    }
  });
  it("takes few pieces: on a weak phone they cost more than what they cover", () => {
    // Side by side, with no patch of floor painted twice, it took 1,700.
    for (const radius of [150, 300, 600])
      expect(painted(radius).panes.length).toBeLessThan(1500);
    expect(painted(300).panes.length).toBeLessThan(850);
  });
  it("keeps its flames out from behind the words under the boss's bar", () => {
    const view = SCREEN,
      words = 0.13 * view.height,
      tips = (radius: number) =>
        fireOf(
          draw({}, (s) => drawRing(s, { x: 800, y: 450, radius }), { view })
            .placed,
        )
          .filter((p) => (p.alpha ?? 1) > 0.15)
          .map((p) => Math.min(...p.corners.map((c) => c.y)));
    for (const radius of [250, 330, 360, 400])
      expect(Math.min(...tips(radius)), `at ${radius}`).toBeGreaterThan(
        words - 7,
      );
  });
  it("goes dark behind those words, and nowhere else; its front never does", () => {
    const words = 0.13 * SCREEN.height,
      melt: number[] = [...LANTERN.melt],
      { panes } = painted(400, { view: SCREEN }),
      about = (p: Pane) => p.corners.reduce((sum, c) => sum + c.y, 0) / 3,
      waves = panes.filter((p) => melt.includes(p.color));
    for (const p of waves)
      if (about(p) < words - 5) expect(p.alpha).toBeLessThan(0.3);
    const front = panes.filter((p) => p.color === LANTERN.flame[3]);
    expect(Math.min(...front.map(about))).toBeLessThan(words);
    for (const p of front) expect(p.alpha).toBe(1);
    // Clear of them it is whole, at full strength.
    for (const p of painted(200, { view: SCREEN }).panes)
      if (melt.includes(p.color)) expect(p.alpha).toBe(1);
    // No gap in it anywhere else on screen, and nothing drawn far off screen.
    const drawn = waves.flatMap((p) => p.corners);
    for (let a = 0; a < 2 * Math.PI; a += 0.05) {
      const at = { x: 800 + 400 * Math.cos(a), y: 450 + 400 * Math.sin(a) };
      if (at.y > 300 && at.y < SCREEN.height)
        expect(
          Math.min(...drawn.map((p) => Math.hypot(p.x - at.x, p.y - at.y))),
          `at ${a.toFixed(2)}`,
        ).toBeLessThan(28);
    }
    expect(Math.max(...drawn.map((p) => p.y))).toBeLessThan(SCREEN.height + 70);
  });
  it("stands tall on High and as before on Low, lit all the way round", () => {
    const flames = (low: boolean) => {
      const glows: number[] = [],
        { placed } = draw(
          {},
          (s) => drawRing(s, { x: 800, y: 450, radius: 220 }),
          { low, glows },
        ),
        fire = fireOf(placed);
      return {
        glows,
        tallest: Math.max(
          ...fire.map((p) => p.y - Math.min(...p.corners.map((c) => c.y))),
        ),
        area: fire.reduce((sum, p) => sum + p.area, 0),
      };
    };
    const high = flames(false),
      low = flames(true);
    // Taller than a fighter where a lick runs round it.
    expect(high.tallest).toBeGreaterThan(100);
    expect(low.tallest).toBeLessThan(high.tallest);
    expect(low.area).toBeGreaterThan(0);
    expect(low.area).toBeLessThan(high.area * 0.6);
    expect(high.glows.length).toBeGreaterThan(4);
    expect(low.glows).toEqual([]);
  });
  it("lights and covers no more of the screen as it spreads", () => {
    const court = 1600 * 900;
    for (const radius of [150, 220, 300, 380, 450]) {
      const glows: { r: number }[] = [],
        { placed } = draw(
          {},
          (s) => {
            s.glow = (_x, _y, r) => void glows.push({ r });
            drawRing(s, { x: 800, y: 450, radius });
          },
          { low: false },
        ),
        light = glows.reduce((sum, g) => sum + Math.PI * g.r ** 2, 0),
        cover = fireOf(placed).reduce((sum, p) => sum + p.area, 0);
      expect(light / court, `light at ${radius}`).toBeLessThan(0.13);
      expect(cover / court, `flames at ${radius}`).toBeLessThan(0.15);
    }
  });
});

describe("what it stands up", () => {
  it("is seen through where a raider stands behind the snuffer or the candle", () => {
    const w = {
      id: 1,
      x: 500,
      y: 450,
      tx: 1100,
      ty: 450,
      radius: 58,
      startedAt: 9,
      at: 10.5,
    };
    const bell = (me?: { x: number; y: number }) =>
      named(
        draw({}, (s) => galeWarning(s, w as never), { me }).placed,
        "snuffer",
      )[0];
    expect(bell().alpha).toBeGreaterThan(0.9);
    expect(bell({ x: 540, y: 420 }).alpha).toBeLessThan(0.4);
  });
  it("burns its candle down with the time left, under Reduce motion too", () => {
    const frame = (time: number) =>
      named(
        pictured(false, { boss: "emberwing", calm: true, time }, (s) =>
          sealWarning(s, {
            id: 1,
            x: 700,
            y: 500,
            radius: 140,
            startedAt: 9,
            at: 12,
          } as never),
        ),
        "candle",
      )[0].frame;
    expect([frame(9.4), frame(10.5), frame(11.9)]).toEqual([
      "candle-1",
      "candle-2",
      "candle-4",
    ]);
  });
  it("stamps the seal down from less high at Low", () => {
    const falling = (low: boolean) =>
      named(
        draw(
          {},
          (s) =>
            sealWarning(s, {
              id: 1,
              x: 700,
              y: 500,
              radius: 140,
              startedAt: 9.96,
              at: 13,
            } as never),
          { low },
        ).placed,
        "seal",
      )[0].scaleX;
    expect(falling(true)).toBeLessThan(falling(false) * 0.85);
  });
  it("keeps the stamped seal whole, on top of the wax that fills its circle", () => {
    for (const age of [0.05, 0.5, 0.9]) {
      const { placed, flat } = draw({}, (s) =>
        drawSealBreak(s, {
          cast: cast("heat-mark", { x: 700, y: 500, radius: 140 }),
          age,
          landed: 10 - age,
          kept: {},
        }),
      );
      const seals = named(placed, "seal");
      expect(seals).toHaveLength(1);
      expect(seals[0].alpha).toBeGreaterThan(0.3);
      // Over its flood (fx.ground), under wax that still burns.
      expect(seals[0].depth).toBeCloseTo(LEFT_BEHIND, 6);
      expect(covered(flat, 700, 500).to).toBeCloseTo(140, 1);
    }
  });
  it.each([
    ["High", false],
    ["Low", true],
  ])(
    "paints its wax once on %s, with no floor showing round the seal",
    (_, low) => {
      for (const age of [0, 0.1, 0.4]) {
        const { placed, flat } = draw(
            {},
            (s) =>
              drawSealBreak(s, {
                cast: cast("heat-mark", { x: 700, y: 500, radius: 140 }),
                age,
                landed: 10 - age,
                kept: {},
              }),
            { low },
          ),
          { from, paint } = covered(flat, 700, 500),
          [seal] = named(placed, "seal"),
          density = (cells as unknown as Record<string, number[]>)[
            seal.frame
          ][6];
        expect(from).toBeLessThan(SEAL_SOLID * seal.scaleX * density);
        // A frame takes as long as the floor it paints: whole rounds under each
        // other made its slowest frames 40 % slower.
        expect(paint / (Math.PI * (140 ** 2 - from ** 2))).toBeLessThan(1.02);
        expect(flat.circles).toEqual([]);
        expect(flat.rings).toEqual([]);
      }
    },
  );
  it("breaks the seal with a lower fire at Low, over all of the same circle", () => {
    const broken = (low: boolean) => {
      const { placed, flat } = draw(
        {},
        (s) =>
          drawSealBreak(s, {
            cast: cast("heat-mark", { x: 700, y: 500, radius: 140 }),
            age: 0.2,
            landed: 9.8,
            kept: {},
          }),
        { low },
      );
      expect(covered(flat, 700, 500).to).toBeCloseTo(140, 1);
      return {
        fire: fireOf(placed).reduce((sum, p) => sum + p.area, 0),
        seal: named(placed, "seal")[0].scaleX,
      };
    };
    const low = broken(true),
      high = broken(false);
    expect(low.fire).toBeGreaterThan(0);
    expect(low.fire).toBeLessThan(high.fire * 0.75);
    expect(low.seal).toBeLessThan(high.seal);
  });
  it("shows wax that still burns on top of what a hit left", () => {
    const now = { x: 700, y: 500 },
      hit = (kind: string, more: object, age: number) => ({
        cast: cast(kind, more),
        age,
        landed: 10 - age,
        kept: {},
      }),
      depths = (go: (s: Stage) => void, raid: object, name: string) =>
        named(draw(raid, go).placed, name).map((p) => p.depth),
      burning = (raid: object) =>
        Math.min(...depths((s) => drawBurning(s, waxNow(s)), raid, "p"));
    const pool = burning({ emberPatches: [patch(now)] }),
      trail = burning({ emberTrails: [lane] });
    for (const [left, live] of [
      [
        depths(
          (s) =>
            drawSealBreak(s, hit("heat-mark", { ...now, radius: 140 }, 0.9)),
          {},
          "seal",
        ),
        pool,
      ],
      [
        depths(
          (s) =>
            sealWarning(s, {
              ...now,
              id: 1,
              radius: 140,
              startedAt: 9,
              at: 12,
            } as never),
          {},
          "seal",
        ),
        pool,
      ],
      [
        depths(
          (s) =>
            drawDive(
              s,
              hit("dive-bomb", { x: 300, y: 300, tx: 700, ty: 300 }, 0.5),
            ),
          {},
          "crown",
        ),
        trail,
      ],
    ] as const) {
      expect(left).toHaveLength(1);
      expect(left[0]).toBeLessThan(live);
    }
  });
  it("lands the dart in a crown at the end of its lane", () => {
    const { placed } = draw({}, (s) =>
      drawDive(s, {
        cast: cast("dive-bomb", { x: 300, y: 300, tx: 700, ty: 300 }),
        age: 0.5,
        landed: 9.5,
        kept: {},
      }),
    );
    const [crown] = named(placed, "crown");
    expect([crown.x, crown.y]).toEqual([700, 300]);
    expect(named(placed, "dart")).toHaveLength(0);
  });
});
describe("Bound Wicks", () => {
  const braziers = ASCENDANT_LUMIWICK.braziers.map((b) => ({
    ...b,
    litUntil: 0,
  }));
  it("ties two with one wick and three in a ring", () => {
    const [a, b, c] = braziers;
    expect(pairsOf([a, b])).toEqual([[a, b]]);
    expect(pairsOf([a, b, c])).toHaveLength(3);
  });
  it("runs from ring to ring, and sags between", () => {
    const [a, b] = [
      { x: 0, y: 0 },
      { x: 400, y: 0 },
    ];
    expect(along(a, b, 0).x).toBeCloseTo(E.brazierRadius + 4);
    expect(along(a, b, 0).y).toBeCloseTo(0);
    expect(along(a, b, 0.5).y).toBeGreaterThan(10);
  });
  it("burns in from both ends as the time goes, on Low too", () => {
    const flames = (time: number) =>
      named(
        pictured(true, { boss: "emberwing", raid: { braziers }, time }, (s) =>
          wicksWarning(s, {
            id: 1,
            braziers: [0, 1],
            startedAt: 6,
            at: 12,
          } as never),
        ),
        "flame",
      ).map((p) => p.x);
    const apart = ([a, b]: number[]) => Math.abs(a - b);
    expect(flames(7)).toHaveLength(2);
    expect(apart(flames(10))).toBeLessThan(apart(flames(7)));
  });
  it("pops over the whole circle of each bowl", () => {
    const { flat } = draw({ braziers }, (s) =>
      drawSnap(s, {
        cast: cast("bound-wicks", { radius: 110 }),
        warning: { braziers: [0, 2] } as never,
        age: 0.02,
        landed: 9.9,
        kept: {},
      }),
    );
    for (const i of [0, 2])
      expect(flat.circles).toContainEqual({
        x: braziers[i].x,
        y: braziers[i].y,
        r: 110,
      });
  });
  it("throws fire up out of each bowl as it pops, inside its reach, lower on Low and still", () => {
    const braziers = [
        { x: 400, y: 300 },
        { x: 0, y: 0 },
        { x: 1000, y: 500 },
      ],
      flames = (more: object, bound = [0, 2]) =>
        fireOf(
          draw(
            { braziers },
            (s) =>
              drawSnap(s, {
                cast: cast("bound-wicks", { radius: 110 }),
                warning: { braziers: bound } as never,
                age: 0.15,
                landed: 9.9,
                kept: {},
              }),
            more,
          ).placed,
        );
    const high = flames({});
    for (const i of [0, 2])
      expect(
        high.filter(
          (f) =>
            Math.hypot(f.x - braziers[i].x, f.y - braziers[i].y) < 110 + 60,
        ).length,
      ).toBeGreaterThan(3);
    const cover = (all: typeof high) => all.reduce((sum, f) => sum + f.area, 0);
    // Three bowls share what two have.
    expect(cover(flames({}, [0, 1, 2]))).toBeLessThan(cover(high));
    for (const look of [{ low: true }, { calm: true }]) {
      const light = cover(flames(look));
      expect(light).toBeGreaterThan(0);
      expect(light).toBeLessThan(cover(high) / 2);
    }
  });
  it("tears no more paper off three bowls than off two", () => {
    const scraps = (bound: number[], low: boolean) => {
      const kept: { scraps?: unknown[] } = {};
      draw(
        { braziers },
        (s) =>
          drawSnap(s, {
            cast: cast("bound-wicks", { radius: 110 }),
            warning: { braziers: bound } as never,
            age: 0.02,
            landed: 9.9,
            kept: kept as never,
          }),
        { low },
      );
      return kept.scraps!.length;
    };
    for (const low of [false, true])
      expect(scraps([0, 1, 2], low)).toBeLessThanOrEqual(
        scraps([0, 1], low) + 1,
      );
  });
});

// 28 Dec 2026: a new chapter opened a mound of paper under it; it is hot air now.
describe("a new chapter's hot air", () => {
  for (const low of [false, true])
    it(`stands behind it and fades in and out${low ? ", on Low" : ""}`, () => {
      const shown: number[] = [];
      for (let age = 0.05; age < 2; age += 1 / 60) {
        let behind = 0;
        const { placed } = draw(
            {},
            (s) => {
              behind = s.behindBoss();
              drawMoment(s, {
                kind: "chapter",
                age,
                landed: 10 - age,
                x: 800,
                y: 450,
                seed: 3,
              });
            },
            { low },
          ),
          air = placed.filter((p) => /^(updraft|streak)-/.test(p.frame));
        for (const { depth } of air) expect(depth).toBeCloseTo(behind, 6);
        shown.push(named(air, "updraft-")[0]?.alpha ?? 0);
        if (age > 0.7 && age < 1.4)
          expect(named(air, "streak-").length).toBeGreaterThan(low ? 2 : 8);
      }
      expect(Math.max(...shown)).toBeCloseTo(1);
      expect(shown[0]).toBe(0);
      expect(shown.at(-1)).toBe(0);
      shown
        .slice(1)
        .forEach((show, i) =>
          expect(Math.abs(show - shown[i])).toBeLessThan(0.15),
        );
    });
});
