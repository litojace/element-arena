import { expect, it } from "vitest";
import type { CharacterId, Snapshot } from "@arena/shared";
import {
  RAID_BOSSES,
  type RaidBossId,
} from "../../packages/shared/src/raid-roster";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import { kitOf } from "../../apps/client/src/skill-audio/skill-audio";
import {
  SkillTracker,
  type SkillCue,
} from "../../apps/client/src/skill-audio/skill-tracker";

/** Bosses whose blows borrow a champion's skill for the damage rules. */
const BORROWS: Partial<Record<RaidBossId, string>> = {
  tidewyrm: "riptide-wave",
  gloomshade: "wraith-hunt",
};
const RAIDERS: CharacterId[] = ["tidefin", "duskveil", "halcyra", "pyranda"];
/** Long enough for every boss to land its blows (s). */
const RAID_LASTS = 60;

/** A real raid's snapshots, its raiders standing where the blows fall. */
function* raid(boss: RaidBossId, variant?: "ascendant"): Generator<Snapshot> {
  const arena = createRaidArena("SOUND1", boss, { variant });
  RAIDERS.forEach((c, i) => arena.add(`p${i}`, `P${i}`, c));
  arena.start();
  arena.phase = "playing";
  const maxHp = arena.raid.maxHp;
  for (let t = 0; t < RAID_LASTS; t += 1 / 30) {
    // Nobody falls, and the boss is worn down through its chapters.
    for (const p of arena.players)
      p.hp = p.raidBoss ? maxHp * (1 - (0.9 * t) / RAID_LASTS) : 100;
    arena.tick(1 / 30);
    yield structuredClone(arena.snapshot());
  }
}

for (const boss of Object.keys(RAID_BOSSES) as RaidBossId[])
  for (const variant of [undefined, "ascendant"] as const)
    it(`${variant ?? "raid"} ${boss}: no blow of the boss sounds as a champion's skill`, () => {
      const tracker = new SkillTracker(kitOf);
      const cues: SkillCue[] = [];
      const bosses = new Set<string>(),
        blows = new Set<string | undefined>();
      for (const s of raid(boss, variant)) {
        for (const p of s.players) if (p.raidBoss) bosses.add(p.id);
        for (const e of s.events)
          if (e.kind === "hit" && bosses.has(e.source!)) blows.add(e.abilityId);
        cues.push(...tracker.observe(s).cues);
      }
      expect(blows.size, "the boss landed blows").toBeGreaterThan(0);
      if (BORROWS[boss]) expect(blows).toContain(BORROWS[boss]);
      expect(cues.filter((c) => bosses.has(c.owner))).toEqual([]);
    });

/** One look at a fight: Tidefin, Mystowl with its cloak up, and a boss. */
const fight = (time: number, more: object = {}) =>
  ({
    code: "SOUND2",
    round: 1,
    time,
    phase: "playing",
    zones: [],
    projectiles: [],
    events: [],
    players: [
      { id: "tide", character: "tidefin" },
      {
        id: "owl",
        character: "mystowl",
        statuses: [{ kind: "shield", until: 9 }],
      },
      { id: "boss", character: "terradon", raidBoss: true },
    ].map((p) => ({ statuses: [], cooldowns: [], x: 0, y: 0, hp: 9, ...p })),
    ...more,
  }) as unknown as Snapshot;
/** What sounds as `source`'s blow, a Riptide Wave by its id, hits the owl. */
function heardOf(source: string) {
  const tracker = new SkillTracker(kitOf);
  tracker.observe(fight(1));
  const blow = { id: 1, kind: "hit", abilityId: "riptide-wave", x: 0, y: 0 };
  const events = [{ ...blow, source, target: "owl" }];
  return tracker
    .observe(fight(1.1, { events }))
    .cues.map((c) => `${c.owner} ${c.ability} ${c.part}`);
}

it("still sounds Tidefin's own wave beside a boss that borrows it", () => {
  expect(heardOf("tide")).toContain("tide riptide-wave hit");
});
it("still lets a raider's guard answer the boss's blow, and nothing else", () => {
  expect(heardOf("boss")).toEqual(["owl wing-cloak guard"]);
});
