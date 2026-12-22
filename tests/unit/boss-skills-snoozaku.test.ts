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
import { Dreams } from "../../apps/client/src/boss-skills/snoozaku/dreams";
import { drawRings } from "../../apps/client/src/boss-skills/snoozaku/lullaby";
import {
  drawSlam,
  slamWarning,
} from "../../apps/client/src/boss-skills/snoozaku/slam";
import { snoreWarning } from "../../apps/client/src/boss-skills/snoozaku/snore";
import { drawStar } from "../../apps/client/src/boss-skills/snoozaku/stars";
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
  it("stands clear of its lane until the moment it lands", () => {
    const up = (at: number) =>
      Math.min(
        ...named(
          pictured(false, { boss }, (stage) =>
            slamWarning(
              stage,
              warning("tail-splash", { ...lane, startedAt: at - 1.25, at }),
            ),
          ),
          "puff",
        ).map((p) => p.y),
      );
    // (The stage's clock stands at 10.)
    expect(up(10.4)).toBeLessThan(300);
    expect(up(10.001)).toBeGreaterThan(400);
  });
  it("lights its whole lane and lays its trunk along it", () => {
    const flat = nothing(),
      placed = pictured(false, { boss, flat }, (stage) =>
        drawSlam(stage, landing("tail-splash", 0.05, lane)),
      );
    expect(flat.circles).toEqual([
      { x: 600, y: 450, r: 62 },
      { x: 940, y: 450, r: 62 },
    ]);
    const along = named(placed, "puff").map((p) => p.x);
    expect(Math.min(...along)).toBeCloseTo(600, 0);
    expect(Math.max(...along)).toBeCloseTo(940, 0);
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
    expect(placed.length).toBeGreaterThan(20);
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
});
