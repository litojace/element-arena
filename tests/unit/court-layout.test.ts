import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ARENAS,
  ARENA_ROTATION,
  LEGACY_ARENAS,
  arenaInfo,
  layoutOf,
  wallsAt,
  CORNER_GOALS,
  ORB_SPOTS,
  RING,
  RULES,
  rushGoals,
  type CourtLayout,
  type Rect,
} from "@arena/shared";

describe("court layouts", () => {
  it("falls back to Classic for a court this build doesn't know", () => {
    expect(layoutOf({ arena: "neon-rooftop" as never })).toBe(ARENAS.classic);
    expect(layoutOf({})).toBe(ARENAS.classic);
  });
  it("names an arena this build doesn't know as Classic, never throwing", () => {
    expect(arenaInfo("neon-rooftop")).toBe(ARENAS.classic);
    expect(arenaInfo(undefined)).toBe(ARENAS.classic);
    expect(arenaInfo("toString")).toBe(ARENAS.classic);
    expect(arenaInfo("tide-pools")).toBe(ARENAS["tide-pools"]);
  });
  it("prefers the layout the server sent", () => {
    const sent: CourtLayout = {
      obstacles: [{ x: 1, y: 2, w: 3, h: 4 }],
      hazards: [],
    };
    expect(layoutOf({ arena: "classic", court: sent })).toBe(sent);
  });
  it("raises and sinks the shifting wall from a layout", () => {
    const ruins = ARENAS["shifting-ruins"];
    expect(wallsAt(ruins, 0)).toHaveLength(ruins.obstacles.length + 1);
    expect(wallsAt(ruins, 8)).toHaveLength(ruins.obstacles.length);
    expect(wallsAt(ruins, 0)).toBe(wallsAt(ruins, 0.5));
  });
  it("keeps today's four courts as the legacy set, frozen and unshared", () => {
    for (const id of ARENA_ROTATION) {
      const legacy = LEGACY_ARENAS[id as keyof typeof LEGACY_ARENAS];
      const { obstacles, shifting, hazards } = ARENAS[id];
      // The redesign moved every court's cover: the legacy set keeps the old.
      expect(legacy).not.toEqual({ obstacles, shifting, hazards });
      expect(legacy.obstacles).not.toBe(ARENAS[id].obstacles);
    }
    expect(Object.isFrozen(LEGACY_ARENAS.classic.obstacles)).toBe(true);
    expect(Object.isFrozen(LEGACY_ARENAS.classic.obstacles[0])).toBe(true);
  });
  it("writes the legacy courts out as data, never copied from today's courts", () => {
    // Copied from ARENAS, they would follow a redesign of the courts, and old
    // builds would meet walls they can't see (review, 4 Dec).
    const src = readFileSync(
      new URL("../../packages/shared/src/legacy-courts.ts", import.meta.url),
      "utf8",
    );
    const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
    expect(code).not.toMatch(
      /(?<![\w"])(ARENAS|OBSTACLES|PILLARS|CENTRE|vent)(?![\w"])/,
    );
    expect(src).not.toMatch(/^import (?!type )/m);
  });
});

/*
 * The redesigned courts' rules (docs/superpowers/specs/2026-12-04-pvp-courts-
 * redesign-design.md, "The courts"): fair from either side, every spot
 * reachable, the goals and the ring's middle usable.
 */
describe("the redesigned courts", () => {
  const turned = (r: Rect): Rect => ({
    x: 1600 - r.x - r.w,
    y: 900 - r.y - r.h,
    w: r.w,
    h: r.h,
  });
  const same = (a: Rect, b: Rect) =>
    a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
  const allWalls = (id: (typeof ARENA_ROTATION)[number]) => {
    const a = ARENAS[id];
    return a.shifting ? [...a.obstacles, a.shifting.rect] : a.obstacles;
  };
  const gap = (x: number, y: number, w: Rect) =>
    Math.hypot(
      Math.max(w.x - x, 0, x - (w.x + w.w)),
      Math.max(w.y - y, 0, y - (w.y + w.h)),
    );

  // Practice and rooms with an old build start fighters on fixed spots
  // (simulation.ts: duel and 2v2 sides, the free-for-all corners).
  const FIXED_SPOTS = [
    [260, 450],
    [1340, 450],
    [260, 330],
    [260, 570],
    [1340, 330],
    [1340, 570],
    [260, 250],
    [1340, 650],
    [1340, 250],
    [260, 650],
  ] as const;
  for (const id of ARENA_ROTATION)
    it(`${id}: the fixed starting spots are clear of every block and hazard`, () => {
      for (const [x, y] of FIXED_SPOTS) {
        for (const w of allWalls(id))
          expect(
            gap(x, y, w),
            `${x},${y} by ${JSON.stringify(w)}`,
          ).toBeGreaterThan(RULES.radius + 20);
        for (const h of ARENAS[id].hazards)
          expect(
            Math.hypot(x - h.x, y - h.y),
            `${x},${y} by ${h.kind}`,
          ).toBeGreaterThan(h.radius + RULES.radius);
      }
    });

  for (const id of ARENA_ROTATION) {
    it(`${id}: every block and hazard has its half-turn twin`, () => {
      const walls = allWalls(id);
      for (const w of walls)
        expect(
          walls.some((o) => same(o, turned(w))),
          JSON.stringify(w),
        ).toBe(true);
      for (const h of ARENAS[id].hazards)
        expect(
          ARENAS[id].hazards.some(
            (o) =>
              o.x === 1600 - h.x &&
              o.y === 900 - h.y &&
              o.radius === h.radius &&
              o.kind === h.kind,
          ),
        ).toBe(true);
    });
    it(`${id}: blocks sit inside the court and apart from each other`, () => {
      const walls = allWalls(id);
      for (const w of walls) {
        expect(w.x).toBeGreaterThanOrEqual(0);
        expect(w.y).toBeGreaterThanOrEqual(0);
        expect(w.x + w.w).toBeLessThanOrEqual(RULES.width);
        expect(w.y + w.h).toBeLessThanOrEqual(RULES.height);
      }
      // Touching is fine (an L of two rects); overlapping is a mistake.
      for (let i = 0; i < walls.length; i++)
        for (let j = i + 1; j < walls.length; j++) {
          const a = walls[i],
            b = walls[j];
          const overlap =
            a.x < b.x + b.w &&
            b.x < a.x + a.w &&
            a.y < b.y + b.h &&
            b.y < a.y + a.h;
          expect(overlap, `${i} and ${j}`).toBe(false);
        }
    });
    it(`${id}: the Orb Rush goals stand clear of blocks and hazards`, () => {
      for (const g of [...rushGoals("duel"), ...CORNER_GOALS]) {
        for (const w of allWalls(id))
          expect(gap(g.x, g.y, w)).toBeGreaterThan(90);
        for (const h of ARENAS[id].hazards)
          expect(Math.hypot(g.x - h.x, g.y - h.y)).toBeGreaterThan(
            h.radius + 60,
          );
      }
    });
    it(`${id}: health and energy orbs appear in the open, a half-turn pair`, () => {
      const spots = ARENAS[id].orbs ?? ORB_SPOTS;
      expect(spots.length).toBe(2);
      // Each side's orb is the other's turned about the middle, and both are
      // the same distance from the two sides' start areas (x = 800).
      for (const s of spots) {
        expect(spots.some((o) => o.x === 1600 - s.x && o.y === 900 - s.y)).toBe(
          true,
        );
        expect(s.x).toBe(800);
        // Room for a fighter between the orb and any block (none sits in one).
        for (const w of allWalls(id))
          expect(gap(s.x, s.y, w), JSON.stringify(w)).toBeGreaterThan(
            RULES.radius * 2,
          );
        // Not on a hazard: picking it up never means standing in one.
        for (const h of ARENAS[id].hazards)
          expect(Math.hypot(s.x - h.x, s.y - h.y), h.kind).toBeGreaterThan(
            h.radius + RULES.orbRadius,
          );
      }
    });
    it(`${id}: there is room to stand in the ring at its smallest`, () => {
      // Spots inside the last ring a fighter fits in, clear of every block.
      let free = 0;
      for (
        let y = RING.y - RING.minRadius;
        y <= RING.y + RING.minRadius;
        y += 10
      )
        for (
          let x = RING.x - RING.minRadius;
          x <= RING.x + RING.minRadius;
          x += 10
        )
          if (
            Math.hypot(x - RING.x, y - RING.y) <=
              RING.minRadius - RULES.radius &&
            allWalls(id).every((w) => gap(x, y, w) >= RULES.radius)
          )
            free++;
      // Over half of the smallest ring stays open.
      const all = Math.PI * ((RING.minRadius - RULES.radius) / 10) ** 2;
      expect(free / all).toBeGreaterThan(0.5);
    });
    it(`${id}: every open spot can be walked to`, () => {
      // A fighter-sized flood fill over a 10-unit grid, the shifting wall up.
      const step = 10,
        cols = RULES.width / step,
        rows = RULES.height / step;
      const open = (cx: number, cy: number) => {
        const x = cx * step + step / 2,
          y = cy * step + step / 2;
        return (
          x >= RULES.radius &&
          y >= RULES.radius &&
          x <= RULES.width - RULES.radius &&
          y <= RULES.height - RULES.radius &&
          allWalls(id).every((w) => gap(x, y, w) >= RULES.radius)
        );
      };
      const seen = new Set<number>();
      const start = [Math.floor(250 / step), Math.floor(450 / step)];
      const queue = [start];
      seen.add(start[1] * cols + start[0]);
      while (queue.length) {
        const [cx, cy] = queue.pop()!;
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = cx + dx,
            ny = cy + dy,
            k = ny * cols + nx;
          if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || seen.has(k))
            continue;
          if (!open(nx, ny)) continue;
          seen.add(k);
          queue.push([nx, ny]);
        }
      }
      let total = 0;
      for (let cy = 0; cy < rows; cy++)
        for (let cx = 0; cx < cols; cx++) if (open(cx, cy)) total++;
      expect(seen.size).toBe(total);
    });
  }
});
