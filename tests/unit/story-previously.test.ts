// The still that opens a chapter after the first
// (apps/client/src/story/comic/previously.ts).
import { describe, expect, it } from "vitest";
import { CHAPTER_1_GOOD_WHILE } from "../../apps/client/src/story/comic/chapters/chapter-1-good-while";
import { CHAPTER_1_ONE_NIGHT } from "../../apps/client/src/story/comic/chapters/chapter-1-one-night";
import { CHAPTER_2_ENDING } from "../../apps/client/src/story/comic/chapters/chapter-2-ending";
import type { Comic } from "../../apps/client/src/story/comic/comic-types";
import { previously } from "../../apps/client/src/story/comic/previously";

const caption = "story.ch1.oneNight.hummedBack";
/** A comic these tests fill: under another id, no sheet of acting is for it. */
const OF_ITS_OWN: Comic = { ...CHAPTER_1_GOOD_WHILE, id: "a-test" };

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
      ["wombolder", "listening", read.actors[1].spot],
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
    const moves =
      "beats holds moods walkIn rise tag begins legs turns comes leaves";
    for (const comic of [CHAPTER_1_GOOD_WHILE, CHAPTER_2_ENDING])
      for (const page of comic.pages)
        for (const a of previously(comic, page.id, { caption }).panels[0]
          .actors)
          for (const move of moves.split(" "))
            expect(a).not.toHaveProperty(move);
  });

  // Chapter 3 opened on Tidefin where the page began, looking away, not a
  // few steps on and turned back to wait for you (22 Dec).
  it("shows each where its legs took it, looking its last way", () => {
    const [page] = CHAPTER_1_GOOD_WHILE.pages;
    const [panel] = page.panels;
    const spot = { x: 40, bottom: 10, height: 30 };
    const actors = [
      {
        ...panel.actors[0],
        facing: "right" as const,
        spot,
        legs: [{ at: 500, ms: 800, to: { x: 7 }, gait: "walk" as const }],
        turns: [{ at: 1500, facing: "left" as const }],
      },
    ];
    const comic: Comic = {
      ...OF_ITS_OWN,
      pages: [{ ...page, panels: [{ ...panel, actors }] }],
    };
    const [now] = previously(comic, page.id, { caption }).panels[0].actors;
    expect(now.spot).toEqual({ ...spot, x: 47 });
    expect(now.facing).toBe("left");
  });

  it("has nobody who had left, and whoever nodded off asleep", () => {
    const [page] = CHAPTER_1_GOOD_WHILE.pages;
    const [panel] = page.panels;
    const [actor] = panel.actors;
    const actors = [
      { ...actor, leaves: { at: 500, ms: 300 } },
      { ...actor, comes: { at: 500, ms: 300 }, asleep: { at: 900 } },
    ];
    const comic: Comic = {
      ...OF_ITS_OWN,
      pages: [{ ...page, panels: [{ ...panel, actors }] }],
    };
    const memory = previously(comic, page.id, { caption }).panels[0].actors;
    expect(memory).toHaveLength(1);
    expect(memory[0].asleep).toBe(true);
  });

  it("keeps what a figure is: no lantern comes back to empty hands", () => {
    const [page] = CHAPTER_1_GOOD_WHILE.pages;
    const [panel] = page.panels;
    const [actor] = panel.actors;
    const comic: Comic = {
      ...OF_ITS_OWN,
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

  it("has no picture that had gone by the end", () => {
    const [page] = CHAPTER_1_GOOD_WHILE.pages;
    const [panel] = page.panels;
    const spot = { x: 50, bottom: 10, height: 20 };
    const props = [
      { picture: "well-bucket", spot, at: 300 },
      { picture: "well-bubble", spot, until: 900 },
      { rock: 3, spot },
    ];
    const comic: Comic = {
      ...OF_ITS_OWN,
      pages: [{ ...page, panels: [{ ...panel, props }] }],
    };
    const memory = previously(comic, page.id, { caption }).panels[0];
    expect(memory.props).toEqual([
      { picture: "well-bucket", spot },
      { rock: 3, spot },
    ]);
  });

  it("a thing handed over in it is in the hands it ended in", () => {
    const [page] = CHAPTER_1_GOOD_WHILE.pages;
    const [panel] = page.panels;
    const has = { picture: "shallows-order", x: 0, up: 20, width: 20 } as const;
    const [actor] = panel.actors;
    const comic: Comic = {
      ...OF_ITS_OWN,
      pages: [
        {
          ...page,
          panels: [
            {
              ...panel,
              actors: [
                { ...actor, has: { ...has, until: 900 } },
                { ...actor, has: { ...has, from: 900 } },
              ],
            },
          ],
        },
      ],
    };
    const [gave, took] = previously(comic, page.id, { caption }).panels[0]
      .actors;
    expect(gave.has).toBeUndefined();
    // It is there from the still's first moment, not handed over again.
    expect(took.has).toEqual({ ...has, from: undefined });
  });

  it("keeps the words written in it when asked, there from the start", () => {
    const recap = { caption, written: true } as const;
    const page = previously(CHAPTER_1_ONE_NIGHT, "royal-order", recap);
    const words = page.panels[0].props!.flatMap((p) =>
      "picture" in p && p.words ? [p.words] : [],
    );
    expect(words).toHaveLength(1);
    expect(words[0].at).toBe(0);
  });

  it("leaves out the one picture it is told to, and says if there is none", () => {
    const pictures = (without?: string) =>
      previously(CHAPTER_1_ONE_NIGHT, "royal-order", {
        caption,
        without,
      }).panels[0].props!.flatMap((p) => ("picture" in p ? [p.picture] : []));
    const all = pictures();
    expect(all).toContain("well-bucket");
    expect(pictures("well-bucket")).toEqual(
      all.filter((p) => p !== "well-bucket"),
    );
    expect(() => pictures("no-such-thing")).toThrow(
      /ch1\.oneNight.*royal-order.*no-such-thing/,
    );
  });

  it("says which comic lacks the page it was asked for", () => {
    expect(() =>
      previously(CHAPTER_1_ONE_NIGHT, "nowhere", { caption }),
    ).toThrow(/ch1\.oneNight.*nowhere/);
  });
});
