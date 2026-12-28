import { describe, expect, it } from "vitest";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import type { RaidArena } from "../../apps/server/src/raid";
import { raidCue } from "../../apps/client/src/raid-presentation";
import {
  RAID_BOSS_ATTACKS,
  RAID_PING_SECONDS,
  type RaidAttack,
  type RaidBossId,
  type RaidVariant,
} from "../../packages/shared/src/raid";
import { RAID_ASCENDANT_ATTACKS } from "../../packages/shared/src/raid-ascendant";

/*
 * The one line under the boss bar while a teammate signals (Stack, Revive,
 * Bait): the signal takes the line from any hint for as long as it is up,
 * then the hint returns; the line of an attack about to land always wins.
 * Storm Twins, Lumiwick and Prismell always have a hint, so their raiders
 * never read a teammate's signal.
 */
const BOSSES = Object.keys(RAID_BOSS_ATTACKS) as RaidBossId[];
const SIGNAL = "Ally: Stack on me!";
const FIGHTS = BOSSES.flatMap((boss) =>
  (["normal", "ascendant"] as RaidVariant[]).flatMap((variant) =>
    [1, 2, 3].map((phase) => ({ boss, variant, phase })),
  ),
);
type Fight = (typeof FIGHTS)[number];
/** Puzzles, not strikes: their rules are a hint (the dream's test, below). */
const PUZZLES = new Set<RaidAttack>(["dream-sequence", "twin-dream"]);

/** Two raiders in a fight whose boss does nothing on its own. */
function fight({ boss, variant, phase }: Fight): RaidArena {
  const a = createRaidArena("SIGNAL", boss, { variant });
  a.add("me", "Me", "voltkit");
  a.add("ally", "Ally", "tidefin");
  a.configure(1);
  a.start();
  a.phase = "playing";
  a.raid.phase = phase;
  (a as any).started = true;
  (a as any).nextAttack = Infinity;
  return a;
}
const line = (a: RaidArena) => raidCue(a.snapshot(), "me");
/** The line with no signal up, and with the ally's. */
function lines(a: RaidArena) {
  a.raid.pings = [];
  const alone = line(a);
  a.raid.pings = [
    {
      id: 1,
      playerId: "ally",
      kind: "stack",
      until: a.time + RAID_PING_SECONDS,
    },
  ];
  return { alone, signalled: line(a) };
}

describe.each(FIGHTS)("$boss $variant, chapter $phase", (at) => {
  it("shows a teammate's signal in place of the hint, then the hint again", () => {
    const a = fight(at);
    const { alone, signalled } = lines(a);
    expect(alone).not.toBe("");
    expect(signalled).toBe(SIGNAL);
    a.time += RAID_PING_SECONDS;
    expect(line(a)).toBe(alone);
  });
  it("keeps an attack's own line over a signal", () => {
    const kinds: RaidAttack[] =
      (at.variant === "ascendant"
        ? RAID_ASCENDANT_ATTACKS[at.boss]
        : undefined) ?? RAID_BOSS_ATTACKS[at.boss];
    const lost: string[] = [];
    let called = 0;
    for (const kind of kinds.filter((k) => !PUZZLES.has(k))) {
      const a = fight(at);
      const hint = line(a);
      (a as any).startAttack(kind, a.heroes()[0]);
      const { alone, signalled } = lines(a);
      if (alone === hint) continue;
      called++;
      if (signalled !== alone) lost.push(`${kind}: ${alone}`);
    }
    expect(called).toBeGreaterThan(2);
    expect(lost).toEqual([]);
  });
});

/** A chapter 1 fight on the normal boss, with `set` applied to its raid. */
function fightWith(boss: RaidBossId, set: (a: RaidArena) => void) {
  const a = fight({ boss, variant: "normal", phase: 1 });
  set(a);
  return lines(a);
}
describe("what a signal takes the line from, and what it doesn't", () => {
  it.each<[string, RaidBossId, (a: RaidArena) => void]>([
    ["a staggered core", "grumblecrag", (a) => (a.raid.staggerUntil = 99)],
    ["an exposed heart", "prismatail", (a) => (a.raid.exposedUntil = 99)],
    [
      "a rage's announcement",
      "tidewyrm",
      (a) => Object.assign(a.raid, { enrage: 1, enrageAt: a.time }),
    ],
    [
      "another raider in a bubble",
      "tidewyrm",
      (a) => (a.raid.prisons = [{ playerId: "ally" } as any]),
    ],
    [
      "a lantern that is out",
      "gloomshade",
      (a) => (a.raid.lanterns![0].lit = false),
    ],
    [
      "my curse",
      "gloomshade",
      (a) => (a.raid.curses = { me: { stacks: 1, hauntedUntil: 0 } }),
    ],
  ])("takes it from %s", (_, boss, set) => {
    const { alone, signalled } = fightWith(boss, set);
    expect(alone).not.toContain("Stack on me");
    expect(signalled).toBe(SIGNAL);
  });
  it.each<[string, RaidBossId, string, (a: RaidArena) => void]>([
    [
      "haunted",
      "gloomshade",
      "Haunted",
      (a) => (a.raid.curses = { me: { stacks: 0, hauntedUntil: 99 } }),
    ],
    [
      "asleep",
      "somnara",
      "Asleep",
      (a) => (a.raid.drowsy = { me: { stacks: 0, sleepUntil: 99 } as any }),
    ],
    ["dazzled", "prismatail", "Dazzled", (a) => (a.raid.blinded = { me: 99 })],
    [
      "in a bubble",
      "tidewyrm",
      "bubble",
      (a) => (a.raid.prisons = [{ playerId: "me" } as any]),
    ],
  ])("leaves it while I am %s", (_, boss, words, set) => {
    const { alone, signalled } = fightWith(boss, set);
    expect(alone).toContain(words);
    expect(signalled).toBe(alone);
  });
  it("takes it from a dream's rules, not from the rune just called", () => {
    const dreaming = (a: RaidArena) =>
      (a as any).startAttack("dream-sequence", a.heroes()[1]);
    const rules = fightWith("somnara", dreaming);
    expect(rules.alone).toContain("Listen to the Dreamer");
    expect(rules.signalled).toBe(SIGNAL);
    const called = fightWith("somnara", (a) => {
      dreaming(a);
      const { dreamerId, step } = a.raid.dream!;
      a.raid.runeCalls = [
        { playerId: dreamerId, rune: 0, step, until: 99 } as any,
      ];
    });
    expect(called.alone).toContain("called — enter that rune pad");
    expect(called.signalled).toBe(called.alone);
  });
  it("never shows me my own signal", () => {
    const a = fight({ boss: "prismatail", variant: "normal", phase: 1 });
    const { alone } = lines(a);
    a.raid.pings![0].playerId = "me";
    expect(line(a)).toBe(alone);
  });
});
