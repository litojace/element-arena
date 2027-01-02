/**
 * The story's door to a boss for the signed-in player. Undefined, so nothing
 * speaks of the story, while it isn't shown to them, the server hasn't told
 * their place in it, or the boss's chapter isn't out.
 */
import type { RaidBossId } from "../../../../packages/shared/src/raid-roster";
import { keeperStageOf } from "../../../../packages/shared/src/story/keeper-stages";
import { levelNow } from "../lobby/hub";
import { myStory } from "../story/my-story";
import { storyLockedAt, storyShown } from "../story/world/story-entry";
import type { StoryDoor } from "./doors";

export function storyDoorOf(boss: RaidBossId): StoryDoor | undefined {
  const stage = keeperStageOf(boss);
  if (!stage || !storyShown()) return undefined;
  const out = myStory()?.chapters.some((c) =>
    c.stages.some((s) => s.id === stage),
  );
  return out ? { stage, open: !storyLockedAt(levelNow()) } : undefined;
}
