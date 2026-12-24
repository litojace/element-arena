// What the callout says in chapter 3's Keeper phase, and in which order
// (apps/client/src/story/keeper-phase.ts, keepers/inkpurr.ts): its line, then
// what to do with the lantern; the lantern on the ground before either.
import { beforeEach, describe, expect, it } from "vitest";
import type { Snapshot } from "../../packages/shared/src/index";
import type { StoryLantern } from "../../packages/shared/src/story/lantern";
import {
  STORY_LINE_SECONDS,
  STORY_LINES,
} from "../../packages/shared/src/story/lines";
import { t } from "../../apps/client/src/i18n";
import { keeperCue } from "../../apps/client/src/story/keeper-phase";
import { resetStoryLines } from "../../apps/client/src/story/story-lines";

const AT = { x: 700, y: 500 };
/** The room at `time`, Inkpurr far from the lantern. */
const at = (
  time: number,
  lantern?: StoryLantern,
  message: string = STORY_LINES.c3YouCarry,
) =>
  ({
    time,
    players: [
      { id: "me", ...AT },
      { id: "boss", x: 1500, y: 200 },
    ],
    raid: {
      boss: "gloomshade",
      bossId: "boss",
      message,
      story: { holding: true, lantern },
    },
  }) as unknown as Snapshot;
const cue = (state: Snapshot) => keeperCue(state, "me");

describe("the callout in Lights On", () => {
  beforeEach(resetStoryLines);

  it("says its line, then what to do with the lantern", () => {
    const held = { ...AT, held: "me" };
    expect(cue(at(10, held))).toBe(t("story.line.c3YouCarry"));
    expect(cue(at(10 + STORY_LINE_SECONDS, held))).toBe(
      t("story.keeper.light.carry"),
    );
  });

  it("says at once to pick the lantern up, over a line just said", () => {
    expect(cue(at(10, { ...AT, held: "me" }))).toBe(t("story.line.c3YouCarry"));
    expect(cue(at(10.5, { ...AT, outAt: 15.5 }))).toBe(
      t("story.keeper.light.fetch"),
    );
  });

  it("never says a raid's own line", () => {
    const raids = "Ana hit a copy! A Curse Puff clings to them.";
    expect(cue(at(10, undefined, raids))).toBe("");
  });
});
