// A Keeper's phase that can be lost (apps/server/src/story/keepers/
// phase-goes.ts), tried in every raid's own room with a phase made up for
// it: a lost go gives an ally's line and starts again at once, from the
// phase's beginning; after three it eases; the player's health stops at 1;
// and the boss bar shows its count.
import { beforeEach, describe, expect, it } from "vitest";
import { RULES, type Fighter } from "../../packages/shared/src/index";
import type { RaidAttack } from "../../packages/shared/src/raid";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";
import { STORY_LINES } from "../../packages/shared/src/story/lines";
import { createRaidArena, RAID_ROOMS } from "../../apps/server/src/raid-bosses";
import type { RaidArena } from "../../apps/server/src/raid";
import {
  phaseInGoes,
  type GoContext,
  type PhasePlan,
} from "../../apps/server/src/story/keepers/phase-goes";
import { raidHudView, resetRaidHud } from "../../apps/client/src/raid-hud";
import { resetHealthTrails } from "../../apps/client/src/raid-health-trail";
import { setLocale } from "../../apps/client/src/i18n";

const BOSSES = Object.keys(RAID_ROOMS) as RaidBossId[];
const { roomForOne, comingOrWhat, notLooking } = STORY_LINES;

/** The boss's room at its phase, with its last go's context to act through. */
function phase(boss: RaidBossId, plan: Partial<PhasePlan> = {}) {
  const arena = createRaidArena("GOES", boss);
  const me = arena.add("me", "Ana", "voltkit");
  const ally = arena.add("ally", "Sol", "sunbara");
  const goes: GoContext[] = [];
  let act: ((ctx: GoContext) => void) | undefined;
  arena.storyPhase = phaseInGoes(
    { playerId: "me" },
    {
      at: 0.05,
      of: 9,
      opens: notLooking,
      again: [roomForOne, comingOrWhat],
      go: (ctx) => {
        goes.push(ctx);
        return { step: (now) => (act?.(now), (act = undefined)) };
      },
      ...plan,
    },
  );
  arena.start();
  arena.phase = "playing";
  arena.raid.phase = 3;
  const bosses = arena.players.filter((p) => p.raidBoss);
  /** The next tick's go does this. */
  const next = (what: (ctx: GoContext) => void) => {
    act = what;
    arena.tick();
  };
  const wait = (seconds: number) => {
    for (let i = 0; i < seconds * RULES.tick; i++) arena.tick();
  };
  const strike = (p: Fighter, amount = 1e6) =>
    arena.damage(p, amount, p.raidBoss ? "me" : arena.raid.bossId);
  const hold = () => {
    for (const b of bosses) strike(b);
    arena.tick();
  };
  return { arena, me, ally, bosses, goes, next, wait, strike, hold };
}
/** Until the go after a lost one: its pause, and a tick to start it. */
const PAUSE = 1.1;

describe.each(BOSSES)("in %s's room", (boss) => {
  it("holds at its line, and can't be hit", () => {
    const { arena, bosses, strike, hold } = phase(boss);
    for (const b of bosses) {
      expect(arena.raid.story?.holding).toBe(false);
      strike(b);
      // Stopped at the line, each twin at its own, never knocked out.
      expect(b.hp).toBeCloseTo((arena.raid.maxHp / bosses.length) * 0.05, 5);
    }
    hold();
    expect(arena.raid.story).toMatchObject({ holding: true, done: 0, of: 9 });
    expect(arena.raid.message).toBe(notLooking);
    const left = bosses.map((b) => b.hp);
    for (const b of bosses) strike(b);
    expect(bosses.map((b) => b.hp)).toEqual(left);
  });

  it("stops the player's health at 1 while it holds, and nobody else's", () => {
    const { arena, me, ally, strike, hold } = phase(boss);
    strike(me);
    expect(me.hp).toBe(0);
    hold();
    // The phase finds everyone on their feet.
    expect(me.hp).toBeGreaterThan(1);
    strike(me);
    expect(me.hp).toBe(1);
    strike(me);
    expect(me.hp).toBe(1);
    strike(ally);
    expect(ally.hp).toBe(0);
    expect(arena.phase).toBe("playing");
  });

  it("casts the boss's own attack on the phase's clock, and lands it", () => {
    const attack: Record<RaidBossId, RaidAttack> = {
      grumblecrag: "slam",
      tidewyrm: "volley",
      gloomshade: "volley",
      somnara: "lullaby",
      prismatail: "glare",
      emberwing: "wing-gust",
      "storm-twins": "chain-lightning",
    };
    const { arena, me, next, wait, hold } = phase(boss);
    hold();
    next((ctx) => ctx.cast(attack[boss], me));
    const [w] = arena.raid.warnings;
    expect(w).toBeDefined();
    // It waits for the phase to land it, and lands once.
    wait(6);
    expect(arena.raid.warnings).toContain(w);
    next((ctx) => ctx.land());
    expect(arena.raid.warnings).not.toContain(w);
  });
});

describe("a go that is lost", () => {
  it("gives an ally's line, and starts again from the phase's beginning", () => {
    const { arena, ally, goes, next, wait, strike, hold } =
      phase("grumblecrag");
    hold();
    expect(goes).toHaveLength(1);
    next((ctx) => {
      ctx.count(4);
      ctx.warn("share", 800, 450, 100, 9);
    });
    expect(arena.raid.story).toMatchObject({ done: 4, tries: 0 });
    strike(ally);
    next((ctx) => ctx.lose());
    expect(arena.raid.message).toBe(roomForOne);
    expect(arena.raid.story).toMatchObject({ holding: true, tries: 1 });
    expect(arena.raid.warnings).toEqual([]);
    wait(PAUSE);
    expect(goes).toHaveLength(2);
    expect(arena.raid.story).toMatchObject({ done: 0, of: 9 });
    expect(ally.hp).toBeGreaterThan(0);
    // The phase's beginning, never the fight's.
    expect(arena.raid.phase).toBe(3);
  });

  it("is over: it counts nothing more, and is lost once", () => {
    const { arena, next, hold } = phase("grumblecrag");
    hold();
    next((ctx) => {
      ctx.lose();
      ctx.lose();
      ctx.count(9);
    });
    expect(arena.raid.story).toMatchObject({ tries: 1, done: 0 });
  });

  it.each([
    ["after the third", {}, [false, false, false, true, true]],
    ["when its Keeper says", { easesAfter: 1 }, [false, true, true, true]],
    ["never", { easesAfter: "never" }, [false, false, false, false, false]],
  ] as const)("eases the phase %s", (_, plan, eased) => {
    const { arena, goes, next, wait, hold } = phase("grumblecrag", plan);
    hold();
    for (const [lost, easy] of eased.entries()) {
      expect(goes[lost]).toMatchObject({ lost, eased: easy });
      expect(!!arena.raid.story!.eased).toBe(easy);
      next((ctx) => ctx.lose());
      // The last line is the one that repeats.
      expect(arena.raid.message).toBe(lost ? comingOrWhat : roomForOne);
      wait(PAUSE);
    }
  });

  it("isn't the fight's end: only the phase ends it", () => {
    const { arena, next, wait, hold } = phase("grumblecrag");
    hold();
    next((ctx) => ctx.lose());
    wait(PAUSE);
    expect(arena.phase).toBe("playing");
    next((ctx) => ctx.finish(true));
    expect(arena.raid.result).toBe("victory");
  });
});

describe("the boss bar", () => {
  beforeEach(async () => {
    await setLocale("en");
    resetRaidHud();
    resetHealthTrails();
  });
  it.each(["grumblecrag", "storm-twins"] as const)(
    "shows %s's count while it holds, not its health",
    (boss) => {
      const { arena, me, next, hold } = phase(boss);
      const view = () => raidHudView(arena.snapshot(), me);
      expect(view().count).toBeUndefined();
      hold();
      next((ctx) => ctx.count(4.9));
      expect(view()).toMatchObject({
        count: { label: "4/9" },
        stormTwins: false,
        twins: [],
      });
      expect(view().health).toBeCloseTo((4.9 / 9) * 100);
    },
  );
  it("keeps the boss's health for a phase that counts nothing", () => {
    const { arena, me, hold } = phase("grumblecrag");
    hold();
    arena.raid.story = { holding: true, tries: 0 };
    expect(raidHudView(arena.snapshot(), me).count).toBeUndefined();
  });
});
