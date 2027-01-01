// A Keeper that hits harder than its raid (StoryKeeper.damage): every hit of
// the boss, before its phase and in it, on the player and the allies, on the
// trail or in the Encore. What the player deals stays as it is.
import { afterEach, describe, expect, it } from "vitest";
import type { RaidArena } from "../../apps/server/src/raid";
import { createRaidArena } from "../../apps/server/src/raid-bosses";
import type { StoryKeeper } from "../../apps/server/src/story/keepers/keeper";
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
function room(encore: boolean, damage?: StoryKeeper["damage"]) {
  STORY_KEEPERS[BOSS] = { ...keeper, damage };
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
const HARDER = { trail: 1.2, encore: 1.5 };

describe("a Keeper's own damage", () => {
  it.each([
    ["the Encore", true, HARDER.encore],
    ["the trail", false, HARDER.trail],
  ])(
    "makes every hit of the boss take that much more in %s, its phase's too",
    (_, encore, times) => {
      const plain = room(encore);
      const usual = hits(plain.raid, plain.ids);
      expect(Math.min(...usual)).toBeGreaterThan(0);
      const { raid, ids } = room(encore, HARDER);
      const harder = hits(raid, ids);
      harder.forEach((h, i) => expect(h).toBeCloseTo(usual[i]! * times));
      raid.raid.story = { holding: true, tries: 0 };
      hits(raid, ids).forEach((h, i) => expect(h).toBeCloseTo(harder[i]!));
    },
  );

  it("leaves what the player deals as it is", () => {
    for (const encore of [false, true]) {
      const dealt = [undefined, HARDER].map((damage) => {
        const { raid } = room(encore, damage);
        const boss = raid.players.find((p) => p.raidBoss)!;
        const before = boss.hp;
        raid.damage(boss, 20, "me");
        return before - boss.hp;
      });
      expect(dealt[0]).toBeGreaterThan(0);
      expect(dealt[1]).toBe(dealt[0]);
    }
  });

  it("is each Keeper's measured one, and no raid's", () => {
    const numbers = Object.fromEntries(
      Object.entries(STORY_KEEPERS).map(([boss, k]) => [boss, k!.damage]),
    );
    // Measured (scripts/balance/story-stages.ts). On the trail
    // Cragmuff, the first, hits softer and Inkpurr harder; every Encore stays
    // as it was.
    expect(numbers).toEqual({
      grumblecrag: { trail: 0.75, encore: 1 },
      tidewyrm: { trail: 1, encore: 1.5 },
      gloomshade: { trail: 1.6, encore: 1.6 },
      somnara: { trail: 1, encore: 1.9 },
      prismatail: { trail: 1, encore: 1.55 },
      emberwing: undefined,
      "storm-twins": { trail: 1, encore: 1.45 },
    });
    expect(STORY_KEEPERS.gloomshade!.health).toEqual({
      trail: 2.1,
      encore: 2.07,
    });
    expect(createRaidArena("R", "gloomshade").partyRule).toBeUndefined();
  });
});
