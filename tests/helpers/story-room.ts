import type {
  StoryChapter,
  StoryStage,
} from "../../packages/shared/src/story/types";
import type { CharacterId } from "../../packages/shared/src/index";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { storyRoomPlan } from "../../packages/shared/src/story/room-plan";
import {
  createStoryRoom,
  seatStory,
  type StoryRoom,
} from "../../apps/server/src/story/story-room";

/** A story stage to try a rule on, before a chapter uses it. */
export const testStage = (over: Partial<StoryStage>): StoryStage => ({
  id: "c9-t1",
  trail: "main",
  follows: null,
  kind: "duel",
  place: { court: "classic" },
  foes: [{ champion: "wombolder", level: "normal" }],
  goals: [{ kind: "clear" }, { kind: "no-down" }, { kind: "no-dash" }],
  after: [],
  encore: "hard",
  firstClear: { coins: 1 },
  since: 1,
  ...over,
});

/** The stage's room, its player `me` seated, everyone standing still. */
export function openStage(
  over: Partial<StoryStage>,
  {
    pick = "voltkit" as CharacterId,
    encore = false,
    atBriefing = (_room: StoryRoom): void => {},
  } = {},
) {
  const stage = testStage(over);
  const plan = storyRoomPlan(stage, encore, 7, pick);
  const arena: StoryRoom = createStoryRoom("ROOM", plan);
  const me = arena.add("me", "Ana", pick);
  const chapter: StoryChapter = STORY_CHAPTERS[0]!;
  const run = seatStory(
    arena,
    { accountId: "a", playerId: "me", chapter, stage, plan },
    7,
  );
  arena.start();
  atBriefing(arena);
  arena.acknowledgeInstructions("me");
  for (let i = 0; i < 600 && arena.phase !== "playing"; i++) arena.tick();
  const brains = new Map(arena.bots);
  const stand = () => arena.bots.clear();
  return { arena, run, me, plan, brains, stand };
}
