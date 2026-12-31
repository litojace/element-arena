import { describe, expect, it } from "vitest";
import { spireCourtView } from "../../apps/client/src/spire-court-rig";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { openStage } from "../helpers/story-room";

/*
 * A story stage that borrows one of the Spire's courts is no floor of a
 * climb, so the court shows no floor number in its middle; a climb's does.
 */
const BORROWED = STORY_CHAPTERS.flatMap((chapter) => chapter.stages)
  .map((stage) => ({ id: stage.id, raid: openStage(stage).arena.snapshot() }))
  .filter(({ raid }) => raid.raid?.spire);

describe("a story stage on a Spire court", () => {
  it.each(BORROWED.map(({ id, raid }) => [id, raid] as const))(
    "%s shows no floor number",
    (id, { raid, story }) => {
      expect(story?.stageId).toBe(id);
      expect(spireCourtView(raid, story?.stageId)?.story).toBe(true);
    },
  );
  it("is borrowed by each of the first four chapters, a climb's keeps its own", () => {
    const chapters = new Set(BORROWED.map(({ id }) => id.slice(0, 2)));
    for (const chapter of ["c1", "c2", "c3", "c4"])
      expect(chapters).toContain(chapter);
    const climb = BORROWED[0]!.raid.raid;
    expect(spireCourtView(climb)).not.toHaveProperty("story");
  });
});
