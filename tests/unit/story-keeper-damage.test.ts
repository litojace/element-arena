// A Keeper that hits harder in its Encore (StoryKeeper.encoreDamage): every
// hit of the boss, before its phase and in it, on the player and the allies.
// The trail, and what the player deals, stay as they are.
import { afterEach, describe, expect, it } from "vitest";
import type { RaidArena } from "../../apps/server/src/raid";
import { STORY_KEEPERS } from "../../apps/server/src/story/keepers/keepers";
import { openStage } from "../helpers/story-room";

const BOSS = "grumblecrag";
const keeper = STORY_KEEPERS[BOSS]!;
afterEach(() => void (STORY_KEEPERS[BOSS] = keeper));

/** What a hit of 20 from the boss takes from each, and the player's own. */
function hits(arena: RaidArena, ids: string[]) {
  const taken = (id: string, source: string | null) => {
    const p = arena.players.find((x) => x.id === id)!;
    p.hp = 100;
    arena.damage(p, 20, source);
    return 100 - p.hp;
  };
  return ids.map((id) => taken(id, arena.raid.bossId));
}
function room(encore: boolean, encoreDamage?: number) {
  STORY_KEEPERS[BOSS] = { ...keeper, encoreDamage };
  const { arena, run, stand } = openStage(
    {
      kind: "keeper",
      place: { raid: BOSS },
      foes: [],
      allies: ["wombolder"],
    },
    { encore },
  );
  stand();
  const raid = arena as unknown as RaidArena;
  return { raid, ids: ["me", ...run.allyIds] };
}

describe("a Keeper's own damage in its Encore", () => {
  it("makes every hit of the boss take that much more, its phase's too", () => {
    const plain = room(true);
    const usual = hits(plain.raid, plain.ids);
    expect(Math.min(...usual)).toBeGreaterThan(0);
    const { raid, ids } = room(true, 1.5);
    const harder = hits(raid, ids);
    harder.forEach((h, i) => expect(h).toBeCloseTo(usual[i]! * 1.5));
    raid.raid.story = { holding: true, tries: 0 };
    hits(raid, ids).forEach((h, i) => expect(h).toBeCloseTo(harder[i]!));
  });

  it("leaves the trail, and what the player deals, as they are", () => {
    const plain = room(false);
    const own = room(false, 1.5);
    expect(hits(own.raid, own.ids)).toEqual(hits(plain.raid, plain.ids));
    const dealt = [undefined, 1.5].map((times) => {
      const { raid } = room(true, times);
      const boss = raid.players.find((p) => p.raidBoss)!;
      const before = boss.hp;
      raid.damage(boss, 20, "me");
      return before - boss.hp;
    });
    expect(dealt[0]).toBeGreaterThan(0);
    expect(dealt[1]).toBe(dealt[0]);
  });
});
