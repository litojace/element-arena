/**
 * Chapter 4's opening comic, before its first stage (T1): panels 0 to 4 of
 * docs/story/chapter-4.md on claude/story-design (section 10, "Opening",
 * with its drawing and motion notes).
 */
import { HEIGHTS_GROUND } from "../backdrops/dozy-heights-ground";
import type { Comic, ComicActor, PictureProp } from "../comic-types";
import { humSoFar } from "../hum-so-far";
import { previously } from "../previously";
import { CHAPTER_3_YAWN } from "./chapter-3-yawn";
import { DOCK_PAGES } from "./chapter-4-dock";

/** Asleep at the wheel, steering perfectly. */
const SKYE: ComicActor = {
  who: "skye",
  pose: "idle",
  asleep: true,
  facing: "right",
  layer: "mid",
  lean: 11,
  spot: { x: 31.4, bottom: HEIGHTS_GROUND.deck, height: 21 },
};
/** Its logbook, open on the barrel behind it, and a pencil at work. */
const WRITING_ITSELF: PictureProp[] = [
  {
    picture: "heights-logbook",
    layer: "mid",
    spot: { x: 25, bottom: 35.2, height: 7.6 },
  },
  {
    picture: "heights-pencil",
    layer: "mid",
    spot: { x: 26.7, bottom: 38.4, height: 7 },
    motion: { kind: "write", at: 300 },
  },
];

/** The near turn of the coil of rope you sleep in, over what of you lies down
 *  in it. Its place is told from the picture's middle, in its own heights
 *  (`aside`), so it lies on the painted coil at every panel shape. */
const COIL_RIM: PictureProp = {
  picture: "heights-coil-rim",
  front: true,
  spot: { x: 50, aside: -0.814, bottom: 14.167, height: 10.833 },
};

export const CHAPTER_4_OPENING: Comic = {
  id: "ch4.opening",
  place: { before: "c4-t1" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.title",
  pages: [
    // Panel 0 · "Previously": three Keepers back in tune; then the row, all
    // of it asleep standing up.
    humSoFar({
      tuned: 3,
      lines: ["story.ch4.before.hum", "story.ch4.before.count"],
    }),
    previously(CHAPTER_3_YAWN, "nobody-finished", {
      caption: "story.ch4.previously",
      then: ["story.ch4.before.mystowlSaw"],
    }),
    {
      // Panel 1 · establishing · eye level, from the airship's rail · 4.5 s:
      // everyone in town asleep on their feet, and a small one asleep on a
      // crate beside you, who hums.
      id: "arrival",
      panels: [
        {
          backdrop: "heights-wide",
          width: 1,
          ms: 4500,
          // "Wind in a balloon; a far snore."
          cues: [{ at: 3200, cue: "mm" }],
          // Slowly forward, with the airship.
          camera: {
            from: { x: 0.5, y: 2.5, zoom: 1.05 },
            to: { x: -0.5, y: 3.5, zoom: 1.08 },
            ms: 4000,
          },
          actors: [
            {
              // Mid-wave, in front of the mint house.
              who: "dew",
              pose: "wave",
              at: 0.3,
              asleep: true,
              layer: "mid",
              lean: -15,
              spot: { x: 35, bottom: 24.6, height: 11.5 },
            },
            {
              // Mid-sweep: its broom is in the picture, behind it.
              who: "zest",
              pose: "idle",
              asleep: true,
              layer: "mid",
              lean: 17,
              spot: { x: 41.8, bottom: 24.6, height: 11 },
            },
            {
              // On the way home from the Observatory.
              who: "lotus",
              pose: "idle",
              asleep: true,
              facing: "left",
              layer: "mid",
              spot: { x: 70.2, bottom: 30.6, height: 10 },
            },
            {
              who: "sleeper",
              pose: "idle",
              asleep: true,
              layer: "near",
              lean: 15,
              on: "the crate",
              onDeep: true,
              spot: { x: 33, bottom: 17.1, height: 14 },
            },
          ],
          props: [
            {
              // A sheep cloud turns over in its sleep.
              picture: "heights-sheep",
              layer: "mid",
              spot: { x: 56.25, bottom: 21.8, height: 12 },
              motion: { kind: "stir", at: 2000 },
            },
            {
              // The small one's sleep bubble, at its nose.
              picture: "heights-bubble",
              layer: "near",
              front: true,
              spot: { x: 34.7, bottom: 17.5, height: 5.2 },
              motion: { kind: "snooze", at: 300 },
            },
          ],
          sounds: [
            {
              // Now over one sleeper, now over another, never together.
              text: "z",
              layer: "mid",
              x: 71.5,
              bottom: 40,
              tilt: 8,
              size: "soft",
              at: 600,
              drift: true,
            },
            {
              text: "z",
              layer: "mid",
              x: 36,
              bottom: 35,
              tilt: -8,
              size: "soft",
              at: 2500,
              drift: true,
            },
            {
              // From the small one, just over its leaves.
              text: "mm~",
              layer: "near",
              x: 33.5,
              bottom: 31,
              tilt: -4,
              size: "soft",
              at: 3200,
              drift: true,
            },
          ],
          caption: "story.ch4.opening.higher",
          captionAt: 700,
        },
      ],
    },
    {
      // Panel 2 · wide, then close · 5.5 s: everyone on the airship asleep,
      // and Astrabun drops in on you, upside down.
      id: "deck",
      panels: [
        {
          backdrop: "heights-deck",
          width: 1,
          ms: 5500,
          // "A snore, a whistle of air, a soft thump."
          cues: [{ at: 1600, cue: "boing" }],
          shake: { at: 1600, strength: "light" },
          // Wide until it has landed, then closer, all of it still in view (a
          // bunny standing on its ears); it speaks once the camera is most of
          // the way there, so its bubble points at it.
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 2, y: -18, zoom: 1.85 },
            at: 2000,
            ms: 1500,
          },
          actors: [
            SKYE,
            {
              // Asleep on the mast's yard, upside down, holding on by its feet.
              who: "mystowl",
              pose: "idle",
              mood: "happy",
              layer: "mid",
              tilt: 180,
              noShadow: "hanging",
              on: "the mast's yard",
              spot: { x: 68.7, bottom: 54.9, height: 21 },
            },
            {
              // On the coil of rope; awake, once someone lands on it.
              who: "you",
              pose: "idle",
              facing: "left",
              mood: "happy",
              moods: [{ at: 3200, mood: "normal" }],
              tilt: 88,
              rocks: { at: 1600, by: 5, every: 520, times: 2 },
              on: "the coil of rope",
              spot: { x: 50, aside: -0.346, bottom: 19.6, height: 18.5 },
            },
            {
              who: "astrabun",
              pose: "idle",
              mood: "happy",
              moods: [{ at: 1700, mood: "normal" }],
              tilt: 180,
              noShadow: "in the air",
              fall: { at: 1150, ms: 450 },
              rocks: { at: 1600, by: 3, every: 900, times: 3 },
              on: "you",
              spot: { x: 50, aside: -0.715, bottom: 29, height: 22.5 },
            },
          ],
          props: [COIL_RIM],
          sounds: [
            {
              text: "Zzz",
              layer: "mid",
              x: 65,
              bottom: 43,
              tilt: -8,
              size: "soft",
              at: 800,
              drift: true,
            },
            {
              text: "BOING",
              x: 16.5,
              bottom: 47,
              tilt: -7,
              size: "loud",
              at: 1600,
              // Gone before Astrabun speaks.
              until: 2250,
            },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.opening.onTop",
              left: 2,
              right: 65.5,
              top: 9,
              at: 2600,
            },
            {
              who: "astrabun",
              line: "story.ch4.opening.awake",
              left: 2,
              right: 65.5,
              top: 36,
              at: 4000,
            },
          ],
        },
      ],
    },
    {
      // Round to the wheel: who flies this, and how you got aboard.
      id: "thats-skye",
      panels: [
        {
          backdrop: "heights-deck",
          width: 1,
          ms: 4600,
          cues: [{ at: 200, cue: "snore", semitones: 2 }],
          camera: {
            from: { x: 14, y: -6, zoom: 1.5 },
            to: { x: 28, y: -11, zoom: 1.75 },
            at: 200,
            ms: 1900,
          },
          actors: [
            SKYE,
            {
              who: "astrabun",
              pose: "idle",
              facing: "left",
              mood: "normal",
              layer: "mid",
              reach: { by: -1.2, at: 1700 },
              spot: { x: 40.6, bottom: HEIGHTS_GROUND.deck, height: 22 },
            },
            {
              // Sitting up where it landed, looking at who flies this.
              who: "you",
              pose: "sit",
              facing: "left",
              mood: "normal",
              layer: "mid",
              on: "the coil of rope",
              spot: { x: 47.6, bottom: 21.5, height: 21 },
            },
          ],
          props: [...WRITING_ITSELF, COIL_RIM],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.opening.skye",
              left: 40,
              right: 3,
              top: 5,
              at: 1700,
            },
          ],
        },
      ],
    },
    {
      // What the pencil wrote, on its right page.
      id: "logbook",
      panels: [
        {
          backdrop: "close",
          width: 1,
          ms: 4600,
          cues: [{ at: 300, cue: "pencilWrites" }],
          camera: {
            from: { x: 0, y: 0, zoom: 1.04 },
            to: { x: 0, y: -1, zoom: 1.1 },
            ms: 4400,
          },
          actors: [],
          props: [
            {
              picture: "heights-logbook-close",
              spot: { x: 50, bottom: 4, height: 92 },
              words: {
                line: "story.ch4.opening.logbook",
                at: 900,
                // On the paper, whose right edge leans in at the top, and
                // three lines in every language.
                left: 52,
                top: 28,
                width: 25.5,
                height: 26,
              },
            },
            {
              picture: "heights-pencil",
              front: true,
              spot: { x: 74.5, bottom: 36, height: 26 },
              motion: { kind: "write", at: 300 },
            },
          ],
        },
      ],
    },
    ...DOCK_PAGES,
  ],
};
