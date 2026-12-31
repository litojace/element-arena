import { describe, expect, it } from "vitest";
import {
  RULES,
  blankInput,
  type Fighter,
} from "../../packages/shared/src/index.js";
import { STORM_TWINS } from "../../packages/shared/src/raid-storm-twins.js";
import { BotBrain } from "../../apps/server/src/bot.js";
import { createSpireArena } from "../../apps/server/src/spire.js";
import {
  RunnersSeen,
  keptOffRunners,
  runnersOf,
} from "../../apps/server/src/spire-runners.js";

const twin = { id: "fizz", x: 300, y: 450, raidBoss: true };
const rush = { id: "fizz", x: 200, y: 450, tx: 1500, ty: 450, until: 9 };
const lane = runnersOf({ stormRushes: [rush] }, undefined, [twin]);
const touches = STORM_TWINS.rush.width + RULES.radius;

describe("an attack that still runs after its warning", () => {
  it("is the way still ahead of the body, not the way behind it", () => {
    expect(lane).toHaveLength(1);
    expect(lane[0].danger(800, 450)).toBe(true);
    expect(lane[0].danger(800, 450 + touches + 20)).toBe(false);
    expect(lane[0].danger(300 - touches - 20, 450)).toBe(false);
  });
  it("covers a charge as wide as it hits, and nothing once it is over", () => {
    const run = { tx: 1300, ty: 450 };
    const [charge] = runnersOf({}, run, [twin]);
    expect(charge.danger(900, 540)).toBe(true);
    expect(charge.danger(900, 570)).toBe(false);
    expect(runnersOf({}, undefined, [twin])).toEqual([]);
  });
  it("a stand-in at its edge waits, one inside steps out, one walking clear walks on", () => {
    const running = lane.map((r) => r.danger),
      walk = (y: number, dy: number) =>
        keptOffRunners(
          { x: 800, y },
          { x: 1500, y: 450 },
          120,
          { ...blankInput(), dy },
          running,
          running,
        );
    const edge = 450 + touches + 30;
    expect(walk(edge, -1)).toMatchObject({ dx: 0, dy: 0 });
    expect(walk(edge, 1)).toMatchObject({ dy: 1 });
    expect(Math.abs(walk(460, 0).dy)).toBeGreaterThan(0.3);
  });
  it("is taken in or missed once, for as long as it runs", () => {
    const seen = new RunnersSeen();
    let rolls = 0;
    const roll = (answer: boolean) => () => (rolls++, answer);
    expect(seen.by("a", lane, roll(false))).toEqual([]);
    expect(seen.by("a", lane, roll(true))).toEqual([]);
    expect(seen.by("b", lane, roll(true))).toHaveLength(1);
    expect(rolls).toBe(2);
  });
  it.each(["human", "normal"] as const)(
    "a %s stand-in takes in most, or some, and never all",
    (level) => {
      const a = createSpireArena("RUN", 7);
      a.add("p0", "P", "astrabun");
      const brain = new BotBrain("p0", level, 5);
      const taken = Array.from({ length: 400 }, () =>
        brain.takesInRunner(a, "nobody"),
      ).filter(Boolean).length;
      expect(taken / 400).toBeGreaterThan(level === "human" ? 0.75 : 0.3);
      expect(taken / 400).toBeLessThan(level === "human" ? 0.95 : 0.6);
    },
  );
});

describe("a stand-in on a Spire boss's floor", () => {
  /** A stand-in at the edge of a lane its twin is running down, told to walk in. */
  const atTheEdge = (takesIn: boolean) => {
    const a = createSpireArena("EDGE", 7);
    a.add("p0", "P", "astrabun");
    a.configureSpire({ startFloor: 70, ceiling: 70 });
    a.start();
    a.standIn("p0", "human");
    a.acknowledgeInstructions("p0");
    for (let i = 0; i < 600 && a.phase !== "playing"; i++)
      a.tick(1 / RULES.tick);
    const me = a.heroes()[0],
      [one, two] = a.players.filter((p: Fighter) => p.raidBoss);
    a.raid.warnings = [];
    a.raid.stormBeam = undefined;
    a.raid.stormFields = [];
    Object.assign(one, { x: 300, y: 450 });
    Object.assign(two, { x: 1300, y: 200 });
    Object.assign(me, { x: 800, y: 450 + touches + 30 });
    a.raid.stormRushes = [{ ...rush, id: one.id, until: a.time + 0.6 }];
    a.bots.get("p0")!.takesInRunner = () => takesIn;
    // Only the lane is asked about: the twins' own hints would steer the walk.
    (a as unknown as { botHint(): undefined }).botHint = () => undefined;
    return a.botInput(me, { ...blankInput(), dy: -1, aimX: 800, aimY: 300 });
  };
  it("waits at the lane's edge until the twin has run by", () =>
    expect(atTheEdge(true)).toMatchObject({ dx: 0, dy: 0 }));
  it("walks into it when it missed it, as people now and then do", () =>
    expect(atTheEdge(false).dy).toBe(-1));
});
