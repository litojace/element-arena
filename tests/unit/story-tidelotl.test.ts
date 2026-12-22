// Chapter 2's Keeper stage (apps/server/src/story/keepers/tidelotl.ts,
// nobody-leaves.ts), in its own room: who the Bubble Prisons seal, the
// allies' teamwork before the phase, and "Nobody Leaves": the king's
// bubble needs three pips of each of you, the phase can be lost (the bubble
// crosses the reef line) and starts again with the sea going out, eases
// after three lost goes, and ends when the last pip lights.
import { beforeEach, describe, expect, it } from "vitest";
import { RULES, type Fighter } from "../../packages/shared/src/index";
import { TIDEWYRM } from "../../packages/shared/src/raid";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import {
  NOBODY_LEAVES as N,
  seaLevel,
} from "../../packages/shared/src/story/nobody-leaves";
import { TidewyrmArena } from "../../apps/server/src/raid-tidewyrm";
import { openStage } from "../helpers/story-room";

function open(encore = false) {
  const room = openStage(
    {
      id: "c9-t8",
      kind: "keeper",
      place: { raid: "tidewyrm" },
      foes: [],
      allies: ["tidefin", "glacelle"],
    },
    { encore },
  );
  const arena = room.arena as unknown as TidewyrmArena;
  const [tidefin, glacelle] = ["tidefin", "glacelle"].map((c) =>
    arena.heroes().find((p) => p.character === c && p.id !== "me")!,
  );
  const wait = (seconds: number, each?: () => void) => {
    for (let i = 0; i < seconds * RULES.tick; i++) {
      each?.();
      arena.tick();
    }
  };
  /** Until it is so (or a test's patience runs out). */
  const until = (so: () => boolean, seconds = 60, each?: () => void) => {
    for (let i = 0; i < seconds * RULES.tick && !so(); i++) {
      each?.();
      arena.tick();
    }
    expect(so()).toBe(true);
  };
  const hold = () => {
    arena.raid.phase = 3;
    arena.damage(arena.boss()!, 1e6, "me");
    arena.tick();
    expect(arena.raid.story?.holding).toBe(true);
  };
  /** A press of the attack from beside a spot, as a player's input is. */
  const swingAt = (p: Fighter, at: { x: number; y: number }) => {
    Object.assign(p, { x: at.x, y: at.y + 90, vx: 0, vy: 0 });
    p.lastInput = { ...p.lastInput, basic: true, aimX: at.x, aimY: at.y };
  };
  const rescue = () => arena.raid.story!.rescue!;
  const prisonOf = (p: Fighter) =>
    arena.raid.prisons?.find((q) => q.playerId === p.id);
  return {
    ...room,
    arena,
    tidefin,
    glacelle,
    wait,
    until,
    hold,
    swingAt,
    rescue,
    prisonOf,
  };
}
type Room = ReturnType<typeof open>;

/** The phase, with the king in its bubble and both friends in theirs. */
function kingSealed(room: Room) {
  room.hold();
  room.until(() => !!room.rescue().king);
  expect(room.arena.raid.prisons).toHaveLength(2);
}
/** You free both friends, then light your own three pips. */
function popEveryone({
  arena,
  me,
  until,
  swingAt,
  rescue,
  prisonOf,
  ...r
}: Room) {
  for (const friend of [r.tidefin, r.glacelle])
    until(
      () => !prisonOf(friend),
      8,
      () => swingAt(me, prisonOf(friend)!),
    );
  until(
    () => arena.raid.story!.rescue!.king?.pips.me === N.king.pipsEach,
    8,
    () => rescue().king && swingAt(me, rescue().king!),
  );
}

describe("Tidelotl's Bubble Prisons in the story", () => {
  it("seal you first, then a friend, in turn", () => {
    const { arena, tidefin, me } = open();
    const target = () =>
      arena.storyCues!.target!(
        arena["storyContext"](),
        "prison",
        arena.heroes(),
      );
    const seal = (p: Fighter) => {
      arena["startAttack"]("prison", p);
      while (!arena.raid.prisons?.length) arena.tick();
      arena.freeFromPrison(p.id, true);
    };
    expect(target()).toBe(me);
    seal(me);
    expect(arena.sealed).toEqual(["me"]);
    expect(target()).toBe(tidefin);
    seal(tidefin);
    expect(target()).toBe(me);
  });

  it("come both ways before Turning Tide is over, whatever the deck deals", () => {
    const { arena, wait } = open();
    // It stays there: nobody hurts it further.
    const kept = arena.raid.maxHp * 0.6;
    wait(75, () => {
      arena.boss()!.hp = kept;
      for (const p of arena.heroes()) p.hp = Math.max(p.hp, 80);
    });
    expect(arena.raid.phase).toBe(2);
    expect(arena.sealed[0]).toBe("me");
    expect(arena.sealed[1]).not.toBe("me");
  });
});

describe("the allies beside you", () => {
  it("say so as the nearer one comes to pop you out, once", () => {
    const { arena, me, tidefin, glacelle, until, wait } = open();
    Object.assign(me, { x: 400, y: 700 });
    Object.assign(tidefin, { x: 1300, y: 700 });
    Object.assign(glacelle, { x: 560, y: 700 });
    arena["startAttack"]("prison", me);
    until(() => arena.raid.message === STORY_LINES.c2GlacelleKeepMashing, 3);
    arena.raid.message = "";
    until(() => !arena.raid.prisons?.length, 5);
    wait(0.2);
    expect(arena.raid.message).not.toBe(STORY_LINES.c2GlacelleKeepMashing);
  });

  it("share your island at High Tide, two on each", () => {
    const { arena, me, tidefin, glacelle, wait } = open();
    arena.nextAttack = Infinity;
    const isle = arena.raid.islands![0];
    Object.assign(me, { x: isle.x, y: isle.y });
    Object.assign(tidefin, { x: isle.x + 200, y: isle.y + 60 });
    Object.assign(glacelle, { x: isle.x + 420, y: isle.y + 60 });
    arena["startAttack"]("hightide", me);
    wait(4, () => (arena.nextAttack = Infinity));
    expect(arena.islandAt(me.x, me.y)).toBe(isle);
    expect(arena.islandAt(tidefin.x, tidefin.y)).toBe(isle);
    expect(arena.islandAt(glacelle.x, glacelle.y)).not.toBe(isle);
    expect(arena.islandAt(glacelle.x, glacelle.y)).toBeTruthy();
  });

  it("Tidefin leaves its double on an island for the dive, and it strands", () => {
    const { arena, tidefin, glacelle, me, until } = open();
    const isle = arena.raid.islands![0];
    Object.assign(tidefin, { x: isle.x, y: isle.y });
    Object.assign(me, { x: 1200, y: 800 });
    Object.assign(glacelle, { x: 1250, y: 800 });
    arena["startAttack"]("dive", tidefin);
    until(() => arena.raid.message === STORY_LINES.c2WhichOne, 2);
    until(() => (arena.raid.strands ?? 0) === 1, 4);
    const boss = arena.boss()!;
    expect(arena.islandAt(boss.x, boss.y)).toBe(isle);
    expect(Math.hypot(tidefin.x - boss.x, tidefin.y - boss.y)).toBeGreaterThan(
      TIDEWYRM.dive.radius,
    );
  });

  it("Glacelle blooms on a stranded Tidelotl", () => {
    const { arena, glacelle, until } = open();
    const isle = arena.raid.islands![1];
    Object.assign(glacelle, { x: isle.x + 200, y: isle.y });
    Object.assign(arena.boss()!, { x: isle.x, y: isle.y });
    arena.raid.exposedUntil = arena.time + 4;
    until(() => arena.raid.message === STORY_LINES.c2Pretty, 1);
  });

  it("keep every island above water, however long Storm Surge lasts", () => {
    const { arena, wait } = open();
    const kept = arena.raid.maxHp * 0.3;
    wait(TIDEWYRM.soloSinkEvery * 2 + 5, () => {
      arena.boss()!.hp = kept;
      for (const p of arena.heroes()) p.hp = Math.max(p.hp, 80);
    });
    expect(arena.raid.phase).toBe(3);
    expect(arena.raid.islands!.some((i) => i.gone)).toBe(false);
  });
});

describe("Nobody Leaves", () => {
  let room: Room;
  beforeEach(() => {
    room = open();
  });

  it("begins with the sea going out and Tidelotl left on the mosaic", () => {
    const { arena, hold, until, rescue } = room;
    arena.raid.islands![2].sunk = true;
    hold();
    expect(arena.raid.message).toBe(STORY_LINES.c2TideOut);
    expect(arena.raid.islands!.some((i) => i.sunk)).toBe(false);
    expect(arena.raid.submerged).toBe(true);
    // It is left behind with the last of the sea still running off.
    until(() => !arena.raid.submerged, 5);
    expect(arena.boss()).toMatchObject(N.mosaic);
    until(() => seaLevel(rescue(), arena.time) === 0, N.ebb);
    expect(rescue().king).toBeUndefined();
  });

  it("seals both friends and then the king, never you, and all drift north", () => {
    kingSealed(room);
    const { arena, me, wait, rescue, tidefin, prisonOf } = room;
    expect(arena.sealed).not.toContain("me");
    const king = rescue().king!.y,
      toSpot = () =>
        Math.min(
          ...N.friends.spots.map((at) =>
            Math.hypot(
              at.x - prisonOf(tidefin)!.x,
              at.y - prisonOf(tidefin)!.y,
            ),
          ),
        ),
      friend = toSpot();
    wait(2);
    expect(rescue().king!.y).toBeLessThan(king - 10);
    expect(arena.boss()!.y).toBe(rescue().king!.y);
    expect(toSpot()).toBeLessThan(friend || 1);
    expect(me.hp).toBeGreaterThan(0);
  });

  it("is lost when the king's bubble crosses the reef line, and starts again", () => {
    kingSealed(room);
    const { arena, until, rescue, me } = room;
    const since = arena.time;
    until(() => arena.raid.story!.tries === 1, N.drift + 3);
    expect(arena.time - since).toBeGreaterThan(N.drift - 2);
    expect(arena.raid.message).toBe(STORY_LINES.c2Again);
    expect(rescue().king).toBeUndefined();
    expect(rescue().sea.out).toBe(false);
    expect(me.hp).toBeGreaterThan(0);
    expect(arena.raid.result).toBeNull();
    // The sea goes out again, and the king is sealed again.
    until(() => rescue().sea.out, 3);
    until(() => !!rescue().king, 8);
    expect(arena.raid.story).toMatchObject({ holding: true, done: 0, of: 9 });
  });

  it("eases after three lost goes: the king drifts slower", () => {
    kingSealed(room);
    const { arena, until, rescue, wait } = room;
    const speed = () => {
      const from = rescue().king!.y;
      wait(2);
      return from - rescue().king!.y;
    };
    const first = speed();
    until(() => arena.raid.story!.tries === 3, 120);
    until(() => !!rescue().king, 10);
    expect(speed()).toBeCloseTo(first * N.easedDrift, 1);
    expect(arena.raid.story!.eased).toBe(true);
  });

  it("can't be finished by the friends alone", () => {
    kingSealed(room);
    const { arena, tidefin, glacelle, rescue, wait } = room;
    for (const p of [tidefin, glacelle]) arena.freeFromPrison(p.id, true);
    wait(15);
    expect(rescue().king!.pips).toMatchObject({
      [tidefin.id]: N.king.pipsEach,
      [glacelle.id]: N.king.pipsEach,
    });
    expect(arena.raid.story!.done).toBe(6);
    expect(arena.raid.result).toBeNull();
  });

  it("isn't yours alone either: your hits light three pips, no more", () => {
    kingSealed(room);
    const { arena, me, swingAt, rescue, wait } = room;
    // Past you the friends' bubbles may roll at first, and take a hit.
    wait(8);
    wait(6, () => swingAt(me, rescue().king!));
    expect(rescue().king!.pips).toEqual({ me: N.king.pipsEach });
    expect(arena.raid.story!.done).toBe(3);
  });

  it("no swing at the king reaches a friend's bubble: each waits on its own side", () => {
    kingSealed(room);
    const { wait, tidefin, glacelle, prisonOf } = room;
    wait(8);
    const at = [tidefin, glacelle].map((p) => prisonOf(p)!);
    expect(at.map((q) => Math.round(q.y))).toEqual(
      N.friends.spots.map((q) => q.y),
    );
    expect(at.map((q) => Math.round(q.x)).sort((a, b) => a - b)).toEqual(
      N.friends.spots.map((q) => q.x),
    );
  });

  it("whichever side your friends start on, no bubble is ever near another", () => {
    // Glacelle's once rolled across the king's from the right.
    for (const x of [N.mosaic.x + 420, N.mosaic.x - 420, N.mosaic.x]) {
      const room = open();
      const { arena, tidefin, glacelle, rescue, until, prisonOf } = room;
      Object.assign(tidefin, { x, y: N.mosaic.y + 90, vx: 0, vy: 0 });
      Object.assign(glacelle, { x: x - 40, y: N.mosaic.y - 40, vx: 0, vy: 0 });
      room.hold();
      const radius = TIDEWYRM.prison.radius;
      let least = Infinity;
      const gap = () => {
        const [a, b] = [tidefin, glacelle].map(prisonOf);
        const king = rescue().king;
        const between = (
          p: typeof a,
          q?: { x: number; y: number },
          r = radius,
        ) =>
          p && q ? Math.hypot(p.x - q.x, p.y - q.y) - radius - r : Infinity;
        least = Math.min(
          least,
          between(a, b),
          between(a, king, N.king.radius),
          between(b, king, N.king.radius),
        );
      };
      until(() => !!rescue().king, 60, gap);
      until(() => !arena.raid.prisons?.length || !rescue().king, 60, gap);
      expect(least, `from ${x}`).toBeGreaterThanOrEqual(N.friends.clear - 1);
    }
  });

  it("each friend you pop out says so", () => {
    kingSealed(room);
    const { arena, me, tidefin, until, swingAt, prisonOf } = room;
    until(
      () => !prisonOf(tidefin),
      5,
      () => swingAt(me, prisonOf(tidefin)!),
    );
    expect(arena.raid.message).toBe(STORY_LINES.c2TidefinOut);
  });

  it("ends when you light the last pip: the fifth island, then the tide", () => {
    kingSealed(room);
    const { arena, until, rescue, glacelle, tidefin, wait } = room;
    for (const p of [tidefin, glacelle]) arena.freeFromPrison(p.id, true);
    until(() => arena.raid.story!.done === 6, 15);
    popEveryone(room);
    expect(arena.raid.story!.done).toBe(9);
    until(() => rescue().islandAt !== undefined, 5);
    expect(arena.boss()!.x).toBeCloseTo(N.mosaic.x);
    until(() => arena.raid.result !== null, N.ending.most + 1);
    expect(arena.raid.result).toBe("victory");
    expect(arena.raid.message).toBe(STORY_LINES.c2TideBack);
    expect(arena.raid.story!.tries).toBe(0);
    for (const p of [tidefin, glacelle])
      expect(Math.hypot(p.x - N.mosaic.x, p.y - N.mosaic.y)).toBeLessThan(
        N.island.radius,
      );
    wait(0.1);
  });

  it("an Encore's king drifts faster", () => {
    const encore = open(true);
    kingSealed(room);
    kingSealed(encore);
    const drift = (r: Room) => {
      const from = r.rescue().king!.y;
      r.wait(2);
      return from - r.rescue().king!.y;
    };
    expect(drift(encore)).toBeCloseTo(drift(room) * N.encoreDrift, 1);
  });
});
