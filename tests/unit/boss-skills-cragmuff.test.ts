// Cragmuff's second round: each attack ends its own way, and none of them
// hides who it hit.
import { describe, expect, it } from "vitest";
import {
  drawCairn,
  drawPlatesLift,
} from "../../apps/client/src/boss-skills/cragmuff/armor";
import { drawCharge } from "../../apps/client/src/boss-skills/cragmuff/charge";
import { drawDebris } from "../../apps/client/src/boss-skills/cragmuff/debris";
import {
  columnsIn,
  drawEruption,
} from "../../apps/client/src/boss-skills/cragmuff/eruption";
import {
  brokenUnder,
  drawMeteor,
} from "../../apps/client/src/boss-skills/cragmuff/meteor";
import {
  bouldersOf,
  drawVolley,
  reachOf,
} from "../../apps/client/src/boss-skills/cragmuff/volley";
import {
  drawRing,
  REACH,
} from "../../apps/client/src/boss-skills/cragmuff/ring";
import type { Landing } from "../../apps/client/src/boss-skills/kit/landings";
import { pictureOf } from "../../apps/client/src/boss-skills/kit/sheets";
import {
  RIG_OVER,
  type Stage,
} from "../../apps/client/src/boss-skills/kit/stage";
import { CRAGMUFF_FEET } from "../../apps/client/src/boss-cragmuff";
import { closingSpikes } from "../../apps/client/src/grumble-attack-fx";
import { OBSTACLES } from "@arena/shared";
import { GRUMBLECRAG } from "../../packages/shared/src/raid";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { cast, depthAt, type Flat, pictured } from "./boss-skills-stage";

const kindsAt = (
  draw: (stage: Stage, hit: never) => void,
  kind: "debris" | "eruption" | "share" | "volley",
  age: number,
) =>
  new Set(
    pictured(false, {}, (stage) =>
      draw(stage, {
        key: "7",
        cast: cast(kind, { radius: 110, tx: 300, spread: 0.45 }),
        age,
        kept: {},
      } as never),
    ).map((p) => p.frame!.replace(/-\d+$/, "")),
  );

describe("each of Cragmuff's attacks ends its own way", () => {
  it.each([
    ["volley", drawVolley, "sunk"],
    ["debris", drawDebris, "block"],
    ["eruption", drawEruption, "basalt"],
    ["share", drawMeteor, "split"],
  ] as const)("%s", (kind, draw, object) => {
    const seen = kindsAt(draw, kind, 0.55);
    expect(seen).toContain(object);
    // The wreath of dust is the new chapter's alone.
    for (const other of ["sunk", "block", "basalt", "split", "slab"])
      if (other !== object) expect(seen).not.toContain(other);
  });
});

/** Every pillar broken: the whole cone is open. */
const DOWN = OBSTACLES.map(() => ({ broken: true }));
it("the volley's rocks lie inside its cone", () => {
  for (const low of [false, true])
    for (let id = 1; id < 40; id++)
      for (const p of pictured(low, { pillars: DOWN }, (stage) =>
        drawVolley(stage, {
          key: "7",
          cast: cast("volley", {
            id,
            x: 800,
            y: 450,
            tx: 300,
            ty: 450,
            radius: 560,
            spread: 0.45,
          }),
          age: 0.6,
          kept: {},
        } as never),
      ))
        if (p.frame!.startsWith("sunk")) {
          expect(Math.hypot(p.x - 800, p.y - 450)).toBeLessThanOrEqual(560);
          // Over its edge by less than half of a rock.
          const off = Math.abs(Math.atan2(p.y - 450, 800 - p.x)) - 0.45;
          expect(Math.hypot(p.x - 800, p.y - 450) * Math.sin(off)).toBeLessThan(
            24,
          );
        }
});

it("the volley's rocks sink and dull, so none is taken for a pillar's cover", () => {
  const rocks = (age: number) =>
    pictured(false, { pillars: DOWN }, (stage) =>
      drawVolley(stage, {
        key: "7",
        cast: cast("volley", { x: 800, tx: 300, radius: 560, spread: 0.45 }),
        age,
        kept: {},
      } as never),
    ).filter((p) => p.frame!.startsWith("sunk"));
  const struck = rocks(0.25),
    settled = rocks(1.2);
  expect(settled).toHaveLength(struck.length);
  settled.forEach((rock, i) => {
    expect(rock.scaleY / struck[i].scaleY).toBeLessThan(0.6);
    expect(rock.tint).not.toBe(0xffffff);
  });
});

it("the volley marks no floor that a pillar shelters", () => {
  const cone = { x: 1000, y: 450, tx: 500, ty: 450, radius: 560, spread: 0.45 };
  let sheltered = 0;
  for (let age = 0.05; age < 0.5; age += 0.05) {
    const flat = { circles: [], boxes: [], shapes: [] } as Flat,
      standing = OBSTACLES.map(() => ({})),
      kept = { boulders: [], craters: [], stones: [] };
    let reach: number[] = [];
    pictured(false, { flat, pillars: standing }, (stage) => {
      const w = { ...cast("volley", cone), id: 3 };
      reach = reachOf(stage, w);
      drawVolley(stage, { key: "3", cast: w, age, kept } as never);
    });
    sheltered = reach.filter((r) => r < cone.radius).length;
    expect(flat.shapes!.length).toBeGreaterThan(4);
    for (const p of flat.shapes!.flat()) {
      const across = Math.atan2(p.y - 450, 1000 - p.x) / -cone.spread,
        ray = ((across + 1) / 2) * (reach.length - 1),
        near = [Math.floor(ray), Math.ceil(ray)].map((i) => reach[i] ?? 0);
      expect(Math.hypot(p.x - 1000, p.y - 450)).toBeLessThanOrEqual(
        Math.max(...near) + 1,
      );
    }
  }
  expect(sheltered).toBeGreaterThan(3);
});

it("the basalt is never above the feet of who stands in its middle", () => {
  for (const low of [false, true])
    for (let id = 1; id < 30; id++) {
      const at = { ...cast("eruption", { x: 0, y: 0, radius: 100 }), id };
      for (const c of columnsIn(low, { cast: at } as Landing, id * 17)) {
        // The middle is pale floor, so a dark raider shows on it.
        expect(Math.hypot(c.x, c.y) - 38 * c.scale).toBeGreaterThan(24);
        // What is behind the raider hides nothing of them.
        if (c.y <= WORLD_ART.fighterFeet) continue;
        if (Math.abs(c.x) > 24 + 38 * c.scale) continue;
        const [, , , , , ay, density] = pictureOf(
          "grumblecrag",
          c.picture,
        ).cell;
        expect(c.y - (ay / density) * c.scale).toBeGreaterThan(0);
        // And it breaks nothing past what it hits.
        expect(Math.hypot(c.x, c.y) + 38 * c.scale).toBeLessThan(100);
      }
    }
});

describe("the closing ring", () => {
  const MIDDLE = { x: 800, y: 450 };
  /** Every tooth of it: where it stands, and which way it points. */
  const teeth = (radius: number, low: boolean, time: number) =>
    pictured(low, { boss: "grumblecrag", time }, (stage) =>
      drawRing(stage, radius),
    ).map((p) => ({
      ...p,
      way: Number(p.frame.split("-")[1]),
      scale: p.scaleX * pictureOf("grumblecrag", p.frame).cell[6],
    }));
  it.each([
    ["High", false],
    ["Low", true],
  ])(
    "is a jaw on %s: its teeth all point in, and none passes the line",
    (_, low) => {
      for (const radius of [240, 360])
        for (let time = 10; time < 12; time += 0.1) {
          const all = teeth(radius, low, time);
          expect(all.length).toBeGreaterThan(5);
          for (const { x, y, way, scale } of all) {
            const far = Math.hypot(x - MIDDLE.x, y - MIDDLE.y),
              turn = (way / REACH.length) * 2 * Math.PI,
              inward =
                (Math.cos(turn) * (MIDDLE.x - x) -
                  Math.sin(turn) * (MIDDLE.y - y)) /
                far;
            expect(inward).toBeGreaterThan(Math.cos(Math.PI / 8) - 0.01);
            expect(far - REACH[way] * scale).toBeGreaterThanOrEqual(
              radius - 0.1,
            );
          }
        }
    },
  );
  it("stands behind the boss wherever a root is further up than its feet", () => {
    const body = depthAt(450) + RIG_OVER;
    let behind = 0;
    for (let radius = 0; radius <= 200; radius += 5)
      for (const { y, depth } of teeth(radius, false, 10)) {
        const above = y < 450 + CRAGMUFF_FEET;
        expect(depth! < body, `a root at ${y}`).toBe(above);
        if (above && y > 450) behind++;
      }
    // Some between its middle and its feet, where the two could be mixed up.
    expect(behind).toBeGreaterThan(10);
  });
  it("keeps today's crystals under the boss the same way", () => {
    const floor: number[] = [],
      over: number[] = [],
      // A crystal's outline is drawn round its foot, its lowest point.
      layer = (feet: number[]) => {
        const pen: object = new Proxy(
          {},
          {
            get: (_, name) => (points: { y: number }[]) => {
              if (name === "fillPoints")
                feet.push(Math.max(...points.map((p) => p.y)));
              return pen;
            },
          },
        );
        return pen;
      };
    closingSpikes(
      { floorSolid: layer(floor), solid: layer(over) } as never,
      { x: 800, y: 450 } as never,
      200,
      false,
    );
    expect(floor.length).toBeGreaterThan(0);
    expect(over.length).toBeGreaterThan(0);
    // (A leaning crystal's base dips a few px under its foot.)
    expect(Math.max(...floor)).toBeLessThan(450 + CRAGMUFF_FEET + 4);
    expect(Math.min(...over)).toBeGreaterThan(450 + CRAGMUFF_FEET - 26);
  });
});

describe("its armor", () => {
  const plates = (age: number) =>
    pictured(false, {}, (stage) =>
      drawPlatesLift(stage, { x: 800, y: 480 }, age, 0.62, 3),
    );
  it("lifts all round it and is back by the beat", () => {
    expect(plates(0.4)).toHaveLength(8);
    expect(new Set(plates(0.4).map((p) => p.frame)).size).toBe(6);
    expect(plates(0.62)).toHaveLength(0);
  });
  it("falls plate by plate into a cairn, and stays down", () => {
    const pile = (age: number) =>
      pictured(false, {}, (stage) =>
        drawCairn(stage, { x: 800, y: 450 }, age, 1, 3),
      ).map((p) => ({ x: p.x, y: p.y }));
    expect(pile(0.3).length).toBeLessThan(6);
    expect(pile(1.8)).toHaveLength(6);
    expect(pile(1.8)).toEqual(pile(3));
  });
});

it("the volley fills the open cone, no boulder on another", () => {
  for (const low of [false, true])
    for (let id = 1; id < 40; id++) {
      const cone = { id, x: 800, y: 450, tx: 300, ty: 450, radius: 560 };
      let to: { x: number; y: number }[] = [];
      pictured(low, { pillars: DOWN }, (stage) => {
        to = bouldersOf(stage, { ...cone, spread: 0.45 }).map((b) => b.to);
      });
      expect(to).toHaveLength(low ? 4 : 6);
      for (const [i, a] of to.entries())
        for (const b of to.slice(0, i))
          expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(90);
      // From near its point to its far end, and on both sides.
      const far = to.map((p) => 800 - p.x);
      expect(Math.max(...far) - Math.min(...far)).toBeGreaterThan(200);
      expect(to.some((p) => p.y < 420) && to.some((p) => p.y > 480)).toBe(true);
    }
});

it("its breastplate lies there for as long as its core is open", () => {
  const kept = {};
  const plates = (age: number, time: number) =>
    pictured(
      false,
      {
        time,
        pillars: [{ x: 800, y: 450, broken: true }],
        // The next warning is on the floor already: the rest has made way.
        warnings: [{ kind: "fissure", at: 11 }],
        raid: { exposedUntil: 14, phase: 1 },
      },
      (stage) =>
        drawCharge(stage, {
          key: "7",
          cast: cast("avalanche"),
          age,
          kept,
        } as never),
    ).filter((p) => p.frame!.startsWith("laid"));
  // It stops at once: it is already at the pillar.
  for (let age = 0; age < 0.6; age += 1 / 30) plates(age, 10 + age);
  expect(plates(2.5, 12.5)).toHaveLength(2);
  expect(plates(3.9, 13.9)[0].alpha).toBeLessThan(0.5);
  expect(plates(4.1, 14.1)).toHaveLength(0);
});

it("the split meteor cracks the floor round its halves, not under whoever shared it", () => {
  const { radius } = GRUMBLECRAG.share;
  for (const seed of [17, 51, 340]) {
    const { cracks, plates } = brokenUnder(800, 450, radius, false, seed);
    expect(cracks.length).toBeGreaterThan(8);
    expect(plates.length).toBeGreaterThan(20);
    for (const { x, y } of cracks.flatMap((crack) => crack.points)) {
      const far = Math.hypot(x - 800, y - 450);
      expect(far).toBeGreaterThan(20);
      expect(far).toBeLessThan(radius);
    }
  }
});
