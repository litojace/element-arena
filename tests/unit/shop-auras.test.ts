import { describe, expect, it, vi } from "vitest";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { cosmeticTier } from "../../packages/shared/src/cosmetic-tier";
import { convexPath } from "../../apps/client/src/graphics-render";
import { flips } from "./aura-picture";
import {
  AURAS,
  CARD_FLAT,
  drawAura,
  EARNED_AURAS,
  SHOP_AURAS,
} from "../../apps/client/src/skins/auras";
import { AURA_ROOM, type G } from "../../apps/client/src/skins/auras/aura-kit";
import {
  drawCollectionAura,
  drawCollectionAuraBase,
} from "../../apps/client/src/skins/collection-fx";
import {
  area,
  besideFaces,
  drawnBy,
  FLOORS,
  founderDrawnBy,
  HEADS,
  hidesFeet,
  layer,
  likeness,
  reach,
  silhouette,
  SNOUTS,
  type Drawn,
} from "./aura-shapes";
import { costMeter } from "./fx-cost";

/** Shapes an aura fills as convex that aren't. */
const notConvex = vi.hoisted(() => [] as string[]);
/** Where what goes round the fighter is drawn instead, while it is measured. */
const passers = vi.hoisted(() => ({ layer: undefined as G | undefined }));
vi.mock("../../apps/client/src/skins/auras/aura-kit", async (original) => {
  const kit =
    await original<
      typeof import("../../apps/client/src/skins/auras/aura-kit")
    >();
  return {
    ...kit,
    layerAt: (...at: Parameters<typeof kit.layerAt>) =>
      passers.layer ?? kit.layerAt(...at),
    shape: (...args: Parameters<typeof kit.shape>) => {
      const [, pts, color] = args;
      if (pts.length > 2 && !convexPath(pts as never, pts.length))
        notConvex.push(`${pts.length} corners, #${color.toString(16)}`);
      kit.shape(...args);
    },
  };
});

const IDS = Object.keys(AURAS);
/** Moments of three whole turns, on every floor. */
const moments = (step: number) =>
  FLOORS.flatMap((flat) =>
    Array.from({ length: Math.ceil(27_000 / step) }, (_, i) => ({
      flat,
      t: i * step,
    })),
  );

it("every aura the Shop sells has its own drawing", () => {
  const sold = LOOK_ITEMS.filter((i) => i.slot === "aura").map((i) => i.id);
  expect(sold.length).toBeGreaterThan(0);
  expect(Object.keys(SHOP_AURAS).sort()).toEqual(sold.sort());
});

it("no two auras share a silhouette, on any floor", () => {
  for (const flat of FLOORS) {
    const seen = [
      ...IDS.map((id) => ({
        id,
        cells: silhouette(drawnBy(id, { flat, t: 1200 })),
      })),
      { id: "founder", cells: silhouette(founderDrawnBy({ flat, t: 1200 })) },
    ];
    seen.forEach((a, i) => {
      expect(a.cells.size, `${a.id} is there`).toBeGreaterThan(30);
      for (const b of seen.slice(i + 1))
        expect(
          likeness(a.cells, b.cells),
          `${a.id} and ${b.id} at ${flat}`,
        ).toBeLessThan(0.9);
    });
  }
});

it("no lantern hangs from a chin: a gap to every champion's head, all round", () => {
  const GAP = 3,
    touching = new Set<string>();
  for (const on of moments(150))
    for (const { at, alpha } of drawnBy("festival-aura", on)) {
      // Its glow is only light.
      if (alpha < 0.6) continue;
      for (let i = 0; i < 6; i += 2) {
        const [x, up] = [at[i], -at[i + 1]];
        if (up < 30) continue; // Under every head.
        for (const { who, lowest } of HEADS)
          if (up > lowest(x) - GAP)
            touching.add(`${who}: ${up.toFixed(0)} up at ${x.toFixed(0)}`);
      }
    }
  expect([...touching]).toEqual([]);
});

/** Not a thing but light, which stands round the whole fighter. */
const LIGHT = ["borealis-aura"];
/** One piece all the way round (a ridge, rings, a pool, a fence, a wood, a
 *  dragon): close to the body it passes behind the jaw's lower edge, and reads
 *  as going on behind the fighter. Beside a face it is held by the next test. */
const RUNS_BEHIND = [
  "mountain-aura",
  "astral-aura",
  "tidal-aura",
  "trailblazer-aura",
  "season-aurora-aura",
  "season-ember-aura",
];
it.each(IDS.filter((id) => ![...LIGHT, ...RUNS_BEHIND].includes(id)))(
  "nothing of %s sticks out from behind a snout, on any floor",
  (id) => {
    const touching = new Set<string>();
    for (const on of moments(300))
      for (const { at, alpha } of drawnBy(id, on)) {
        // Its glow is only light.
        if (alpha < 0.6) continue;
        for (let i = 0; i < 6; i += 2) {
          const [x, up] = [at[i], -at[i + 1]];
          if (up < 30) continue; // Under every head.
          for (const { who, lowest } of SNOUTS)
            if (up > lowest(x))
              touching.add(`${who}: ${up.toFixed(0)} up at ${x.toFixed(0)}`);
        }
      }
    expect([...touching]).toEqual([]);
  },
  60_000,
);

it.each(Object.keys(EARNED_AURAS))(
  "nothing of %s stands beside a face, all round",
  (id) => {
    const beside = new Set<string>();
    for (const on of moments(300))
      for (const { front, at, alpha } of drawnBy(id, on)) {
        // In front it stays under the face (below), and a glow is only light.
        if (front || alpha < 0.6) continue;
        for (let i = 0; i < 6; i += 2) {
          const [x, up] = [at[i], -at[i + 1]];
          if (up < 30) continue; // Under every head.
          for (const who of besideFaces(x, up))
            beside.add(`${who}: ${up.toFixed(0)} up at ${x.toFixed(0)}`);
        }
      }
    expect([...beside]).toEqual([]);
  },
  60_000,
);

it("the doughnut is as thick on every floor", () => {
  // Where it reaches farthest to a side, the floor adds nothing to its height.
  const heights = FLOORS.map((flat) => {
    const corners = drawnBy("candy-aura", { flat })
      .filter((d) => d.alpha >= 1)
      .flatMap(({ at }) =>
        [0, 2, 4].map((i) => ({ x: at[i], up: -at[i + 1] })),
      );
    return corners.reduce((far, p) => (p.x > far.x ? p : far)).up;
  });
  for (const up of heights) expect(up).toBeCloseTo(heights[0], 0);
});

/** Each aura's shapes that aren't convex. Looked for before any test: a part
 *  that keeps its shape (still-part.ts) shows it only the first time. */
const CONCAVE = new Map(
  IDS.map((id) => {
    notConvex.length = 0;
    for (const on of moments(1700)) drawnBy(id, on);
    return [id, [...new Set(notConvex)]];
  }),
);

describe.each(IDS)("%s", (id) => {
  it("stays inside the team's ring, off the face, under the name", () => {
    const over: string[] = [];
    for (const on of moments(150)) {
      const drawn = drawnBy(id, on),
        { side, up } = reach(drawn);
      if (side > AURA_ROOM.side || up > AURA_ROOM.up)
        over.push(`${side} to a side, ${up} up at ${on.t} ms`);
      for (const { front, at, alpha } of drawn)
        for (let i = 0; i < 6; i += 2)
          if (
            front &&
            alpha > 0.05 &&
            Math.abs(at[i]) < AURA_ROOM.face.side &&
            -at[i + 1] > AURA_ROOM.face.up
          )
            over.push(`on the face at ${on.t} ms, floor ${on.flat}`);
    }
    expect(over).toEqual([]);
  });

  it("leaves the feet to be seen, on every floor", () => {
    // The menus' floor lies so flat that the front of a ring is at the toes.
    // Sprinkle's wearer stands in the doughnut, up to the ankles.
    const most = id === "candy-aura" ? 0.6 : 0.3;
    const over = moments(150)
      .map((on) => ({ ...on, hidden: hidesFeet(drawnBy(id, on)) }))
      .filter(({ hidden }) => hidden > most);
    expect(over).toEqual([]);
  });

  it("is as large in the menus, on the Plaza and in a match", () => {
    /** The sides of each triangle of what goes round: its size and shape. */
    const sides = (flat: number, t: number) => {
      const drawn: Drawn[] = [];
      passers.layer = layer(true, drawn);
      drawnBy(id, { flat, t });
      passers.layer = undefined;
      return (
        drawn
          // The light it throws lies on the floor.
          .filter((d) => d.alpha >= 0.3)
          .flatMap(({ at: [ax, ay, bx, by, cx, cy] }) => [
            bx - ax,
            by - ay,
            cx - ax,
            cy - ay,
          ])
      );
    };
    for (let t = 0; t < 9000; t += 450) {
      const [menus, ...others] = FLOORS.map((flat) => sides(flat, t));
      for (const other of others) {
        expect(other.length).toBe(menus.length);
        const off = Math.max(0, ...other.map((v, i) => Math.abs(v - menus[i])));
        expect(off, `at ${t} ms`).toBeLessThan(0.001);
      }
    }
  });

  it("passes behind the fighter and in front of it", () => {
    const layers = new Set(drawnBy(id, { t: 1200 }).map((d) => d.front));
    expect(layers.size).toBe(2);
  });

  it("is drawn whole on one layer, for a fighter that has no front one", () => {
    const [both, back]: Drawn[][] = [[], []];
    const at = (g: G, front?: G) =>
      drawCollectionAura(g, id, 0, 0, 1200, false, front, 0.65);
    at(layer(false, both), layer(true, both));
    at(layer(false, back));
    expect(back).toHaveLength(both.length);
  });

  it("fits its card", () => {
    const { card } = AURAS[id],
      far = { side: 0, up: 0, down: 0 };
    for (let t = 0; t < 27_000; t += 150) {
      const now = reach(drawnBy(id, { flat: CARD_FLAT, t }));
      for (const way of ["side", "up", "down"] as const)
        far[way] = Math.max(far[way], now[way]);
    }
    for (const way of ["side", "up", "down"] as const) {
      // Whole, and as large as it can be.
      expect(far[way], way).toBeLessThan(card[way] + 1);
      expect(far[way], way).toBeGreaterThan(card[way] - 4);
    }
  });

  it("never blinks: nothing appears or goes from one frame to the next", () => {
    const ink = (t: number) =>
      drawnBy(id, { t, flat: 0.65 }).reduce(
        (sum, d) => sum + area(d) * d.alpha,
        0,
      );
    let last = ink(0);
    for (let t = 16; t < 20_000; t += 16) {
      const now = ink(t);
      // Under a spot 5 units across, of the thousands an aura covers.
      expect(Math.abs(now - last), `at ${t} ms`).toBeLessThan(20);
      last = now;
    }
  });

  // Long enough for a piece of every aura to pass the side and the front.
  // Over a whole turn of 9 s all are clean but for one moment, which was looked
  // at and is no flip: Snowflake (winter-aura) at 8868 ms on 0.65, a small flake
  // spinning, whose edges move by less than a pixel.
  it.each([0.2, 0.65])(
    "never flips: on a floor of %s what changes, moves there",
    (flat) => expect(flips(id, flat, 1200)).toEqual([]),
    60_000,
  );

  it("moves, and stands still under Reduce motion, whole", () => {
    const at = (now: number, reduced = true) => {
      const calls: string[] = [];
      const g: unknown = new Proxy(
        {},
        {
          get: (_, name) =>
            name === "scene"
              ? undefined
              : (...args: unknown[]) => {
                  calls.push(`${String(name)} ${JSON.stringify(args)}`);
                  return g;
                },
        },
      );
      drawCollectionAuraBase(g as never, id, 0, 0, now, reduced);
      return calls;
    };
    expect(at(1800, false)).not.toEqual(at(1000, false));
    expect(at(4321)).toEqual(at(0));
    expect(
      likeness(
        silhouette(drawnBy(id, { reduced: true })),
        silhouette(drawnBy(id)),
      ),
    ).toBeGreaterThan(0.9);
  });

  it("keeps its object on Low, for no more than on High", () => {
    const [low, high] = [false, true].map((lavish) =>
      drawnBy(id, { lavish, t: 1200 }),
    );
    expect(likeness(silhouette(low), silhouette(high))).toBeGreaterThan(0.8);
    expect(low.length).toBeLessThanOrEqual(high.length);
  });

  it("stays within its rarity's cost", () => {
    // What was measured to take no longer than the heaviest aura of its
    // rarity did before the redraw (docs/shop-auras.md, "What it costs").
    // `work` is what those timings came down to over all 13: how long its
    // triangles' edges are, and each triangle as much as 14 units of edge.
    // The Legendary ones are just above the Ember aura (27,633), the heaviest:
    // six on High took 3.13 ± 0.22 ms a frame, the old Nightmote 3.25 ± 0.20,
    // taking turns on a cloud container (4 cores, 2.1 GHz, drawn on the CPU;
    // 23 Dec 2026). Time a heavier one like that before raising a limit.
    const most = {
      rare: { triangles: 850, area: 18_500, work: 26_000 },
      epic: { triangles: 520, area: 15_000, work: 19_500 },
      legendary: { triangles: 750, area: 18_000, work: 28_000 },
      mythic: { triangles: 800, area: 24_000, work: 27_500 },
    }[cosmeticTier(id) as "rare" | "epic" | "legendary" | "mythic"];
    for (let t = 0; t < 9000; t += 900) {
      const { g, cost } = costMeter();
      drawAura(id, {
        back: g as never,
        front: g as never,
        x: 0,
        y: 0,
        t,
        reduced: false,
        flat: 0.65,
        lavish: true,
      });
      expect(cost.triangles).toBeLessThanOrEqual(most.triangles);
      expect(cost.area).toBeLessThanOrEqual(most.area);
      expect(cost.edges + 14 * cost.triangles).toBeLessThanOrEqual(most.work);
      expect(cost.cut, "corners of shapes cut up in a frame").toBe(0);
    }
  });

  it("fills only convex shapes: a match cuts them up without asking", () => {
    expect(CONCAVE.get(id)).toEqual([]);
  });
});
