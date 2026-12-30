import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  blankInput,
  RULES,
  type Input,
} from "../../packages/shared/src/index.js";
import type { RaidWarning } from "../../packages/shared/src/raid.js";
import {
  carriedBy,
  drawnDangers,
  fightClose,
  keptOutOfDanger,
  stepOutBeside,
} from "../../apps/server/src/spire-stand-in.js";
import {
  beamDanger,
  besideBeam,
} from "../../apps/server/src/twins-beam-side.js";
import {
  STORM_TWINS,
  stormSegmentDistance,
} from "../../packages/shared/src/raid-storm-twins.js";
import { SpireArena, createSpireArena } from "../../apps/server/src/spire.js";

const ring = (x: number, y: number, radius: number) =>
  ({ id: 1, kind: "pounce", x, y, tx: x, ty: y, radius, at: 1 }) as RaidWarning;
const lob = CHARACTERS.voltkit.skills[0],
  leap = CHARACTERS.cindrake.skills[1],
  rush = CHARACTERS.wombolder.skills[0],
  vault = CHARACTERS.auralynx.skills[2];

describe("a stand-in's carrying skills", () => {
  it("a rush goes its whole range, a leap and a vault stop at the aim, a shot stays", () => {
    expect(carriedBy(rush, 50)).toBe(rush.range);
    expect(carriedBy(leap, 100)).toBe(100);
    expect(carriedBy(vault, 1000)).toBe(vault.lunge);
    expect(carriedBy(lob, 300)).toBe(0);
  });
  it("only a press that lands inside a drawn attack is dropped", () => {
    const bot = { x: 400, y: 450 },
      drawn = [ring(640, 450, 120)],
      skills = CHARACTERS.cindrake.skills;
    const played = (change: Partial<Input>, warnings = drawn) =>
      keptOutOfDanger(
        bot,
        { ...blankInput(), aimX: 640, aimY: 450, ...change },
        skills,
        drawnDangers(warnings),
      );
    expect(played({ skill: 1 }).skill).toBe(-1);
    expect(played({ skill: 1 }, []).skill).toBe(1);
    expect(played({ skill: 0 }).skill).toBe(0);
    expect(played({ skill: 1, aimX: 160 }).skill).toBe(1);
    // A charge that would pass through it is no better than one that ends there.
    const across = { x: 500, y: 450 };
    const surf = keptOutOfDanger(
      across,
      { ...blankInput(), aimX: 1000, aimY: 450, skill: 0 },
      CHARACTERS.terradon.skills,
      drawnDangers([ring(800, 450, 100)]),
    );
    expect(surf.skill).toBe(-1);
    // Standing still, a Dash goes where the fighter aims: at the attack.
    expect(played({ dash: true }).dash).toBe(false);
    expect(played({ dash: true, dx: -1 }).dash).toBe(true);
  });
  it("in the climb's room the press is dropped, the walk stays", () => {
    const a = new SpireArena("STAND");
    a.add("p0", "P", "cindrake");
    a.start();
    const bot = a.players.find((p) => p.id === "p0")!;
    Object.assign(bot, { x: 400, y: 450 });
    a.raid.warnings = [ring(640, 450, 120)];
    const press = (aimX: number) =>
      a.botInput(bot, {
        ...bot.lastInput,
        dx: -1,
        aimX,
        aimY: 450,
        skill: 1,
      }).skill;
    expect(press(640)).toBe(-1);
    expect(press(160)).toBe(1);
  });
});

describe("beside the Link Beam", () => {
  const line = [
    { x: 400, y: 450 },
    { x: 1000, y: 450 },
  ];
  it("steps off its line, still in reach of a twin; stays when already clear", () => {
    const on = besideBeam({ x: 450, y: 450 }, line, line, 120, () => true)!;
    expect(stormSegmentDistance(on, line[0], line[1])).toBeGreaterThan(
      STORM_TWINS.link.width + RULES.radius,
    );
    expect(Math.hypot(on.x - 400, on.y - 450)).toBeLessThanOrEqual(120);
    const off = { x: 400, y: 540 };
    expect(besideBeam(off, line, line, 120, () => true)).toEqual(off);
    const danger = beamDanger(line)!;
    expect([danger(700, 470), danger(700, 540)]).toEqual([true, false]);
    expect(
      besideBeam({ x: 450, y: 450 }, undefined, line, 120, () => true),
    ).toBeUndefined();
  });
});

describe("a close-range stand-in fights beside its boss", () => {
  const boss = { x: 800, y: 450 },
    slam = drawnDangers([ring(800, 450, 160)]);

  it("steps out on its own side of the boss, clear and within the time it has", () => {
    const bot = { x: 700, y: 450 },
      to = stepOutBeside(bot, boss, 100, slam, 400)!;
    expect(slam.some((danger) => danger(to.x, to.y))).toBe(false);
    expect(Math.hypot(to.x - bot.x, to.y - bot.y)).toBeLessThan(140);
    expect(Math.hypot(to.x - boss.x, to.y - boss.y)).toBeLessThan(260);
  });

  it("walks back into reach once the way is clear, and waits at an attack's edge until then", () => {
    const outside = { x: 600, y: 450 };
    expect(fightClose(outside, boss, 100, [], 400)).toEqual({ x: 1, y: 0 });
    expect(fightClose({ x: 590, y: 450 }, boss, 100, slam, 400)).toEqual({
      x: 0,
      y: 0,
    });
  });

  it("leaves the walk alone in reach with nothing drawn", () => {
    expect(fightClose({ x: 720, y: 450 }, boss, 100, [], 400)).toBeUndefined();
  });
});

describe("which bosses a close-range stand-in fights beside", () => {
  /** A close-range climber at zone `zone`'s boss, 300 px off, nothing drawn. */
  const stepAtBoss = (zone: number, friendDown = false) => {
    const a = createSpireArena(`BESIDE${zone}`, zone);
    a.add("p0", "P0", "cindrake");
    a.add("p1", "P1", "voltkit");
    a.configureSpire({ startFloor: zone * 10, ceiling: zone * 10 });
    a.start();
    const room = a as unknown as {
      bossFloor(): boolean;
      boss(): { x: number; y: number };
      closeStep(bot: unknown, dangers: unknown[]): unknown;
    };
    const [bot, friend] = a.players.filter((p) => !p.raidBoss);
    room.bossFloor = () => true;
    room.boss = () => ({ x: 800, y: 450, hp: 100 }) as never;
    a.raid.warnings = [];
    Object.assign(bot, { x: 500, y: 450 });
    if (friendDown) friend.hp = 0;
    return room.closeStep(bot, []);
  };

  it("Cragmuff and Inkpurr only: the others' own answers come first", () => {
    const beside = [1, 2, 3, 4, 5, 6, 7].filter((zone) => stepAtBoss(zone));
    expect(beside).toEqual([1, 3]);
  });

  it("not while a friend is down", () => {
    expect(stepAtBoss(1, true)).toBeUndefined();
  });
});
