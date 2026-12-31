// Chapter 6's Keeper phase, "A Place to Land" (apps/server/src/story/
// keepers/a-place-to-land.ts), in its own room: three rings held at once,
// yours the first you step into; the count that runs only then; the embers
// and the gale that push you out; the go lost by an empty ring; and
// Lumiwick coming down lit.
import { describe, expect, it } from "vitest";
import { RULES } from "../../packages/shared/src/index";
import type { RaidWarning } from "../../packages/shared/src/raid";
import { storyCatalogProblems } from "../../packages/shared/src/story/catalog";
import { STORY_KEEPER } from "../../packages/shared/src/story/allies";
import { CHAPTER_6 } from "../../packages/shared/src/story/chapters/c6";
import {
  A_PLACE_TO_LAND as P,
  landingSpot,
} from "../../packages/shared/src/story/a-place-to-land";
import { LUMIWICK } from "../../apps/server/src/story/keepers/lumiwick";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import {
  clearSpots,
  gap,
  openLumiwick,
  type LumiwickRoom,
} from "../helpers/lumiwick-room";

const [TOP, LEFT, RIGHT] = [0, 1, 2];
/** The phase, you in ring `i`, playing it as asked. */
function landing(i = LEFT, opts?: Parameters<typeof openLumiwick>[0]) {
  const room = openLumiwick(opts);
  room.hold();
  room.put(room.me, P.rings[i]!);
  room.play(room.asAsked(i));
  room.tick();
  return room;
}
/** Every warning of a kind as it is made, for `seconds`. */
function made(
  room: LumiwickRoom,
  kind: "ember-rain" | "wing-gust",
  seconds: number,
) {
  const seen = new Map<number, RaidWarning>();
  room.until(() => {
    for (const w of room.warned(kind)) if (!seen.has(w.id)) seen.set(w.id, w);
    return (seconds -= 1 / RULES.tick) <= 0;
  }, seconds + 1);
  return [...seen.values()];
}
/** Lose this go: out of your ring until it is over, then back in. */
function lose(room: LumiwickRoom, i = LEFT) {
  const { tries } = room.story();
  room.play(() => ({}));
  room.until(() => {
    room.put(room.me, { x: 200, y: 780 });
    return room.story().tries > tries;
  }, 8);
  room.wait(1.1);
  room.put(room.me, P.rings[i]!);
  room.play(room.asAsked(i));
  room.tick();
}

describe("chapter 6's rows", () => {
  it("are sound, as the chapter they will be", () => {
    const alone = { ...CHAPTER_6, order: 1, after: null };
    expect(storyCatalogProblems([alone])).toEqual([]);
    expect(CHAPTER_6.stages).toHaveLength(8);
  });

  it("give each star its own work: none comes free with the win", () => {
    // Measured with the balance bots (chapters/c6.ts).
    const goals = (id: string) =>
      CHAPTER_6.stages.find((s) => s.id === id)!.goals.slice(1);
    // Alone on a moving circle for 18 s: the foes walk into it all round.
    expect(goals("c6-t5").map((g) => g.kind)).not.toContain("rounds-on-circle");
    // Three Mortars was the most any round landed; the bot lights 6 to 13.
    expect(goals("c6-s2")).toContainEqual({
      kind: "skill-hits",
      skill: "chestnut-mortar",
      most: 1,
    });
    expect(goals("c6-t8")).toContainEqual({ kind: "pillars", times: 8 });
  });

  it("give Lumiwick its own measured health, on the trail and in the Encore", () => {
    const health = (encore: boolean) =>
      openLumiwick({ encore }).arena.partyRule!.health;
    expect(health(false)).toBe(LUMIWICK.health!.trail);
    expect(health(true)).toBe(LUMIWICK.health!.encore);
    expect(health(false)).toBeGreaterThan(STORY_KEEPER.health);
  });
});

describe('"A Place to Land"', () => {
  it("waits for you in the air: nothing falls until you step into a ring", () => {
    const { arena, raid, me, story, hold, put, wait } = openLumiwick();
    hold();
    expect(raid.message).toBe(STORY_LINES.c6NowhereToLand);
    put(me, { x: 300, y: 780 });
    wait(12);
    expect(story()).toMatchObject({ holding: true, tries: 0, done: 0, of: 12 });
    expect(raid.warnings).toEqual([]);
    expect(raid.airborne).toBe(true);
    expect(raid.braziers!.every((b) => b.litUntil <= arena.time)).toBe(true);
  });

  it("tears free of the ground: a grounded, open or torn Lumiwick flies again", () => {
    const { arena, raid, hold } = openLumiwick();
    raid.phase = 3;
    Object.assign(raid, {
      airborne: false,
      permanentGround: true,
      exposedUntil: arena.time + 9,
      staggerUntil: arena.time + 9,
    });
    hold();
    expect(raid).toMatchObject({ airborne: true, permanentGround: false });
    expect(raid.exposedUntil).toBeLessThanOrEqual(arena.time);
    expect(raid.staggerUntil).toBeLessThanOrEqual(arena.time);
  });

  it("the flames gutter: they sink over their time, never out at once", () => {
    const { raid, story, until, put, play, tick, me } = landing(LEFT);
    until(() => (story().done ?? 0) >= 4, 14);
    play(() => ({}));
    until(() => {
      put(me, { x: 300, y: 700 });
      return story().tries === 1;
    }, 6);
    let last = raid.braziers![0]!.progress;
    expect(last).toBeGreaterThan(0.25);
    for (let i = 0; i < P.gutter * RULES.tick; i++) {
      tick();
      const now = raid.braziers![0]!.progress;
      expect(last - now).toBeLessThan(0.1);
      last = now;
    }
    expect(last).toBeLessThan(0.05);
  });

  it("gives you the first ring you step into, Cindrake the nearer of the others", () => {
    const { me, pyranda, cindrake, story, until } = landing(LEFT);
    expect(story().landing!.holders).toEqual([cindrake.id, me.id, pyranda.id]);
    until(() => (story().done ?? 0) > 0, 6);
    expect(gap(cindrake, P.rings[TOP]!)).toBeLessThanOrEqual(P.radius);
    expect(gap(pyranda, P.rings[RIGHT]!)).toBeLessThanOrEqual(P.radius);
  });

  it("counts only while all three rings are held, and stands still meanwhile", () => {
    const { raid, me, story, until, play, put, tick, wait, asAsked } =
      landing(LEFT);
    until(() => (story().done ?? 0) >= 2, 10);
    const before = story().done!;
    // The flames are the count, on all three alike.
    for (const b of raid.braziers!)
      expect(b.progress).toBeCloseTo(before / P.count, 2);
    play(() => ({}));
    for (let i = 0; i < 1.5 * RULES.tick; i++) {
      put(me, { x: 300, y: 700 });
      tick();
    }
    expect(story()).toMatchObject({ done: before, tries: 0 });
    put(me, P.rings[LEFT]!);
    play(asAsked(LEFT));
    wait(0.5);
    expect(story().done!).toBeGreaterThan(before);
  });

  it("is lost when your ring is empty for three seconds, and starts again from its beginning", () => {
    const { raid, arena, me, story, until, play, put, tick } = landing(LEFT);
    until(() => (story().done ?? 0) >= 2, 10);
    play(() => ({}));
    const from = arena.time;
    while (!story().tries && arena.time < from + 5) {
      put(me, { x: 300, y: 700 });
      tick();
    }
    expect(arena.time - from).toBeCloseTo(P.empty, 0);
    expect(raid.message).toBe(STORY_LINES.c6Again);
    for (let i = 0; i < 1.2 * RULES.tick; i++) {
      put(me, { x: 300, y: 700 });
      tick();
      // It never dips on its way to the next go.
      expect(raid.airborne).toBe(true);
    }
    expect(story()).toMatchObject({ holding: true, tries: 1, done: 0 });
    expect(story().landing!.holders).toBeUndefined();
    expect(raid.braziers!.map((b) => b.progress)).toEqual([0, 0, 0]);
  });

  it.each([TOP, LEFT, RIGHT])(
    "is won from ring %i by holding it, and never lost by an ally's",
    (ring) => {
      const { arena, raid, said, story, until } = landing(ring);
      const took = until(() => arena.phase === "finished", 60);
      expect(story().tries).toBe(0);
      expect(raid.result).toBe("victory");
      expect(raid.message).toBe(STORY_LINES.c6Lands);
      expect(said).toContain(STORY_LINES.c6TailUp);
      expect(took).toBeGreaterThan(P.count + P.descent);
      expect(took).toBeLessThan(35);
    },
  );

  it("comes down lit, beside Pyranda's tail, over a slow descent", () => {
    const { arena, raid, pyranda, story, until } = landing(LEFT);
    until(() => story().landing!.wonAt !== undefined, 40);
    const boss = arena.boss()!;
    expect(raid.warnings).toEqual([]);
    expect(raid.braziers!.every((b) => b.litUntil > arena.time)).toBe(true);
    let last = { x: boss.x, y: boss.y };
    const took = until(() => {
      const step = gap(boss, last);
      last = { x: boss.x, y: boss.y };
      expect(step).toBeLessThan(8);
      return arena.phase === "finished";
    }, 10);
    expect(took).toBeGreaterThanOrEqual(P.descent);
    // Beside it, not on it, and both clear of the brazier that hid them.
    expect(gap(boss, landingSpot(pyranda))).toBeLessThan(6);
    expect(gap(pyranda, P.rings[RIGHT]!)).toBeGreaterThan(45);
    for (const ring of P.rings)
      expect(gap(boss, ring)).toBeGreaterThan(P.radius + 30);
    // At 667x375 Pyranda's tag is 75 px wide and the lantern 62, at 0.43
    // screen px to a court px: half of each apart, and they don't touch.
    expect(Math.abs(boss.x - pyranda.x) * 0.43).toBeGreaterThan(
      75 / 2 + 62 / 2,
    );
    expect(boss.hp).toBeGreaterThan(0);
    // The landing is no quick grounding: the raid's own feat stays earned.
    expect(raid.quickGroundings).toBe(0);
  });
});

describe("what pushes back", () => {
  it("says how to stand the gale, as each go's first one gathers", () => {
    const room = landing(LEFT);
    const { raid, warned, until } = room;
    until(() => warned("wing-gust").length > 0, 8);
    expect(raid.message).toBe(STORY_LINES.c6IntoTheWind);
    lose(room);
    expect(raid.message).toBe(STORY_LINES.c6Again);
    until(() => warned("wing-gust").length > 0, 8);
    expect(raid.message).toBe(STORY_LINES.c6IntoTheWind);
  });

  it("the gale comes every five seconds, one gust down each ring", () => {
    const room = landing(LEFT);
    const gales = made(room, "wing-gust", 11);
    const times = [...new Set(gales.map((w) => +w.at.toFixed(2)))];
    expect(times).toHaveLength(2);
    expect(times[1]! - times[0]!).toBeCloseTo(P.gale.every, 1);
    for (const w of gales)
      expect(w.at - w.startedAt!).toBeCloseTo(P.gale.windup, 1);
    expect(gales.slice(0, 3).map((w) => ({ x: w.tx, y: w.ty }))).toEqual(
      P.rings.map(({ x, y }) => ({ x, y })),
    );
  });

  it("the gale blows you out of your ring if you stand, not if you walk into it", () => {
    for (const walks of [false, true]) {
      const room = landing(LEFT);
      const { arena, me, warned, until, play, toward, put, tick } = room;
      until(() => warned("wing-gust").length > 0, 8);
      const { at } = warned("wing-gust")[0]!;
      put(me, P.rings[LEFT]!);
      play(() => (walks ? toward(arena.boss()!) : {}));
      while (arena.time < at - 0.1) {
        put(me, P.rings[LEFT]!);
        tick();
      }
      until(() => !warned("wing-gust").length, 1);
      const off = gap(me, P.rings[LEFT]!);
      if (walks) expect(off).toBeLessThanOrEqual(P.radius);
      else expect(off).toBeGreaterThan(150);
    }
  });

  it("embers fall in every ring, most in Pyranda's, each with a clear spot to step to", () => {
    const room = landing(LEFT);
    const embers = made(room, "ember-rain", 12);
    const inRing = P.rings.map((r) =>
      embers.filter((w) => gap(w, r) <= P.radius),
    );
    expect(inRing.flat()).toHaveLength(embers.length);
    expect(Math.min(...inRing.map((e) => e.length))).toBeGreaterThan(2);
    expect(inRing[RIGHT]!.length).toBeGreaterThan(inRing[LEFT]!.length);
    P.rings.forEach((ring, i) => {
      for (const { startedAt } of inRing[i]!) {
        const together = inRing[i]!.filter(
          (w) => Math.abs(w.startedAt! - startedAt!) < 0.5,
        );
        const open = clearSpots(ring).filter((s) =>
          together.every((w) => gap(w, s) > w.radius + RULES.radius),
        );
        expect(open.length).toBeGreaterThan(0);
      }
    });
    for (const w of embers)
      expect(w.at - w.startedAt!).toBeCloseTo(P.embers.windup, 1);
  });

  it("eases after the third miss: longer warnings, a slower gale", () => {
    const room = landing(LEFT);
    for (let i = 0; i < 3; i++) {
      expect(room.story().eased).toBeUndefined();
      lose(room);
    }
    const steppedIn = room.arena.time;
    expect(room.story()).toMatchObject({ tries: 3, eased: true });
    const [ember] = made(room, "ember-rain", 1);
    expect(ember!.at - ember!.startedAt!).toBeCloseTo(P.embers.easedWindup, 1);
    const [gust] = made(room, "wing-gust", 6);
    expect(gust!.at - steppedIn).toBeCloseTo(P.gale.easedEvery, 1);
  });

  it("an Encore's gale comes every four seconds, and never eases", () => {
    const room = landing(LEFT, { encore: true });
    for (let i = 0; i < 3; i++) lose(room);
    expect(room.story().eased).toBeUndefined();
    const gales = made(room, "wing-gust", 9);
    expect(gales.at(-1)!.at - gales[0]!.at).toBeCloseTo(P.gale.encoreEvery, 1);
    const [ember] = made(room, "ember-rain", 4);
    expect(ember!.at - ember!.startedAt!).toBeCloseTo(P.embers.windup, 1);
  });

  it("nobody falls, however long it takes: you or an ally", () => {
    const { arena, me, story, play, put, tick } = landing(LEFT);
    play(() => ({}));
    for (let i = 0; i < 40 * RULES.tick && arena.phase === "playing"; i++) {
      put(me, P.rings[LEFT]!);
      tick();
      for (const p of arena.heroes()) expect(p.hp).toBeGreaterThan(0);
    }
    expect(story().tries).toBe(0);
  });
});

describe("a bot in your seat (the balance runs)", () => {
  it.each([false, true])("holds a ring and wins (Encore: %s)", (encore) => {
    const { arena, raid, me, brains } = openLumiwick({ encore });
    arena.bots.set("me", [...brains.values()][0]!);
    raid.phase = 3;
    arena.damage(arena.boss()!, 1e6, me.id);
    for (let i = 0; i < 90 * RULES.tick && arena.phase === "playing"; i++)
      arena.tick();
    expect(raid.result).toBe("victory");
  });
});
