// The Keepers' registries (apps/server/src/story/keepers/keepers.ts,
// apps/client/src/story/keepers/): a chapter adds its Keeper's own files and
// one line in each, so what one side has the other must have too.
import { describe, expect, it } from "vitest";
import { STORY_KEEPERS } from "../../apps/server/src/story/keepers/keepers";
import { keeperBuilt } from "../../apps/server/src/story/story-keeper";
import { KEEPER_VIEWS } from "../../apps/client/src/story/keepers/keeper-views";
import { LOCALES, MESSAGES } from "../../apps/client/src/i18n/all";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { storyRoomPlan } from "../../packages/shared/src/story/room-plan";
import type { RaidBossId } from "../../packages/shared/src/raid-roster";

const built = Object.keys(STORY_KEEPERS) as RaidBossId[];

describe("a Keeper's story", () => {
  it("is built for every Keeper stage in the catalog", () => {
    for (const { stages } of STORY_CHAPTERS)
      for (const stage of stages.filter((s) => s.kind === "keeper"))
        expect(keeperBuilt(storyRoomPlan(stage, false)), stage.id).toBe(true);
  });

  it("isn't startable for a Keeper without one", () => {
    const plan = storyRoomPlan(
      STORY_CHAPTERS[0].stages.find((s) => s.kind === "keeper")!,
      false,
    );
    const missing = "nobody" as RaidBossId;
    expect(keeperBuilt({ ...plan, boss: missing })).toBe(false);
  });

  it("has its view on screen, worded in every language with the boss's title", () => {
    expect(Object.keys(KEEPER_VIEWS).sort()).toEqual([...built].sort());
    for (const boss of built)
      for (const { id } of LOCALES) {
        const { holding, settled } = KEEPER_VIEWS[boss]!;
        for (const key of [holding, ...(settled ? [settled.title] : [])])
          expect(MESSAGES[id][key], `${boss} ${id} ${key}`).toContain(
            "{title}",
          );
      }
  });

  it("says how much harder it hits on its Encore's card, in every language", () => {
    const harder = STORY_CHAPTERS.flatMap(({ stages }) => stages)
      .filter((stage) => stage.kind === "keeper")
      .flatMap((stage) => {
        const { boss } = storyRoomPlan(stage, true);
        const damage = STORY_KEEPERS[boss!]?.encoreDamage ?? 1;
        return damage === 1 ? [] : [{ id: stage.id, damage }];
      });
    expect(harder.map(({ id }) => id)).toContain("c2-t8");
    for (const { id: stage, damage } of harder)
      for (const { id } of LOCALES) {
        const words: Record<string, string> = MESSAGES[id];
        expect(words[`story.encore.${stage}`], `${stage} ${id}`).toContain(
          `${Math.round((damage - 1) * 100)}%`,
        );
      }
  });

  it("begins its phase in the raid's last chapter, with health left", () => {
    for (const boss of built)
      for (const encore of [false, true]) {
        const { at } = STORY_KEEPERS[boss]!.phase({
          playerId: "you",
          allies: ["a", "b"],
          encore,
        });
        expect(at, boss).toBeGreaterThan(0);
        expect(at, boss).toBeLessThan(0.33);
      }
  });
});
