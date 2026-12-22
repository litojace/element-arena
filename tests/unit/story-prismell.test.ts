// Chapter 5's Keeper stage (apps/server/src/story/keepers/prismell.ts,
// gray-is-a-color.ts), in its own room: the allies' teamwork before the
// phase, and "Gray Is a Color": the light is carried to the glass pane by
// pane, the Glare and the lances break the beam, a lost go starts again and
// eases, and the last pane lit wins it.
import { describe, expect, it } from "vitest";
import {
  CHARACTERS,
  RULES,
  type CharacterId,
  type Fighter,
} from "../../packages/shared/src/index";
import type { RaidWarning } from "../../packages/shared/src/raid";
import {
  PRISMATAIL,
  prismRayEnd,
} from "../../packages/shared/src/raid-prismatail";
import { CHAPTER_5 } from "../../packages/shared/src/story/chapters/c5";
import { storyCatalogProblems } from "../../packages/shared/src/story/catalog";
import {
  GRAY_IS_A_COLOR as G,
  facesGlass,
} from "../../packages/shared/src/story/gray-is-a-color";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import { REACTION, SLOWEST_RAIDER } from "../../apps/server/src/raid-boss-aim";
import type { PrismatailArena } from "../../apps/server/src/raid-prismatail";
import { openSpots } from "../../apps/server/src/story/keepers/gray-is-a-color";
import { openStage } from "../helpers/story-room";

const T8 = CHAPTER_5.stages.find((s) => s.id === "c5-t8")!;
type Spot = { x: number; y: number };

function open(encore = false, pick: CharacterId = "voltkit") {
  const room = openStage(T8, { encore, pick });
  const arena = room.arena as unknown as PrismatailArena;
  const ally = (who: CharacterId) =>
    arena.heroes().find((p) => p.character === who && p.id !== "me")!;
  /** Where you stand and look, held every tick; none: as you were. */
  let hands: (() => { at?: Spot; aim: Spot }) | undefined;
  const said = new Set<string>();
  const tick = () => {
    if (hands) {
      const { at, aim } = hands();
      if (at) Object.assign(room.me, at, { vx: 0, vy: 0 });
      room.me.lastInput = {
        ...room.me.lastInput,
        aimX: aim.x,
        aimY: aim.y,
      };
      room.me.angle = Math.atan2(aim.y - room.me.y, aim.x - room.me.x);
    }
    arena.tick();
    said.add(arena.raid.message);
  };
  const wait = (seconds: number) => {
    for (let i = 0; i < seconds * RULES.tick; i++) tick();
  };
  const until = (so: () => boolean, seconds = 60) => {
    for (let i = 0; i < seconds * RULES.tick && !so(); i++) tick();
    expect(so()).toBe(true);
  };
  const hold = () => {
    arena.raid.phase = 3;
    arena.damage(arena.boss()!, 1e6, "me");
    tick();
    expect(arena.raid.story?.holding).toBe(true);
  };
  const play = (how: typeof hands) => (hands = how);
  const story = () => arena.raid.story!;
  const lances = () =>
    arena.raid.warnings.filter((w) => w.kind === "prism-lance");
  const glare = () => arena.raid.warnings.find((w) => w.kind === "glare");
  /** You, on your ring, looking at the glass. */
  const onGlass = () => ({ at: G.ring as Spot, aim: G.glass as Spot });
  const lookAway = () => ({
    at: G.ring as Spot,
    aim: { x: G.ring.x, y: G.ring.y + 200 },
  });
  /** Your turn at it, as asked: away from a Glare, into a gap of a fan. */
  const asAsked = () => {
    const gap = lances().length ? openSpots(lances())[0] : undefined;
    return { ...(glare() ? lookAway() : onGlass()), at: gap ?? G.ring };
  };
  return {
    ...room,
    arena,
    lumoth: ally("lumoth"),
    halcyra: ally("halcyra"),
    said,
    tick,
    wait,
    until,
    hold,
    play,
    story,
    lances,
    glare,
    onGlass,
    lookAway,
    asAsked,
  };
}
type Room = ReturnType<typeof open>;

/** The phase, the light in your hands. */
function carrying(room: Room) {
  room.hold();
  room.play(room.asAsked);
  room.until(() => !!room.story().glass?.held, 12);
}

describe("chapter 5's rows", () => {
  it("are sound, as the chapter they will be", () => {
    const alone = { ...CHAPTER_5, order: 1, after: null };
    expect(storyCatalogProblems([alone])).toEqual([]);
    expect(CHAPTER_5.stages).toHaveLength(8);
  });
});

describe("the allies' teamwork before the phase", () => {
  const put = (p: Fighter, at: Spot) => Object.assign(p, at, { vx: 0, vy: 0 });

  /** A mirror that sends the light back where it came from. */
  const BACK = Math.PI;

  it("Halcyra stands as a link between the skylight and you", () => {
    const room = open();
    const { arena, me, halcyra, tick } = room;
    arena.raid.warnings = [];
    let linked = false;
    for (let i = 0; i < 20 * RULES.tick && !linked; i++) {
      put(me, { x: 880, y: 450 });
      tick();
      const reach = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, a.y - b.y);
      linked =
        reach(halcyra, PRISMATAIL.source) <= PRISMATAIL.range &&
        reach(halcyra, me) <= PRISMATAIL.range;
    }
    expect(linked).toBe(true);
  });

  it("Lumoth's Radiant Flare goes off as you take the light, once a chapter", () => {
    const { arena, me, lumoth, said, tick } = open();
    let flares = 0;
    for (let i = 0; i < 20 * RULES.tick; i++) {
      put(me, { x: PRISMATAIL.source.x + 60, y: PRISMATAIL.source.y });
      me.hp = 100;
      const before = lumoth.stats.ults ?? 0;
      tick();
      if ((lumoth.stats.ults ?? 0) > before && !flares++) lumoth.ult = 0;
    }
    expect(arena.raid.phase).toBe(1);
    expect(flares).toBeGreaterThan(0);
    expect(said).toContain(STORY_LINES.c5Sharing);
  });

  /**
   * Seconds of the shield up (every mirror but `free` held the wrong way)
   * and nothing about to land, you at `at`.
   */
  const calmly = (
    room: Room,
    seconds: number,
    at: Spot,
    { health = 1, free }: { health?: number; free?: number } = {},
  ) => {
    const { arena, me, tick } = room;
    for (let i = 0; i < seconds * RULES.tick; i++) {
      arena.raid.warnings = [];
      arena.raid.mirrors!.forEach((m, j) => {
        if (j !== free) m.angle = BACK;
      });
      put(me, at);
      me.hp = CHARACTERS[me.character].health * health;
      tick();
    }
  };
  const byTheSkylight = {
    x: PRISMATAIL.source.x + 120,
    y: PRISMATAIL.source.y,
  };
  it("Halcyra cuts a lance locked on you while you carry the light", () => {
    const room = open();
    const { arena, me, said, tick } = room;
    const holdTheLight = () => {
      // The shield stays up: an open heart takes no light.
      for (const m of arena.raid.mirrors!) m.angle = BACK;
      put(me, { x: PRISMATAIL.source.x + 60, y: PRISMATAIL.source.y });
      me.hp = CHARACTERS[me.character].health;
      tick();
    };
    for (let i = 0; i < 2 * RULES.tick; i++) holdTheLight();
    // A new chapter: she cuts one lance in each, and may have had this one's.
    arena.raid.warnings = [];
    arena.raid.phase = 2;
    room.halcyra.charge = undefined;
    // The raid's own lance, sent now rather than waited for.
    const boss = arena.boss()!;
    const end = prismRayEnd(boss, me);
    const lance = (
      arena as unknown as {
        warn: (kind: string, ...at: number[]) => RaidWarning;
      }
    ).warn(
      "prism-lance",
      boss.x,
      boss.y,
      end.x,
      end.y,
      PRISMATAIL.lance.width,
      PRISMATAIL.lance.delay,
    );
    while (arena.raid.warnings.includes(lance)) holdTheLight();
    expect(arena.time).toBeLessThan(lance.at - 0.05);
    for (let i = 0; i < RULES.tick / 2; i++) holdTheLight();
    expect(said).toContain(STORY_LINES.c5LanesCut);
  });

  const lightEndsAt = (room: Room, p: Fighter) =>
    room.arena.raid.lightLinks!.some(
      (l) => Math.hypot(l.tx - p.x, l.ty - p.y) < RULES.radius,
    );

  it("the light is yours while you are well, and an ally's once you are hurt", () => {
    const room = open();
    calmly(room, 4, byTheSkylight);
    expect(lightEndsAt(room, room.me)).toBe(true);
    calmly(room, 4, byTheSkylight, { health: 0.5 });
    expect(lightEndsAt(room, room.halcyra)).toBe(true);
    expect(room.arena.raid.lightLinks![0]).toMatchObject({
      tx: room.halcyra.x,
      ty: room.halcyra.y,
    });
  });

  it("the light doesn't burn the ally who carries it", () => {
    const room = open();
    calmly(room, 1, byTheSkylight, { health: 0.5 });
    const before = room.halcyra.hp;
    calmly(room, 5, byTheSkylight, { health: 0.5 });
    expect(lightEndsAt(room, room.halcyra)).toBe(true);
    expect(room.halcyra.hp).toBeGreaterThanOrEqual(before);
  });

  it("an ally turns a mirror you aren't at, and leaves yours to you", () => {
    const turned = (you: Spot) => {
      const room = open();
      calmly(room, 1, you);
      calmly(room, 6, you, { free: 0 });
      return room.arena.raid.mirrors![0].angle !== BACK;
    };
    expect(turned({ x: 350, y: 300 })).toBe(true);
    expect(turned({ x: 520, y: 300 })).toBe(false);
  });

  it("no ally opens the shield for you: the light goes through a mirror", () => {
    const room = open();
    let opened = false;
    for (let i = 0; i < 12; i++) {
      calmly(room, 1, byTheSkylight);
      opened ||= room.arena.raid.exposedUntil > 0;
    }
    expect(opened).toBe(false);
  });

  it("the allies come and help you up when you are down", () => {
    const room = open();
    const { arena, me, tick } = room;
    calmly(room, 1, { x: 1000, y: 760 });
    arena.damage(me, 1e4, arena.boss()!.id);
    expect(me.hp).toBeLessThanOrEqual(0);
    for (let i = 0; i < 15 * RULES.tick && me.hp <= 0; i++) {
      arena.raid.warnings = [];
      tick();
    }
    expect(me.hp).toBeGreaterThan(0);
  });
});

describe('"Gray Is a Color"', () => {
  it("waits for you: nothing flashes or fills until you take the light", () => {
    const { arena, me, story, wait, hold, play } = open();
    hold();
    expect(arena.raid.message).toBe(STORY_LINES.c5WontDim);
    play(() => ({ at: { x: 300, y: 700 }, aim: { x: 0, y: 700 } }));
    wait(15);
    expect(story()).toMatchObject({ holding: true, tries: 0, done: 0, of: 7 });
    expect(arena.raid.warnings).toEqual([]);
    expect(me.hp).toBeGreaterThan(1);
  });

  it("runs the light from the skylight through both allies to you and the glass", () => {
    const room = open();
    carrying(room);
    const { arena, halcyra, lumoth, me } = room;
    const ends = [halcyra, lumoth, me, G.glass];
    const links = arena.raid.lightLinks!;
    expect(links).toHaveLength(ends.length);
    // The light is drawn as the tick begins: a walking ally is a step on.
    links.forEach((l, i) =>
      expect(Math.hypot(l.tx - ends[i]!.x, l.ty - ends[i]!.y)).toBeLessThan(15),
    );
    for (const l of arena.raid.lightLinks!.slice(0, 3))
      expect(Math.hypot(l.tx - l.x, l.ty - l.y)).toBeLessThanOrEqual(
        PRISMATAIL.range + G.ring.radius,
      );
  });

  it("fills a pane every second and a half, and none while you look away", () => {
    const room = open();
    carrying(room);
    const { story, wait, play, onGlass, lookAway } = room;
    play(onGlass);
    wait(1.6);
    expect(Math.floor(story().done!)).toBe(1);
    play(lookAway);
    room.tick();
    const kept = story().done!;
    wait(1.5);
    expect(story()).toMatchObject({ tries: 0, done: kept });
  });

  it.each([false, true])("is won with the seventh pane (Encore: %s)", (e) => {
    const room = open(e);
    carrying(room);
    const { arena, run, story, said, until } = room;
    until(() => story().glass?.wonAt !== undefined, 40);
    expect(story()).toMatchObject({ tries: 0, done: 7 });
    expect(arena.phase).toBe("playing");
    until(() => arena.phase === "finished", G.ending + 1);
    expect(arena.raid).toMatchObject({
      result: "victory",
      message: STORY_LINES.c5Dims,
    });
    expect(said).toContain(STORY_LINES.c5NotLooking);
    expect(said).toContain(STORY_LINES.c5LanesCut);
    expect(run.stars & 0b100).toBe(0b100);
  });

  it.each([
    ["the Glare blinds you", (r: Room) => r.play(r.onGlass)],
    [
      "a lance hits you, at 1 health too",
      (r: Room) => {
        r.me.hp = 1;
        r.play(() => (r.glare() ? r.lookAway() : r.onGlass()));
      },
    ],
    [
      "you leave your ring for a second",
      (r: Room) =>
        r.play(() => ({ at: { x: G.ring.x, y: 700 }, aim: G.glass })),
    ],
  ])("is lost when %s, and starts again", (_, how) => {
    const room = open();
    carrying(room);
    how(room);
    const { arena, story, until, wait } = room;
    until(() => story().tries === 1, 10);
    expect(arena.raid.message).toBe(STORY_LINES.c5Again);
    room.play(room.lookAway);
    wait(1.2);
    expect(story()).toMatchObject({ holding: true, done: 0, of: 7 });
  });

  it("keeps the beam for a step out of the ring", () => {
    const room = open();
    carrying(room);
    const { play, wait, story, asAsked } = room;
    play(() => ({ at: { x: G.ring.x, y: 600 }, aim: G.glass }));
    wait(0.8);
    play(asAsked);
    wait(1);
    expect(story().tries).toBe(0);
  });

  it("eases after three lost goes: a longer wind-up, one lane; an Encore never", () => {
    for (const encore of [false, true]) {
      const room = open(encore);
      carrying(room);
      for (let lost = 1; lost <= 3; lost++) {
        room.play(room.onGlass);
        room.until(() => room.story().tries === lost, 12);
      }
      room.play(room.asAsked);
      room.until(() => !!room.glare(), 12);
      const { at, startedAt } = room.glare()!;
      expect(at - startedAt!).toBeCloseTo(
        encore ? G.glare.windup : G.glare.easedWindup,
        1,
      );
      room.until(() => room.lances().length > 0, 12);
      expect(room.lances()).toHaveLength(encore ? 3 : 1);
    }
  });

  it("Halcyra cuts every lane of the second fan, wherever you stand, and only that one", () => {
    for (const [dx, dy] of [
      [0, 0],
      [-55, 0],
      [0, -55],
      [0, 55],
      [55, 0],
    ] as const) {
      const room = open();
      carrying(room);
      const { until, lances, arena, story } = room;
      room.play(() => {
        const { at, aim } = room.asAsked();
        const mine = { x: G.ring.x + dx, y: G.ring.y + dy };
        return { at: lances().length ? at : mine, aim };
      });
      const landed = [1, 2].map(() => {
        until(() => lances().length === 3, 12);
        const { at } = lances()[0]!;
        until(() => lances().length === 0, 2);
        return arena.time >= at - 0.05;
      });
      expect(landed, `standing ${dx},${dy} off`).toEqual([true, false]);
      expect(story().tries).toBe(0);
    }
  });

  it("drops nobody: an ally hit by a lane stays up", () => {
    const room = open();
    carrying(room);
    const { arena, lumoth, halcyra } = room;
    for (const p of [lumoth, halcyra]) arena.damage(p, 1e6, arena.raid.bossId);
    expect(Math.min(lumoth.hp, halcyra.hp)).toBe(1);
  });

  it("works for whoever you play, one of its allies too", () => {
    for (const pick of ["lumoth", "halcyra"] as const) {
      const room = open(false, pick);
      carrying(room);
      room.until(() => room.story().glass?.wonAt !== undefined, 40);
    }
  });

  it("always leaves a gap in your ring the slowest raider can reach", () => {
    const room = open();
    const boss = { ...room.arena.boss()!, ...G.keeper };
    for (let r = 0; r <= G.ring.radius; r += 13)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const you = {
          x: G.ring.x + Math.cos(a) * r,
          y: G.ring.y + Math.sin(a) * r,
        };
        const aim = Math.atan2(you.y - boss.y, you.x - boss.x);
        const fan = [-1, 0, 1].map((k) => ({
          x: boss.x,
          y: boss.y,
          tx: boss.x + Math.cos(aim + k * G.lances.spread) * 900,
          ty: boss.y + Math.sin(aim + k * G.lances.spread) * 900,
          radius: PRISMATAIL.lance.width,
        })) as unknown as RaidWarning[];
        const nearest = Math.min(
          ...openSpots(fan).map((s) => Math.hypot(s.x - you.x, s.y - you.y)),
        );
        expect(
          nearest,
          `${Math.round(you.x)},${Math.round(you.y)}`,
        ).toBeLessThan(SLOWEST_RAIDER * (PRISMATAIL.lance.delay - REACTION));
      }
  });

  it("faces the glass anywhere in your ring by aiming at Prismell", () => {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const you = {
        x: G.ring.x + Math.cos(a) * G.ring.radius,
        y: G.ring.y + Math.sin(a) * G.ring.radius,
      };
      const at = Math.atan2(G.keeper.y - you.y, G.keeper.x - you.x);
      expect(facesGlass(you, at, G.keeper)).toBe(true);
      // Look away (the button turns you right round) is always off it.
      expect(facesGlass(you, at + Math.PI, G.keeper)).toBe(false);
    }
  });
});
