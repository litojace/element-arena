import { describe, expect, it } from "vitest";
import {
  ARENAS,
  ARENA_ROTATION,
  CORNER_GOALS,
  PVP_SPAWNS,
  inHazard,
  wallsAt,
  type MatchMode,
  type Rect,
  type Vec,
} from "@arena/shared";
import {
  MIN_APART,
  fallbackPoint,
  planSpawns,
  rushGoalsFor,
} from "../../apps/server/src/spawns";

/** A small seeded generator (tests repeat exactly). */
const lcg = (seed: number) => {
  // Mixed, so neighbouring seeds don't start on near-equal draws.
  let s = Math.imul(seed, 2654435761) >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 2 ** 32;
};
const SEEDS = Array.from({ length: 200 }, (_, i) => i + 1);
const layout = ARENAS.classic;
const plan = (mode: MatchMode, sides: number[], seed: number) =>
  planSpawns(
    PVP_SPAWNS,
    layout,
    mode,
    sides.map((side, i) => ({ id: `p${i}`, side })),
    lcg(seed),
  );
const spot = (p: ReturnType<typeof plan>, i: number) => p.spots.get(`p${i}`)!;
const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const inside = (v: Vec, r: Rect) =>
  v.x >= r.x && v.x <= r.x + r.w && v.y >= r.y && v.y <= r.y + r.h;
const near = (v: Vec, z: Rect) => inside(v, z) || dist(v, fallbackPoint(z)) < 1;
const cornerOf = (v: Vec) => PVP_SPAWNS.corners.findIndex((z) => near(v, z));

describe("smart spawns", () => {
  it("duel: each about the old start of its side, side 0 on the left", () => {
    // Corners let a melee fighter pin the other in one at once: Pangrove
    // won 67% against Hard bots from corners, 56% from here, as before the
    // courts; a wider area still moved Wombolder 6 points
    // (scripts/balance/round-robin.ts, 4 Dec).
    const [left, right] = PVP_SPAWNS.duel;
    const ys = new Set<number>();
    for (const seed of SEEDS) {
      const p = plan("duel", [0, 1], seed);
      const a = spot(p, 0),
        b = spot(p, 1);
      expect(near(a, left)).toBe(true);
      expect(near(b, right)).toBe(true);
      expect(dist(a, b)).toBeGreaterThanOrEqual(MIN_APART.duel);
      ys.add(Math.round(a.y / 40));
    }
    // Not one fixed spot: the start moves about its area.
    expect(ys.size).toBeGreaterThan(2);
    // Centred on the fixed starts before the courts: (260, 450) and (1340, 450).
    expect(left.x + left.w / 2).toBe(250);
    expect(left.y + left.h / 2).toBe(450);
  });
  it("2v2: each team on its own side, one partner about each old start", () => {
    // Partners start a lane apart as before the courts (y 330 and 570):
    // from the corners, twice as far, Sunbara lost 11 points in 2v2
    // (scripts/balance/teams-worker.ts, 4 Dec).
    for (const seed of SEEDS) {
      const p = plan("teams", [0, 1, 0, 1], seed);
      const [b1, r1, b2, r2] = [0, 1, 2, 3].map((i) => spot(p, i));
      expect(b1.x < 800 && b2.x < 800).toBe(true);
      expect(r1.x > 800 && r2.x > 800).toBe(true);
      expect(b1.y < 450 !== b2.y < 450).toBe(true);
      expect(r1.y < 450 !== r2.y < 450).toBe(true);
      for (const v of [b1, r1, b2, r2])
        expect(PVP_SPAWNS.teams.some((z) => near(v, z))).toBe(true);
    }
    expect(PVP_SPAWNS.teams.map((z) => z.y + z.h / 2)).toEqual([
      330, 330, 570, 570,
    ]);
  });
  it("2v2 with one fighter left on a side: still on its own side", () => {
    for (const seed of SEEDS) {
      const p = plan("teams", [0, 1, 1], seed);
      expect(spot(p, 0).x).toBeLessThan(800);
      expect(spot(p, 1).x).toBeGreaterThan(800);
      expect(spot(p, 2).x).toBeGreaterThan(800);
    }
  });
  it("ffa 4: every corner used once", () => {
    for (const seed of SEEDS) {
      const p = plan("ffa", [0, 1, 2, 3], seed);
      expect(new Set([0, 1, 2, 3].map((i) => cornerOf(spot(p, i)))).size).toBe(
        4,
      );
    }
  });
  it("ffa corners sit about the old corner starts", () => {
    // Deeper in the corners, a 4-player free-for-all moved several
    // champions 6 to 9 points against Hard bots (ffa-worker.ts, 4 Dec).
    expect(
      PVP_SPAWNS.corners.map((z) => [z.x + z.w / 2, z.y + z.h / 2]),
    ).toEqual([
      [260, 250],
      [1340, 250],
      [1340, 650],
      [260, 650],
    ]);
  });
  it("ffa spots spread about the old starts, not pushed out to the zone's edge", () => {
    // Corners on one side are 400 apart. A wider minimum gap sent 26-40% of
    // fighters to the zone's outer corner and moved champions up to 10
    // points against Hard bots (ffa-worker.ts, 4 Dec).
    for (const sides of [
      [0, 1, 2],
      [0, 1, 2, 3],
    ]) {
      let fallbacks = 0,
        gap = 0,
        pairs = 0;
      for (const seed of SEEDS) {
        const p = plan("ffa", sides, seed);
        const spots = sides.map((_, i) => spot(p, i));
        for (const v of spots)
          // A fallback lands exactly on the point; a draw only near it.
          if (
            PVP_SPAWNS.corners.some((z) => {
              const f = fallbackPoint(z);
              return f.x === v.x && f.y === v.y;
            })
          )
            fallbacks++;
        for (let a = 0; a < spots.length; a++)
          for (let b = a + 1; b < spots.length; b++)
            if (Math.abs(spots[a].x - spots[b].x) < 300) {
              gap += Math.abs(spots[a].y - spots[b].y);
              pairs++;
            }
      }
      expect(fallbacks).toBe(0);
      expect(gap / pairs).toBeGreaterThan(380);
      expect(gap / pairs).toBeLessThan(420);
    }
  });
  it("ffa 3: three distinct corners, and the empty one varies", () => {
    const empty = new Set<number>();
    for (const seed of SEEDS) {
      const p = plan("ffa", [0, 1, 2], seed);
      const used = new Set([0, 1, 2].map((i) => cornerOf(spot(p, i))));
      expect(used.size).toBe(3);
      empty.add([0, 1, 2, 3].find((c) => !used.has(c))!);
    }
    expect(empty.size).toBe(4);
  });
  it("ffa 2: a diagonal pair", () => {
    for (const seed of SEEDS) {
      const p = plan("ffa", [0, 1], seed);
      expect(Math.abs(cornerOf(spot(p, 0)) - cornerOf(spot(p, 1)))).toBe(2);
    }
  });
  it("ffa goals follow the corners", () => {
    for (const seed of SEEDS) {
      const p = plan("ffa", [0, 1, 2, 3], seed);
      const goals = rushGoalsFor("ffa", p);
      for (let side = 0; side < 4; side++)
        expect(goals[side]).toEqual(CORNER_GOALS[p.corners.get(side)!]);
    }
    expect(rushGoalsFor("duel", plan("duel", [0, 1], 1))).toEqual([
      { x: 110, y: 450 },
      { x: 1490, y: 450 },
    ]);
  });
  it("zones are clear of walls and hazards on every court", () => {
    const clear = 30;
    const random = lcg(7);
    for (const id of ARENA_ROTATION) {
      const def = ARENAS[id];
      const zones = def.spawns!;
      expect(zones).toBeDefined();
      const points: Vec[] = [
        ...zones.corners,
        ...zones.duel,
        ...zones.teams,
      ].flatMap((z) => [
        { x: z.x, y: z.y },
        { x: z.x + z.w, y: z.y },
        { x: z.x, y: z.y + z.h },
        { x: z.x + z.w, y: z.y + z.h },
        fallbackPoint(z),
        ...Array.from({ length: 125 }, () => ({
          x: z.x + random() * z.w,
          y: z.y + random() * z.h,
        })),
      ]);
      const walls = [...wallsAt(def, 0), ...wallsAt(def, 1e6)];
      for (const v of points) {
        for (const w of walls) {
          const dx = Math.max(w.x - v.x, 0, v.x - (w.x + w.w)),
            dy = Math.max(w.y - v.y, 0, v.y - (w.y + w.h));
          expect(Math.hypot(dx, dy), `${id} wall`).toBeGreaterThanOrEqual(
            clear,
          );
        }
        // By the hazard's own shape: a band or rail is a strip, not a
        // circle of its half-length.
        for (const h of def.hazards)
          expect(inHazard(h, v.x, v.y, clear), `${id} hazard`).toBe(false);
        expect(
          v.x >= clear &&
            v.x <= 1600 - clear &&
            v.y >= clear &&
            v.y <= 900 - clear,
        ).toBe(true);
      }
    }
  });
  it("zones are half-turn symmetric about the court's middle", () => {
    const turn = (z: Rect): Rect => ({
      x: 1600 - z.x - z.w,
      y: 900 - z.y - z.h,
      w: z.w,
      h: z.h,
    });
    for (const list of [PVP_SPAWNS.corners, PVP_SPAWNS.teams]) {
      expect(turn(list[0])).toEqual(list[2]);
      expect(turn(list[1])).toEqual(list[3]);
    }
    expect(turn(PVP_SPAWNS.duel[0])).toEqual(PVP_SPAWNS.duel[1]);
  });
});
