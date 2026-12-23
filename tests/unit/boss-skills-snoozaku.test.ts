import { describe, expect, it } from "vitest";
import {
  ASCENDANT_SNOOZAKU,
  quietZoneAt,
  SOMNARA,
  somnaraPads,
  type RaidWarning,
} from "../../packages/shared/src/raid";
import { TIDE_AWAKE_COLOR } from "../../apps/client/src/ascendant-snoozaku-art";
import type { Landing } from "../../apps/client/src/boss-skills/kit/landings";
import { pictureOf } from "../../apps/client/src/boss-skills/kit/sheets";
import type { Stage } from "../../apps/client/src/boss-skills/kit/stage";
import {
  drawDream,
  Dreams,
} from "../../apps/client/src/boss-skills/snoozaku/dreams";
import { drawRings } from "../../apps/client/src/boss-skills/snoozaku/lullaby";
import { drawSlam } from "../../apps/client/src/boss-skills/snoozaku/slam";
import { snoreWarning } from "../../apps/client/src/boss-skills/snoozaku/snore";
import { drawStar } from "../../apps/client/src/boss-skills/snoozaku/stars";
import { isLent } from "../../apps/client/src/boss-lent-parts";
import {
  SNOOZAKU_TIP_LIGHT,
  SNOOZAKU_TRUNK,
} from "../../apps/client/src/boss-snoozaku-rig";
import { trunkLine } from "../../apps/client/src/boss-skills/snoozaku/trunk";
import {
  drawTide,
  tideWarning,
} from "../../apps/client/src/boss-skills/snoozaku/tide";
import { bossSkillsOf } from "../../apps/client/src/boss-skills/switch";
import type { PicturePlace } from "../../apps/client/src/battle/fx-pictures";
import { cast, type Flat, pictured, state } from "./boss-skills-stage";

/*
 * Snoozaku's redrawn attacks (apps/client/src/boss-skills/snoozaku): each fills
 * just the area that hits, and the storm never leans into the Quiet Zone.
 */
const boss = "somnara" as const;
const landing = (
  kind: Parameters<typeof cast>[0],
  age: number,
  more: object = {},
) =>
  ({
    age,
    landed: 10 - age,
    kept: {},
    cast: cast(kind, more),
  }) as unknown as Landing;
const warning = (kind: string, more: object) =>
  ({ id: 3, kind, x: 800, y: 450, tx: 800, ty: 450, ...more }) as RaidWarning;
const named = (placed: PicturePlace[], name: string) =>
  placed.filter((p) => p.frame.startsWith(`${name}-`));
const nothing = (): Flat => ({ circles: [], boxes: [] });

it("is off until its version ships", () => {
  expect(bossSkillsOf(boss)).toBe(false);
});

it("has every picture its attacks ask for", () => {
  const names = {
    puff: 3,
    poof: 5,
    head: 3,
    note: 2,
    zee: 2,
    star: 6,
    dream: 3,
    sheep: 2,
    down: 2,
  };
  for (const [name, count] of Object.entries(names))
    for (let i = 0; i < count; i++)
      expect(pictureOf(boss, `${name}-${i}`).cell).toHaveLength(7);
});

describe("Trunk Slam", () => {
  const lane = { x: 600, y: 450, tx: 940, ty: 450, radius: 62 };
  const face = { x: 640, y: 380 },
    line = (grown: number, fallen: number) =>
      trunkLine(face, lane, grown, fallen);
  it("is one trunk: slim on its face, thick just out of it, thin at the tip", () => {
    for (const fallen of [0, 1]) {
      const nodes = line(1, fallen);
      expect(nodes[0]).toMatchObject(face);
      // No wider than its everyday trunk there: its eyes stay clear.
      expect(nodes[0].r).toBeLessThanOrEqual(15);
      const widest = nodes.reduce((a, b) => (b.r > a.r ? b : a));
      expect(nodes.indexOf(widest)).toBeLessThan(nodes.length / 2);
      nodes.slice(1).forEach((n, i) => {
        if (i >= nodes.indexOf(widest))
          expect(n.r).toBeLessThanOrEqual(nodes[i].r);
        // No gap in it: each place reaches well into the next.
        expect(Math.hypot(n.x - nodes[i].x, n.y - nodes[i].y)).toBeLessThan(
          n.r * 2,
        );
      });
      expect(nodes[nodes.length - 1].r).toBeLessThan(widest.r * 0.7);
    }
  });
  it("is still a trunk, not a wire, when it is as short as the everyday one", () => {
    const nodes = line(0.13, 1);
    expect(Math.max(...nodes.map((n) => n.r))).toBeGreaterThan(6);
  });
  it("stands clear of its lane until it is slapped down along it", () => {
    const top = Math.min(...line(1, 0).map((n) => n.y));
    expect(top).toBeLessThan(face.y - 100);
    // Fallen, all of it past its face is inside what hits, to the very end.
    const lies = line(1, 1),
      end = lies[lies.length - 1];
    for (const n of lies.filter((n) => n.x > lane.x + 100))
      expect(Math.abs(n.y - lane.y) + n.r).toBeLessThanOrEqual(lane.radius);
    expect(end.x).toBeCloseTo(lane.tx, 0);
  });
  it("takes the place of its everyday trunk, which comes back after", () => {
    const at = (age: number, frame: number) => {
      let scene!: Parameters<typeof isLent>[0];
      pictured(false, { boss }, (stage) => {
        scene = stage.fx.scene;
        scene.game.loop.frame = frame;
        drawSlam(stage, landing("tail-splash", age, lane));
      });
      return [SNOOZAKU_TRUNK, SNOOZAKU_TIP_LIGHT].map((p) => isLent(scene, p));
    };
    expect(at(0.1, 5)).toEqual([true, true]);
    expect(at(0.9, 90)).toEqual([false, false]);
  });
  it("lights its whole lane, with its cushion of cloud inside it", () => {
    const flat = nothing(),
      placed = pictured(false, { boss, flat }, (stage) =>
        drawSlam(stage, landing("tail-splash", 0.2, lane)),
      );
    expect(flat.circles.slice(0, 2)).toEqual([
      { x: 600, y: 450, r: 62 },
      { x: 940, y: 450, r: 62 },
    ]);
    const cloud = named(placed, "puff");
    expect(cloud.length).toBeGreaterThan(6);
    for (const p of cloud)
      expect(Math.abs(p.y - 12 - lane.y)).toBeLessThan(lane.radius);
  });
});

it("lights the whole circle of a falling star", () => {
  const flat = nothing();
  pictured(false, { boss, flat }, (stage) =>
    drawStar(
      stage,
      landing("falling-stars", 0.02, { x: 500, y: 300, radius: 64 }) as never,
    ),
  );
  expect(flat.circles[0]).toEqual({ x: 500, y: 300, r: 64 });
});

it("keeps a lullaby's notes on the ring that hits", () => {
  const ring = { id: 4, x: 800, y: 450, radius: 300, startedAt: 8.75 };
  const placed = pictured(
    false,
    { boss, raid: { dreamRings: [ring] } },
    drawRings,
  );
  const notes = named(placed, "note");
  expect(notes.length).toBeGreaterThan(5);
  for (const n of notes) {
    // (It hops: up to 13 px over its place, which is 4 px lower.)
    const r = Math.hypot(n.x - ring.x, n.y - ring.y);
    expect(Math.abs(r - ring.radius)).toBeLessThan(SOMNARA.lullaby.width);
  }
});

describe("Thunder Snore", () => {
  it("rolls round the Quiet Zone, never into it, for as long as it hurts", () => {
    for (let t = 0.2; t < SOMNARA.song.seconds; t += 0.23) {
      const startedAt = 10 - t,
        song = warning("whale-song", {
          x: 500,
          y: 500,
          radius: SOMNARA.song.radius[1],
          startedAt,
          at: startedAt + SOMNARA.song.seconds,
        }),
        eye = quietZoneAt({ x: 500, y: 500, startedAt }, 10),
        placed = pictured(false, { boss }, (stage) =>
          snoreWarning(stage, song),
        );
      expect(named(placed, "puff").length).toBeGreaterThan(10);
      for (const p of [...named(placed, "puff"), ...named(placed, "head")])
        expect(Math.hypot(p.x - eye.x, p.y - eye.y)).toBeGreaterThan(
          song.radius,
        );
    }
  });
});

describe("Dream Tide", () => {
  const events = [
    { id: 1, kind: "heal", color: TIDE_AWAKE_COLOR, x: 520, y: 620 },
  ];
  const withEvents = (stage: Stage) =>
    Object.assign(stage.state, { events }) && stage;
  it("says nothing of the waking pad while it rolls in", () => {
    const rolling = (told: boolean) =>
      pictured(false, { boss }, (stage) =>
        tideWarning(
          told ? withEvents(stage) : stage,
          warning("dream-tide", { startedAt: 8, at: 11, radius: 0 }),
        ),
      );
    expect(rolling(true)).toEqual(rolling(false));
  });
  it.each([0.03, 0.3])("spares the pad that stayed awake, %f s in", (age) => {
    const placed = pictured(false, { boss }, (stage) =>
      drawTide(
        withEvents(stage),
        landing("dream-tide", age, { radius: 0 }) as never,
      ),
    );
    expect(placed.length).toBeGreaterThan(12);
    for (const p of named(placed, "puff"))
      expect(Math.hypot(p.x - 520, p.y - 620)).toBeGreaterThan(
        ASCENDANT_SNOOZAKU.tide.radius,
      );
  });
});

describe("The Dream Sequence", () => {
  const at = (raid: object, events: object[]) =>
    ({
      state: state(10, { raid: { seed: 1, ...raid }, events }),
    }) as unknown as Stage;
  const dream = { step: 0, length: 3 };
  it("sends up a star for each right step, once", () => {
    const dreams = new Dreams();
    dreams.follow(at({ dream }, []), 0);
    // The server's mark of a right step: raid-somnara-art.ts, STEP_COLOR.
    const pad = somnaraPads()[0];
    const right = { id: 1, kind: "heal", value: 0, color: 0x99efdd, ...pad };
    dreams.follow(at({ dream }, [right]), 0.03);
    dreams.follow(at({ dream }, [right]), 0.06);
    expect(dreams.stars).toHaveLength(1);
    expect(dreams.length).toBe(3);
  });
  it("ends well or badly by what the server counts", () => {
    for (const [more, how] of [
      [{ dreamsSolved: 1 }, "solved"],
      [{ dreamMistakes: 1 }, "nightmare"],
    ] as const) {
      const dreams = new Dreams();
      dreams.follow(at({ dream }, []), 0);
      dreams.follow(at(more, []), 0.03);
      expect(dreams.ending?.how).toBe(how);
      for (let t = 0.06; t < 2; t += 0.05) dreams.follow(at(more, []), t);
      expect(dreams.ending).toBeUndefined();
    }
  });
  it("never rolls its black cloud over a rune", () => {
    const dreams = new Dreams();
    dreams.length = 3;
    for (let age = 0.05; age < 0.7; age += 0.05) {
      dreams.ending = { how: "nightmare", age, stars: [], length: 3 };
      const placed = pictured(false, { boss }, (stage) =>
        drawDream(stage, dreams),
      ).filter((p) => (p.alpha ?? 1) > 0.02);
      for (const p of placed)
        for (const pad of somnaraPads())
          expect(Math.hypot(p.x - pad.x, p.y - pad.y)).toBeGreaterThan(
            SOMNARA.padRadius,
          );
    }
  });
});
