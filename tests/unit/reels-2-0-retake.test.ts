import { expect, test } from "vitest";
import { changedIn } from "../../scripts/instagram/reels-2-0/changed";
import { COVERS } from "../../scripts/instagram/reels-2-0/covers";
import { drawnOver, fightsOf } from "../../scripts/instagram/reels-2-0/kept";
import { filmsHeard, soundsOf } from "../../scripts/instagram/reels-2-0/mix";
import { FPS } from "../../scripts/instagram/reels-2-0/plan";
import { SCENES } from "../../scripts/instagram/reels-2-0/scenes";
import { STORIES } from "../../scripts/instagram/reels-2-0/stories";
import { EDITS } from "../../scripts/instagram/reels-2-0/trials";

// A retake that lacked "go" and "knockout" stopped after 20 minutes of filming.
test("a Reel's sounds are its song, its fights and what its moments play", () => {
  expect(soundsOf("cragmuff", EDITS.cragmuff)).toEqual([
    "cragmuff-song",
    "cragmuff-pillars",
    "go",
    "knockout",
  ]);
});

test("an opening that is heard plays the film it is drawn over", () => {
  // What sound.spec.ts renders: the opening itself is nobody's fight.
  expect(filmsHeard("snoozaku", EDITS.snoozaku)).toEqual([
    "snoozaku-wrong",
    "snoozaku-dreamer-sees",
  ]);
  expect(soundsOf("snoozaku", EDITS.snoozaku)).toEqual([
    "snoozaku-song",
    "snoozaku-wrong",
    "snoozaku-dreamer-sees",
    "go",
    "knockout",
  ]);
});

// Only what is saved can be filmed again once the machine is gone.
test("a Reel's fights are those it shows and its cover's, each once", () => {
  expect(fightsOf("cragmuff")).toEqual(["cragmuff-pillars", "cragmuff-cover"]);
  // Its opening's window and its line-up are no fights.
  expect(fightsOf("1-roster")).toEqual(["roster-last"]);
  expect(() => fightsOf("7-none")).toThrow('no Reel "7-none"');
});

// A retake kept the old picture in its opening's window.
test("a Reel's opening is drawn again over its new film, before its words", () => {
  expect(drawnOver("snoozaku")).toEqual([
    ["opening.ts", "snoozaku", "window"],
    ["draw.ts", "snoozaku"],
  ]);
  expect(drawnOver("1-roster")).toEqual([
    ["lineup.ts"],
    ["opening.ts", "1-roster", "window"],
    ["draw.ts", "1-roster"],
  ]);
});

test("every cover is a frame its fight has, of a Reel with a first line", () => {
  for (const [reel, { film, frame }] of Object.entries(COVERS)) {
    expect(SCENES[film], film).toBeDefined();
    expect(frame / FPS, reel).toBeLessThan(SCENES[film].seconds);
    expect(EDITS[reel].lines.length, reel).toBeGreaterThan(0);
  }
});

test("a Reel's story is another picture than its cover, with another line", () => {
  for (const [reel, { film, frame, line }] of Object.entries(STORIES)) {
    const cover = COVERS[reel];
    expect([film, frame], reel).not.toEqual([cover?.film, cover?.frame]);
    expect(line, reel).not.toBe(EDITS[reel].lines[0].text);
  }
});

// Sunbara's retake stopped at its second fight, which Astrabun isn't in.
test("a redrawn fighter is left out only of the fights it is in", () => {
  const fights = [
    {
      film: "spa",
      fighters: [
        ["sunny", "sunbara"],
        ["mochi", "astrabun"],
      ],
    },
    { film: "sun", fighters: [["sunny", "sunbara"]] },
  ];
  expect(changedIn(["mochi"], fights)).toEqual({ spa: ["mochi"], sun: [] });
  expect(() => changedIn(["mochy"], fights)).toThrow(/"mochy" in spa, sun/);
});
