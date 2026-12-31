/** The seven Keepers' lights, first in every "Previously" (hum-so-far.ts). */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  RAID_BOSSES,
  RAID_BOSS_ORDER,
} from "../../packages/shared/src/raid-roster";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { KEEPER_NOTES } from "../../apps/client/src/story/comic/cues/notes";
import {
  humSoFar,
  noteBack,
} from "../../apps/client/src/story/comic/hum-so-far";
import {
  KEEPER_LIGHTS,
  lightBox,
} from "../../apps/client/src/story/comic/scenery/hum-lights";
import { LIGHT_COLOURS } from "../../apps/client/src/story/comic/scenery/paint/hum-lights";

const TOKENS = readFileSync("apps/client/src/ui/tokens.css", "utf8");

/** Any line will do: every chapter has its own (story.ch<n>.noteBack). */
const LINE = "story.comic.label";

describe("the Keepers' lights", () => {
  it("burn in their Keepers' elements, in the order of the story", () => {
    expect(RAID_BOSS_ORDER).toHaveLength(KEEPER_LIGHTS);
    expect(LIGHT_COLOURS.map(([element]) => element)).toEqual(
      RAID_BOSS_ORDER.map((id) => RAID_BOSSES[id].element.toLowerCase()),
    );
    // (The finale has none of its own.)
    expect(STORY_CHAPTERS.flatMap((c) => c.keeper ?? [])).toEqual(
      RAID_BOSS_ORDER,
    );
  });

  it("take their colours from the element tokens", () => {
    for (const [element, colour] of LIGHT_COLOURS)
      expect(TOKENS).toContain(`--el-${element}: ${colour};`);
  });

  it("hang side by side, so the thread runs through all seven unbroken", () => {
    for (let i = 1; i < KEEPER_LIGHTS; i++) {
      const before = lightBox(i - 1);
      expect(lightBox(i).x).toBeCloseTo(before.x + before.w);
    }
  });

  it("are lit for the chapters behind you, and no more", () => {
    const pages = COMICS.flatMap((comic) =>
      comic.pages
        .filter((p) => p.id === "hum-so-far")
        .map((p) => [comic.id, p.panels[0].backdrop] as const),
    );
    for (const [id, backdrop] of pages) {
      const chapter = Number(/^ch?(\d)\./.exec(id)?.[1]);
      expect(backdrop, id).toBe(`hum-${chapter - 1}`);
    }
  });

  it("catch once more when a chapter's own Keeper is back in tune", () => {
    const pages = COMICS.flatMap((comic) =>
      comic.pages
        .filter((p) => p.id === "note-back")
        .map((p) => [comic.id, p.panels[0].backdrop] as const),
    );
    for (const [id, backdrop] of pages)
      expect(backdrop, id).toBe(`hum-${/^ch(\d)\./.exec(id)?.[1]}`);
  });

  it("say so on one page, with that Keeper's note, as the light catches", () => {
    const [panel] = noteBack({ tuned: 6, line: LINE }).panels;
    const [before] = humSoFar({
      tuned: 6,
      lines: [LINE, LINE],
    }).panels;
    expect(panel.backdrop).toBe("hum-6");
    expect(panel.cues).toEqual(before.cues);
    expect(panel.cues?.[0]).toMatchObject({ semitones: KEEPER_NOTES.la });
    expect(panel.caption).toBe(LINE);
    expect(panel.captionAt).toBe(before.captionThen?.[0].at);
    expect(panel.captionThen).toBeUndefined();
  });
});
