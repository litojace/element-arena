// The still that opens a chapter after the first
// (apps/client/src/story/comic/previously.ts).
import { describe, expect, it } from "vitest";
import { CHAPTER_1_GOOD_WHILE } from "../../apps/client/src/story/comic/chapters/chapter-1-good-while";
import { CHAPTER_1_ONE_NIGHT } from "../../apps/client/src/story/comic/chapters/chapter-1-one-night";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { previously } from "../../apps/client/src/story/comic/previously";

const caption = "story.ch1.oneNight.hummedBack";

describe('"Previously"', () => {
  it("shows an earlier panel as it ended, wordless and still, under one line", () => {
    const page = previously(CHAPTER_1_ONE_NIGHT, "royal-order", {
      caption,
      cue: "water",
    });
    expect(page.panels).toHaveLength(1);
    const [still] = page.panels;
    const { pages } = CHAPTER_1_ONE_NIGHT;
    const read = pages.find((p) => p.id === "royal-order")!.panels[0];
    expect(still).toMatchObject({
      memory: true,
      caption,
      backdrop: read.backdrop,
      cues: [{ cue: "water" }],
    });
    expect(still.bubbles).toBeUndefined();
    expect(still.sounds).toBeUndefined();
    expect(still.shake).toBeUndefined();
    // Where the camera came to rest, and it stays there.
    expect(still.camera!.from).toEqual(read.camera!.to);
    expect(still.camera!.to).toEqual(read.camera!.to);
    // The bucket hangs still; the bubble is there, its letter isn't.
    expect(still.props!.map((p) => [p.picture, p.front])).toEqual([
      ["well-bucket", true],
      ["well-bubble", true],
    ]);
    for (const prop of still.props!) {
      expect(prop).not.toHaveProperty("words");
      expect(prop).not.toHaveProperty("motion");
    }
    // Each figure with its last face, at its place.
    expect(still.actors.map((a) => [a.who, a.mood, a.spot])).toEqual([
      ["plod", undefined, read.actors[0].spot],
      ["wombolder", undefined, read.actors[1].spot],
    ]);
  });

  // Chapter 6's three lines lay over the two lamps of the shot chapter 5 ends
  // on (23 Dec): the same picture a little lower has them clear.
  it("looks where it is told to, and stays there", () => {
    const camera = { x: 0, y: 4, zoom: 1.1 };
    const [still] = previously(CHAPTER_1_ONE_NIGHT, "royal-order", {
      caption,
      camera,
    }).panels;
    expect(still.camera!.from).toEqual(camera);
    expect(still.camera!.to).toEqual(camera);
  });

  it("leaves nobody mid-move", () => {
    for (const page of CHAPTER_1_GOOD_WHILE.pages)
      for (const a of previously(CHAPTER_1_GOOD_WHILE, page.id, { caption })
        .panels[0].actors)
        for (const move of ["beats", "holds", "moods", "walkIn", "rise", "tag"])
          expect(a).not.toHaveProperty(move);
  });

  it("keeps what a figure is: no lantern comes back to empty hands", () => {
    const [page] = CHAPTER_1_GOOD_WHILE.pages;
    const [panel] = page.panels;
    const [actor] = panel.actors;
    const comic: Comic = {
      ...CHAPTER_1_GOOD_WHILE,
      pages: [
        {
          ...page,
          panels: [
            {
              ...panel,
              actors: [
                { ...actor, emptyHands: true, crest: { lean: 1, tugs: [9] } },
              ],
            },
          ],
        },
      ],
    };
    const [memory] = previously(comic, page.id, { caption }).panels[0].actors;
    expect(memory.emptyHands).toBe(true);
    expect(memory.crest).toEqual({ lean: 1 });
  });

  it("says which comic lacks the page it was asked for", () => {
    expect(() =>
      previously(CHAPTER_1_ONE_NIGHT, "nowhere", { caption }),
    ).toThrow(/ch1\.oneNight.*nowhere/);
  });
});
