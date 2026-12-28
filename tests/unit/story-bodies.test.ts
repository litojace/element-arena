import { describe, expect, it } from "vitest";
import { drawnAsChampion } from "../../apps/client/src/battle/scene-draw";
import { fullHealth } from "../../apps/client/src/battle/full-health";
import { BODIES } from "../../apps/client/src/story/bodies/bodies";
import { escortBar } from "../../apps/client/src/story/bodies/escort-bar";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { STORY_ESCORTS } from "../../packages/shared/src/story/escort";
import { openStage } from "../helpers/story-room";

/*
 * Someone in a story fight who is no champion (story/bodies/): each has a
 * drawing of its own, and is never drawn as the champion its seat names.
 */
const ESCORTED = STORY_CHAPTERS.flatMap((chapter) => chapter.stages).flatMap(
  (stage) =>
    (stage.rules ?? []).flatMap((rule) =>
      rule.kind === "escort" ? [[stage.id, rule.body, stage] as const] : [],
    ),
);

describe("whoever a stage asks you to look after", () => {
  it.each(ESCORTED)("%s: the %s is drawn as itself", (_id, body, stage) => {
    expect(BODIES[body]).toBeDefined();
    const seen = openStage(stage).arena.snapshot();
    const seat = seen.players.find((p) => p.body === body)!;
    expect(drawnAsChampion(seat)).toBe(false);
    // Its bar goes by the stage's own number, not by a champion's health.
    const full = STORY_ESCORTS[body].health;
    expect(fullHealth(seen, seat)).toBe(full);
    seat.hp = full / 4;
    expect(escortBar(seen, seat.id, 0)?.share).toBe(0.25);
    expect(escortBar(seen, "me", 0)).toBeUndefined();
  });
  it("is somebody in chapter 4", () => {
    expect(ESCORTED.map(([id]) => id)).toContain("c4-t7");
  });
});
