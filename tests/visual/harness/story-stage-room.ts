/**
 * A story stage's own room, as the server plays it: what it sends at its
 * briefing, once its clock runs, and later in the fight. A spec loads it in the page
 * (`import("/story-stage-room.ts")`): Playwright can't compile the server's
 * rooms itself.
 */
import { storyStage } from "../../../packages/shared/src/story/catalog";
import { RULES, type Snapshot } from "../../../packages/shared/src/index";
import { openStage } from "../../helpers/story-room";

const plain = (s: Snapshot) => JSON.parse(JSON.stringify(s)) as Snapshot;

export function stageSnapshots(stageId: string) {
  let briefing: Snapshot | undefined;
  const { arena } = openStage(storyStage(stageId)!.stage, {
    atBriefing: (room) => (briefing = plain(room.snapshot())),
  });
  return {
    briefing: briefing!,
    begun: plain(arena.snapshot()),
    /** Runs the room on (s) and gives what it sends then. */
    run(seconds: number) {
      for (let t = 0; t < seconds - 1e-6; t += 1 / RULES.tick)
        arena.tick(1 / RULES.tick);
      return plain(arena.snapshot());
    },
  };
}
