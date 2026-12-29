import type Phaser from "phaser";
import { beforeEach, describe, expect, it } from "vitest";
import {
  ASCENDANT_PRISMELL,
  type RaidWarning,
} from "../../packages/shared/src/raid";
import { PRISMATAIL } from "../../packages/shared/src/raid-prismatail";
import { notePrismell } from "../../apps/client/src/prismell-attack-fx";
import { drawEclipse } from "../../apps/client/src/boss-skills/prismell/eclipse";
import { drawFan } from "../../apps/client/src/boss-skills/prismell/fan";
import {
  drawHalo,
  HALO_LIFE,
  haloWarning,
} from "../../apps/client/src/boss-skills/prismell/halo";
import {
  drawLance,
  lanceWarning,
} from "../../apps/client/src/boss-skills/prismell/lance";
import { behind } from "../../apps/client/src/boss-skills/prismell/prism";
import { drawGlare } from "../../apps/client/src/boss-skills/prismell/glare";
import {
  fadingEnds,
  Opening,
} from "../../apps/client/src/boss-skills/prismell/relay";
import { drawSinge } from "../../apps/client/src/boss-skills/prismell/singe";
import {
  drawCleared,
  umbralWarning,
} from "../../apps/client/src/boss-skills/prismell/umbral";
import type {
  Landing,
  Landings,
} from "../../apps/client/src/boss-skills/kit/landings";
import { pictureOf } from "../../apps/client/src/boss-skills/kit/sheets";
import type { Stage } from "../../apps/client/src/boss-skills/kit/stage";
import { bossSkillsOf } from "../../apps/client/src/boss-skills/switch";
import type { PicturePlace } from "../../apps/client/src/battle/fx-pictures";
import { cast, type Flat, pictured, state } from "./boss-skills-stage";

/*
 * Prismell's redrawn attacks (apps/client/src/boss-skills/prismell): its glass
 * covers just the slice, band or circle that hits, out to the edge of it.
 */
const boss = "prismatail" as const;
const landing = (
  kind: Parameters<typeof cast>[0],
  age: number,
  more: object = {},
  warning?: object,
) =>
  ({
    age,
    landed: 10 - age,
    kept: {},
    cast: cast(kind, more),
    warning,
  }) as unknown as Landing<never>;
const named = (placed: PicturePlace[], name: string) =>
  placed.filter((p) => p.frame.startsWith(`${name}-`));
/** The panes an attack lays on the floor, as their corners from (800, 450). */
function panes(low: boolean, draw: (stage: Stage) => void) {
  const flat: Required<Flat> = { circles: [], boxes: [], triangles: [] };
  pictured(low, { boss, flat }, draw);
  return {
    count: flat.triangles.length,
    corners: flat.triangles.flat().map(({ x, y }) => ({
      far: Math.hypot(x - 800, y - 450),
      angle: Math.atan2(y - 450, x - 800),
    })),
  };
}
const farthest = (corners: { far: number }[]) =>
  Math.max(...corners.map((c) => c.far));
/** How far `angle` is from `way`, whichever way round. */
const off = (angle: number, way: number) =>
  Math.abs(Math.atan2(Math.sin(angle - way), Math.cos(angle - way)));

it("is drawn anew in the game", () => {
  expect(bossSkillsOf(boss)).toBe(true);
});

it("has every picture its attacks ask for", () => {
  const names = {
    gem: 4,
    shard: 4,
    teeth: 3,
    plume: 1,
    pane: 3,
    moon: 2,
    cage: 4,
    prism: 2,
  };
  for (const [name, count] of Object.entries(names))
    for (let i = 0; i < count; i++)
      expect(pictureOf(boss, `${name}-${i}`).cell).toHaveLength(7);
});

describe.each([false, true])("on Low: %s", (low) => {
  it("the fan's glass fills its slice and no other", () => {
    const { count, corners } = panes(low, (stage) =>
        drawFan(
          stage,
          landing(
            "fan-display",
            0.16,
            { radius: 330 },
            { prismCount: 6, prismIndex: 2 },
          ),
        ),
      ),
      way = (2 / 6) * Math.PI * 2;
    expect(count).toBeGreaterThan(8);
    expect(farthest(corners)).toBeCloseTo(330);
    for (const { far, angle } of corners)
      if (far > 1) expect(off(angle, way)).toBeLessThan(Math.PI / 6 + 1e-6);
  });
  it("the fan's glass is out to its far edge by the frame after the hit", () => {
    const at = (age: number) =>
      farthest(
        panes(low, (stage) =>
          drawFan(
            stage,
            landing(
              "fan-display",
              age,
              { radius: 650 },
              { prismCount: 6, prismIndex: 2 },
            ),
          ),
        ).corners,
      );
    expect(at(0.034)).toBeCloseTo(650);
  });
  it("a lance goes through a prism on its lane; a mirror's needs none", () => {
    const w = {
        ...{ id: 3, kind: "prism-lance", x: 800, y: 450, tx: 200, ty: 750 },
        ...{ radius: 26, startedAt: 9, at: 10.2 },
      } as RaidWarning,
      raid = { mirrors: [{ x: 800, y: 450 }] };
    const [prism] = named(
      pictured(low, { boss }, (stage) => lanceWarning(stage, w)),
      "prism",
    );
    // On the lane: as far down it as across, by its slope.
    expect((prism.y - 6 - 450) / (800 - prism.x)).toBeCloseTo(0.5);
    expect(800 - prism.x).toBeGreaterThan(60);
    expect(
      named(
        pictured(low, { boss, raid }, (stage) => lanceWarning(stage, w)),
        "prism",
      ),
    ).toEqual([]);
  });
  it("the halo's glass lies in its band and leaves its gap open", () => {
    const { radius, width, gap } = PRISMATAIL.halo,
      hit = landing("halo-crush", 0.08, { radius }, { gapAngle: 1 }),
      { corners } = panes(low, (stage) => drawHalo(stage, hit));
    expect(farthest(corners)).toBeCloseTo(radius + width);
    expect(Math.min(...corners.map((c) => c.far))).toBeCloseTo(radius - width);
    for (const { angle } of corners)
      expect(off(angle, 1)).toBeGreaterThan(gap - 1e-6);
    // Nor does crystal or a gem stand in it.
    for (const draw of [
      (stage: Stage) => drawHalo(stage, hit),
      (stage: Stage) =>
        haloWarning(stage, {
          ...{ id: 3, kind: "halo-crush", x: 800, y: 450, tx: 800, ty: 450 },
          ...{ radius, gapAngle: 1, startedAt: 9, at: 10.02 },
        } as RaidWarning),
    ]) {
      const placed = pictured(low, { boss }, draw),
        round = [...named(placed, "teeth"), ...named(placed, "gem")];
      expect(round.length).toBeGreaterThan(4);
      for (const { x, y } of round)
        expect(off(Math.atan2(y - 450, x - 800), 1)).toBeGreaterThan(gap);
    }
  });
  it("the halo's crystals start to go soon after the hit and are soon gone", () => {
    const standing = (age: number) =>
      named(
        pictured(low, { boss }, (stage) =>
          drawHalo(
            stage,
            landing("halo-crush", age, { radius: 240 }, { gapAngle: 1 }),
          ),
        ),
        "teeth",
      );
    expect(standing(0.25).length).toBeGreaterThan(4);
    for (const { alpha } of standing(0.55)) expect(alpha).toBeLessThan(0.75);
    expect(standing(0.8)).toEqual([]);
    expect(HALO_LIFE).toBeLessThanOrEqual(0.81);
  });
  it("the eclipse's light reaches the edge of its circle and stops", () => {
    const { corners } = panes(low, (stage) =>
      drawEclipse(stage, landing("eclipse", 0.08, { radius: 300 })),
    );
    expect(farthest(corners)).toBeCloseTo(300);
  });
});

it("the light into the prism passes behind its head, never over its face", () => {
  const head = { x: -75, y: -75, r: 39 },
    away = ({ x, y }: { x: number; y: number }) =>
      Math.hypot(x - head.x, y - head.y);
  // Across it: seen on both sides of the head.
  const parts = behind({ x: 10, y: -70 }, { x: -150, y: -60 }, head);
  expect(parts).toHaveLength(2);
  for (const [a, b] of parts)
    for (let k = 0; k <= 1; k += 0.1)
      expect(
        away({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }),
      ).toBeGreaterThan(head.r - 1e-6);
  // Clear of it, or with no head turned this way: one line.
  expect(behind({ x: 10, y: -70 }, { x: 100, y: 20 }, head)).toHaveLength(1);
  expect(
    behind({ x: 10, y: -70 }, { x: -150, y: -60 }, undefined),
  ).toHaveLength(1);
});
it("Glare's ghosts of the sun float past its face, never over it", () => {
  // Its head's far side, from the middle of its shell (px).
  const FACE = 124;
  for (let id = 1; id <= 40; id++) {
    const flat: Required<Pick<Flat, "shapes">> & Flat = {
      circles: [],
      boxes: [],
      shapes: [],
    };
    pictured(false, { boss, flat }, (stage) =>
      drawGlare(stage, landing("glare", 0.25, { id })),
    );
    const ghosts = flat.shapes.filter((corners) => corners.length === 6);
    expect(ghosts).toHaveLength(7);
    for (const { x, y } of ghosts.flat())
      expect(Math.hypot(x - 810, y - 405)).toBeGreaterThan(FACE);
  }
});
it("lays fewer, larger panes on Low", () => {
  const count = (low: boolean) =>
    panes(low, (stage) =>
      drawEclipse(stage, landing("eclipse", 0.08, { radius: 300 })),
    ).count;
  expect(count(true)).toBeLessThan(count(false) * 0.6);
});

it("breaks out in crystal where the lance ends", () => {
  const placed = pictured(false, { boss }, (stage) =>
    drawLance(stage, landing("prism-lance", 0.2, { tx: 1200, ty: 450 })),
  );
  expect(named(placed, "teeth").map((p) => p.x)).toEqual([1200]);
});

describe("The Light Relay", () => {
  const at = (exposedUntil: number, seed = 1) =>
    ({
      state: state(10, { raid: { seed, exposedUntil } }),
      boss: { x: 800, y: 450 },
      fx: { scene },
    }) as unknown as Stage;
  let scene: Phaser.Scene;
  beforeEach(() => {
    scene = {} as Phaser.Scene;
  });
  it("tells once that the heart is open, and lets it go", () => {
    const opening = new Opening();
    expect(opening.follow(at(0), 0)).toBeUndefined();
    expect(opening.follow(at(18), 0.05)?.age).toBe(0);
    expect(opening.follow(at(18), 0.1)?.age).toBeCloseTo(0.05);
    let clock = 0.1;
    while (clock < 3) opening.follow(at(18), (clock += 0.05));
    expect(opening.follow(at(18), clock + 0.05)).toBeUndefined();
  });
  it("throws its glass from round the shell, which hangs beside its middle when it is seen side on", () => {
    const thrownFrom = () => {
      const opening = new Opening();
      opening.follow(at(0), 0);
      const { panes, glass } = opening.follow(at(18), 0.05)!;
      return [panes, glass].map(
        (all) => all.reduce((sum, t) => sum + t.from.x, 0) / all.length,
      );
    };
    const middle = thrownFrom(),
      shell = { x: 771, y: 353 };
    notePrismell(scene, {
      heart: shell,
      shell,
      shellTop: shell,
      open: 0,
      dim: 0,
      shine: 0,
    });
    for (const [i, x] of thrownFrom().entries())
      expect(x - middle[i]).toBeCloseTo(shell.x - 810);
  });
  it("says nothing of a heart that was open when one joined", () => {
    expect(new Opening().follow(at(18), 0)).toBeUndefined();
  });
});

describe("The Light Relay's rainbow", () => {
  it.each([
    [Math.PI, 2 * Math.PI],
    [Math.PI, Math.PI + 0.2],
  ])("melts away at both feet, with no gap or step (%f to %f)", (from, to) => {
    const pieces = fadingEnds(from, to).sort((a, b) => a.from - b.from);
    expect(pieces[0].from).toBeCloseTo(from);
    expect(pieces.at(-1)!.to).toBeCloseTo(to);
    expect(pieces[0].alpha).toBeLessThan(0.15);
    expect(pieces.at(-1)!.alpha).toBeLessThan(0.15);
    for (const [i, piece] of pieces.slice(1).entries()) {
      expect(piece.from).toBeCloseTo(pieces[i].to);
      expect(Math.abs(piece.alpha - pieces[i].alpha)).toBeLessThan(0.21);
    }
  });
});

describe("The Umbral Prism", () => {
  const cage = (lit: number) =>
    named(
      pictured(false, { boss }, (stage) =>
        umbralWarning(stage, {
          ...{ id: 3, kind: "umbral-prism", x: 700, y: 400, radius: 70 },
          ...{ startedAt: 8, at: 12.5, lit },
        } as RaidWarning),
      ),
      "cage",
    ).map((p) => p.frame);
  it("is as light as what has been handed on to it", () => {
    const { lit } = ASCENDANT_PRISMELL.umbral;
    expect(cage(0)).toEqual(["cage-0"]);
    expect(cage(lit * 0.55)).toEqual(["cage-2"]);
    expect(cage(lit)).toEqual(["cage-3"]);
  });
  it("falls away in gold only when it was cleared, not when it burst", () => {
    const gone = { key: "cage-7", kind: "cage", x: 700, y: 400, age: 0.1 },
      falls = (struck: number[]) =>
        pictured(false, { boss }, (stage) =>
          drawCleared(
            stage,
            { ...gone, radius: 70, seed: 1 } as never,
            {
              has: (id: number) => struck.includes(id),
            } as Landings,
          ),
        ).length;
    expect(falls([])).toBeGreaterThan(5);
    expect(falls([7])).toBe(0);
  });
});

describe("the light singes its carrier in the Spire", () => {
  /** The flames drawn about a raider at (700, 500), half a second on. */
  const flames = (
    raid: object,
    // The beam ends where the server last had them, a step behind.
    { low = false, calm = false, at = { tx: 676, ty: 508 } } = {},
  ) => {
    const flat: Required<Pick<Flat, "circles" | "boxes" | "shapes">> = {
      circles: [],
      boxes: [],
      shapes: [],
    };
    pictured(
      low,
      {
        boss,
        flat,
        calm,
        me: { x: 700, y: 500 },
        raid: {
          boss,
          ...raid,
          lightLinks: [{ x: 350, y: 450, ...at, beam: 0 }],
        },
      },
      (stage) => {
        for (let t = 0; t < 0.5; t += 1 / 30) {
          flat.shapes.length = 0;
          drawSinge(stage, 3 + t);
        }
      },
    );
    return flat.shapes;
  };

  it("with flames on them, at every graphics level and under Reduce motion", () => {
    for (const look of [{}, { low: true }, { calm: true }]) {
      const shapes = flames({ variant: "ascendant" }, look);
      expect(shapes.length).toBeGreaterThan(0);
      for (const { x, y } of shapes.flat()) {
        expect(Math.abs(y - 500)).toBeLessThan(30);
        // Beside the body: never over the face.
        expect(Math.abs(x - 700)).toBeGreaterThan(12);
        expect(Math.abs(x - 700)).toBeLessThan(50);
      }
    }
  });
  it("and nobody the light doesn't rest on, nor anyone in the raid", () => {
    // On a mirror, and past everyone.
    expect(
      flames(
        { variant: "ascendant", mirrors: [{ x: 690, y: 500 }] },
        { at: { tx: 690, ty: 500 } },
      ),
    ).toHaveLength(0);
    expect(
      flames({ variant: "ascendant" }, { at: { tx: 900, ty: 300 } }),
    ).toHaveLength(0);
    expect(flames({})).toHaveLength(0);
  });
});
