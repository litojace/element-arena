// Chapter 6's Keeper phase on screen (apps/client/src/story/keepers/
// lumiwick.ts, lumiwick-fx.ts; docs/story/chapter-6.md on
// claude/story-design, section 8): the bar reads Flickering, the green
// arrow points at a ring until you stand in yours, the columns grow with
// the count, and Lumiwick climbs, then comes down lit, never beaten.
import { describe, expect, it } from "vitest";
import {
  GROUND_H,
  lumiwickPose,
  type LumiCue,
} from "../../apps/client/src/boss-lumiwick";
import { RaidBossMotion } from "../../apps/client/src/raid-boss-motion";
import {
  keeperAnswer,
  keeperCount,
  keeperStage,
  keeperTitle,
} from "../../apps/client/src/story/keeper-phase";
import { lanternDescent } from "../../apps/client/src/story/keepers/lumiwick";
import { columnRise } from "../../apps/client/src/story/keepers/lumiwick-fx";
import {
  brazierSides,
  hiddenByBrazier,
} from "../../apps/client/src/story/keepers/lumiwick-brazier";
import type { Snapshot } from "../../packages/shared/src/index";
import type { RaidState } from "../../packages/shared/src/raid";
import {
  A_PLACE_TO_LAND as P,
  landingSpot,
} from "../../packages/shared/src/story/a-place-to-land";
import { openLumiwick } from "../helpers/lumiwick-room";

const [, LEFT, RIGHT] = P.rings;
const raid = (landing?: object, story: object = {}) =>
  ({
    boss: "emberwing",
    warnings: [],
    story: { holding: true, tries: 0, done: 3.4, of: 12, landing, ...story },
  }) as unknown as RaidState;

describe("the raid HUD in the phase", () => {
  it("reads Flickering, with the count for a health bar", () => {
    expect(keeperTitle(raid(), "LUMIWICK")).toBe("LUMIWICK · FLICKERING");
    expect(keeperCount(raid())?.label).toBe("3/12");
  });

  it("asks the camera to hold all three rings in view, while it lasts", () => {
    const stage = keeperStage(raid())!;
    for (const { x, y } of P.rings) {
      expect(stage.left).toBeLessThanOrEqual(x - P.radius);
      expect(stage.right).toBeGreaterThanOrEqual(x + P.radius);
      expect(stage.top).toBeLessThanOrEqual(y - P.radius);
      expect(stage.bottom).toBeGreaterThanOrEqual(y + P.radius);
    }
    expect(keeperStage(raid({}, { holding: false }))).toBeUndefined();
  });

  it("points at the nearest ring, then at yours while you are out of it", () => {
    const west = { x: 420, y: 700 };
    expect(keeperAnswer(raid({}), west)).toEqual({ x: LEFT.x, y: LEFT.y });
    expect(keeperAnswer(raid({}), LEFT)).toBeUndefined();
    const taken = raid({ holders: ["a", "b", "me"], yours: 2 });
    expect(keeperAnswer(taken, LEFT)).toEqual({ x: RIGHT.x, y: RIGHT.y });
    expect(keeperAnswer(taken, RIGHT)).toBeUndefined();
    // Coming down: nothing left to do.
    const won = raid({ holders: ["a", "b", "me"], yours: 2, wonAt: 5 });
    expect(keeperAnswer(won, LEFT)).toBeUndefined();
  });
});

describe("the columns of light", () => {
  it("grow without a jump over the count, to their whole height", () => {
    expect(columnRise(0, false)).toBe(0);
    expect(columnRise(1, false)).toBe(1);
    for (let k = 0.01; k <= 1; k += 0.01) {
      const grown = columnRise(k, false) - columnRise(k - 0.01, false);
      expect(grown).toBeGreaterThanOrEqual(0);
      expect(grown).toBeLessThan(0.04);
    }
  });

  it("Reduce motion: three still heights, each with a fade between", () => {
    const still = [0.2, 0.3, 0.45, 0.6, 0.8, 0.95].map((k) =>
      columnRise(k, true),
    );
    expect(still[0]).toBe(still[1]);
    expect(still[2]).toBe(still[3]);
    expect(still[4]).toBe(still[5]);
    expect(new Set(still).size).toBe(3);
    expect(columnRise(0, true)).toBe(0);
  });
});

describe("a brazier that hides someone", () => {
  const bowl = { x: 600, y: 560 };
  const room = (...at: [number, number, number?][]) =>
    ({
      players: at.map(([x, y, hp = 50]) => ({ x, y, hp })),
    }) as unknown as Snapshot;
  const by = (...at: [number, number, number?][]) =>
    hiddenByBrazier(room(...at), bowl);

  it("hides who stands behind it, not who stands in front or beside", () => {
    expect(by([600, 545])).toBe(545);
    expect(by([615, 560])).toBe(560);
    expect(by([600, 600])).toBeUndefined();
    expect(by([660, 545])).toBeUndefined();
    expect(by([600, 440])).toBeUndefined();
    expect(by([600, 545, 0])).toBeUndefined();
  });

  it("has to pass the farthest back of all it hides", () => {
    expect(by([600, 555], [590, 530], [610, 700])).toBe(530);
  });

  it("crosses from in front of them to behind, whole, over a moment", () => {
    const key = {};
    const at = (clock: number, hidden?: number) =>
      brazierSides(key, 0, hidden, clock);
    expect(at(0)).toEqual({ front: 1, behind: 0, y: 0 });
    let last = 1;
    for (let clock = 0.02; clock < 0.5; clock += 0.02) {
      const { front, behind } = at(clock, 545);
      expect(front + behind).toBeCloseTo(1);
      expect(last - front).toBeGreaterThanOrEqual(0);
      expect(last - front).toBeLessThan(0.12);
      last = front;
    }
    // Nothing of it is left over them: no ghost of the bowl on their body.
    expect(at(0.6, 545)).toEqual({ front: 0, behind: 1, y: 545 });
    // Stepping out: it comes back from where they stood.
    const back = at(0.65);
    expect(back.y).toBe(545);
    expect(back.front).toBeGreaterThan(0);
    expect(back.behind).toBeGreaterThan(0);
    // Another brazier is its own.
    expect(brazierSides(key, 1, undefined, 0.65).front).toBe(1);
  });
});

describe("Lumiwick itself", () => {
  const cue = (o: Partial<LumiCue> = {}): LumiCue => ({
    clock: 1.3,
    phase: 3,
    reduced: true,
    flight: 1,
    windup: 0,
    castAge: 99,
    exposed: false,
    groundAge: 9,
    takeoffAge: 99,
    stagger: false,
    hurt: 0,
    dead: false,
    deadAge: 0,
    roarAge: 99,
    ...o,
  });

  it("climbs higher than it flies in the raid", () => {
    const raidFlight = lumiwickPose(cue()).h;
    expect(lumiwickPose(cue({ climb: 1 })).h).toBeGreaterThan(raidFlight + 50);
    expect(lumiwickPose(cue({ climb: 0 })).h).toBe(raidFlight);
    // Its attacks lift it no further: its crown stays off the top brazier.
    for (const windKind of ["ember-rain", "wing-gust"])
      for (const windup of [0.2, 0.7, 1]) {
        const { h } = lumiwickPose(cue({ climb: 1, windKind, windup }));
        expect(h).toBeLessThan(raidFlight + 75);
      }
  });

  it("comes down lit: low, its flame burning, its laugh gone, then content", () => {
    const down = lumiwickPose(cue({ climb: 1, settle: 1 }));
    expect(down.h).toBeLessThan(GROUND_H + 40);
    expect(down).toMatchObject({ dim: 0, expr: "closed", mouth: "smirk" });
    expect(lumiwickPose(cue({ climb: 1, settle: 0.4 })).mouth).toBe("flat");
    expect(down.fl).toBeGreaterThanOrEqual(1);
    let last = lumiwickPose(cue({ climb: 1 })).h;
    for (let s = 0.02; s <= 1; s += 0.02) {
      const { h } = lumiwickPose(cue({ climb: 1, settle: s }));
      expect(last - h).toBeGreaterThanOrEqual(0);
      expect(last - h).toBeLessThan(10);
      last = h;
    }
  });

  const won = (time: number) =>
    ({
      time,
      players: [
        { id: "boss", raidBoss: true, x: 850, y: 600 },
        { id: "p", character: "pyranda", x: 1000, y: 560 },
        { id: "c", character: "cindrake", x: 800, y: 260 },
      ],
      raid: {
        ...raid({ holders: ["c", "me", "p"], yours: 1, wonAt: 100 }),
        bossId: "boss",
      },
    }) as unknown as Snapshot;

  it("takes the whole descent to settle, and none before the count is full", () => {
    expect(lanternDescent({ ...won(100), raid: raid({}) }, false)).toEqual({});
    expect(lanternDescent(won(100), false).settle).toBe(0);
    expect(lanternDescent(won(100 + P.descent / 2), false).settle).toBe(0.5);
    expect(lanternDescent(won(100 + P.descent), false).settle).toBe(1);
    expect(lanternDescent(won(140), false).settle).toBe(1);
  });

  it("Reduce motion: it fades out high and in again landed, and never slides", () => {
    const at = (k: number) => lanternDescent(won(100 + P.descent * k), true);
    expect(at(0)).toMatchObject({ settle: 0, alpha: 1, at: P.hover });
    expect(at(0.4)).toMatchObject({ settle: 0, at: P.hover });
    expect(at(0.5).alpha).toBeCloseTo(0, 5);
    expect(at(0.6)).toMatchObject({
      settle: 1,
      at: landingSpot({ x: 1000, y: 560 }),
    });
    expect(at(1)).toMatchObject({ settle: 1, alpha: 1 });
  });

  it("is not beaten when the stage is won: no fall, no flame out", () => {
    for (const lit of [true, false]) {
      const { arena, raid } = openLumiwick();
      const motion = new RaidBossMotion();
      motion.sample(arena.snapshot(), 0);
      if (lit) raid.story!.landing = { wonAt: arena.time };
      raid.result = "victory";
      arena.phase = "finished";
      const pose = motion.sample(arena.snapshot(), 0.05)!;
      expect(pose.dead).toBe(!lit);
      expect(pose.cues.includes("fall")).toBe(!lit);
    }
  });
});
