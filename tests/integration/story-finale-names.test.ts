// The finale's little one has no name until the Twins give it one, in the
// comic after its fights: no seat of any finale room says it, whatever
// screen reads the snapshot (plates, the party list, results, a screen
// reader).
import { describe, expect, it } from "vitest";
import { FINALE_CHAPTER } from "../../packages/shared/src/story/chapters/finale";
import { openStage } from "../helpers/story-room";

describe("the finale's rooms", () => {
  it.each(FINALE_CHAPTER.stages.map((stage) => [stage.id, stage] as const))(
    "%s names nobody Fawnfare",
    (_id, stage) => {
      const { arena } = openStage(stage);
      const names = arena.snapshot().players.map((p) => p.name);
      expect(names.join(", ")).not.toMatch(/fawnfare/i);
    },
  );
});
