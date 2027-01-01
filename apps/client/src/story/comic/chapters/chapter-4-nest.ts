/**
 * Chapter 4, panels 9, 10 and 10a, after the night at the mortar: the mochi
 * is done; then the Nest, still in the dark, before the Keeper. Snoozaku asleep over the party, one more bad dream leaking out of it; then
 * Mystowl says how it wakes, and the player says yes.
 */
import { HEIGHTS_GROUND } from "../backdrops/dozy-heights-ground";
import type { Comic, ComicActor, PictureProp } from "../comic-types";

/** On its bed (heights-nest.ts BED), asleep. */
const asleep: ComicActor = {
  who: "snoozaku",
  pose: "sit",
  facing: "down",
  on: "the bed",
  spot: { x: 50, bottom: 36.2, height: 34 },
};
/** Its nightmares, out and back: behind it, and one over the bed's edge. */
const wisp = (
  x: number,
  bottom: number,
  height: number,
  at: number,
  front = false,
): PictureProp => ({
  picture: "heights-nightmare",
  front,
  spot: { x, bottom, height },
  motion: { kind: "seep", at },
});
const wisps = [
  wisp(40.5, 47, 20, 0),
  wisp(59, 50, 23, 900),
  wisp(53.5, 56, 17, 1900),
  wisp(44.5, 38, 14, 2600, true),
];
/** On the landing, at the stairs' foot, looking up at it. */
const lookingUp = { pose: "idle", facing: "up", mood: "normal" } as const;
const BOWL_HEIGHT = 7;

/** Panel 10: over Mystowl's shoulder, on you and Astrabun. */
const OVER_ITS_SHOULDER = { x: 15, y: -25, zoom: 1.5 };
/** Mystowl, the one whose shoulder it is. */
const inFront = { x: 27.5, bottom: -13.7, height: 48 };
const byTheStairs: ComicActor[] = [
  { ...asleep },
  {
    who: "you",
    pose: "idle",
    facing: "left",
    mood: "normal",
    spot: { x: 53, bottom: HEIGHTS_GROUND.nestLanding, height: 24 },
  },
  {
    who: "astrabun",
    pose: "idle",
    facing: "left",
    mood: "normal",
    moods: [{ at: 2700, mood: "happy" }],
    beats: [{ at: 2800, pose: "victory" }],
    spot: { x: 63, bottom: HEIGHTS_GROUND.nestLanding, height: 24 },
  },
];
const itsBowl: PictureProp = {
  picture: "heights-mochi-bowl",
  front: true,
  spot: {
    x: 69.5,
    bottom: HEIGHTS_GROUND.nestLanding - 1.2,
    height: BOWL_HEIGHT,
  },
};

export const CHAPTER_4_NEST: Comic = {
  id: "ch4.nest",
  place: { after: "c4-t7" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.nest.title",
  pages: [
    {
      // On the bridge, at the end of the night, the sky already paling: a bowl of round mochi, and
      // somebody who sat still.
      id: "done",
      panels: [
        {
          backdrop: "heights-bridge-first-light",
          width: 1,
          ms: 4000,
          cues: [
            { at: 100, cue: "breeze", volume: 0.5 },
            { at: 500, cue: "giggle" },
          ],
          camera: {
            from: { x: -26, y: -8, zoom: 1.56 },
            to: { x: -28, y: -10, zoom: 1.66 },
            ms: 3600,
          },
          actors: [
            {
              who: "you",
              pose: "sit",
              facing: "right",
              mood: "happy",
              spot: { x: 74.4, bottom: HEIGHTS_GROUND.bridgeFar, height: 21 },
            },
            {
              who: "astrabun",
              // One hop for joy, and down again beside you.
              pose: "idle",
              beats: [{ at: 300, pose: "victory" }],
              facing: "down",
              mood: "happy",
              spot: { x: 81, bottom: HEIGHTS_GROUND.bridgeFar, height: 25 },
            },
          ],
          props: [
            {
              picture: "heights-mortar",
              spot: { x: 86.2, bottom: 18.2, height: 16 },
            },
            {
              picture: "heights-mochi-bowl",
              front: true,
              spot: { x: 84.8, bottom: 15.6, height: 8 },
            },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.bridge.done",
              left: 60,
              right: 12,
              top: 8,
              at: 600,
            },
          ],
        },
      ],
    },
    {
      // Panel 9 · low angle · 7 s: up the stairs to it, in full at last.
      id: "one-more",
      panels: [
        {
          backdrop: "heights-nest",
          width: 1,
          ms: 7000,
          cues: [
            { at: 600, cue: "mm", volume: 0.5 },
            // Your foot, on the first step.
            { at: 1400, cue: "hop", volume: 0.35 },
            { at: 2300, cue: "greatSnore" },
          ],
          camera: {
            from: { x: 0, y: -25, zoom: 1.5 },
            to: { x: 0, y: 23, zoom: 1.48 },
            at: 1400,
            ms: 2100,
          },
          actors: [
            asleep,
            {
              who: "you",
              ...lookingUp,
              walkIn: { from: -3, ms: 1400 },
              spot: { x: 47, bottom: HEIGHTS_GROUND.nestLanding, height: 22 },
            },
            {
              who: "astrabun",
              ...lookingUp,
              spot: { x: 57, bottom: HEIGHTS_GROUND.nestLanding, height: 22 },
            },
            {
              who: "mystowl",
              ...lookingUp,
              spot: { x: 38, bottom: HEIGHTS_GROUND.nestLanding, height: 22 },
            },
          ],
          props: [
            ...wisps,
            {
              picture: "heights-mochi-bowl",
              front: true,
              spot: {
                x: 63,
                bottom: HEIGHTS_GROUND.nestLanding - 1.2,
                height: BOWL_HEIGHT,
              },
            },
          ],
          sounds: [
            // It stops when your foot comes down. Clear of the wisps that rise
            // by the pillows.
            {
              text: "mm~",
              x: 33.2,
              bottom: 54,
              tilt: -6,
              size: "soft",
              at: 600,
              until: 1400,
              layer: "mid",
            },
            {
              // Low enough that it fades out under the first bubble, not behind it.
              text: "ZZZZ…",
              x: 15,
              bottom: 36,
              tilt: -7,
              size: "loud",
              tinted: true,
              at: 2400,
              drift: true,
            },
          ],
          // The bridge was at dawn: up here the night isn't over. Said once the
          // camera is up: on its way the bed crosses the words.
          caption: "story.ch4.nest.stillNight",
          captionAt: 3500,
          bubbles: [
            {
              who: "snoozaku",
              line: "story.ch4.nest.oneMore",
              voice: "whisper",
              left: 20,
              right: 20,
              top: 4,
              at: 4600,
            },
            {
              who: "snoozaku",
              line: "story.ch4.nest.theyCanRest",
              voice: "whisper",
              left: 20,
              right: 20,
              top: 17,
              at: 5600,
            },
          ],
        },
      ],
    },
    {
      // Close: what it is afraid of.
      id: "get-out",
      panels: [
        {
          backdrop: "heights-nest",
          width: 1,
          ms: 4600,
          cues: [{ at: 300, cue: "greatSnore", volume: 0.3 }],
          camera: {
            from: { x: 0, y: 13, zoom: 1.7 },
            to: { x: 0, y: 17, zoom: 1.9 },
            ms: 4200,
          },
          actors: [asleep],
          props: [...wisps, wisp(35.5, 40, 16, 700), wisp(64.5, 42, 18, 1500)],
          bubbles: [
            {
              who: "snoozaku",
              line: "story.ch4.nest.getOut",
              voice: "whisper",
              left: 14,
              right: 14,
              top: 4,
              at: 1200,
            },
          ],
        },
      ],
    },
    {
      // Panel 10 · medium · 4 s, then 10a: it waits for your reply.
      id: "the-dreamer",
      panels: [
        {
          backdrop: "heights-nest",
          width: 1,
          ms: 4000,
          cues: [{ at: 600, cue: "greatSnore", volume: 0.35 }],
          camera: {
            from: OVER_ITS_SHOULDER,
            to: OVER_ITS_SHOULDER,
            ms: 1,
          },
          actors: [
            ...byTheStairs,
            {
              who: "mystowl",
              pose: "idle",
              facing: "up",
              noShadow: "cut off",
              beats: [{ at: 1700, pose: "basic" }],
              spot: inFront,
            },
          ],
          props: [...wisps, itsBowl],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.nest.walksThrough",
              left: 1,
              right: 42,
              top: 2,
              at: 400,
            },
            {
              who: "mystowl",
              line: "story.ch4.nest.theDreamer",
              left: 1,
              right: 42,
              top: 18,
              at: 1600,
            },
            {
              who: "astrabun",
              line: "story.ch4.nest.bringMochi",
              left: 65,
              right: 3,
              top: 34,
              at: 2800,
            },
          ],
        },
      ],
      replies: [
        { id: "illLead", line: "story.ch4.nest.illLead" },
        { id: "whyMe", line: "story.ch4.nest.whyMe" },
      ],
    },
    {
      // Only after "Why me?": Mystowl turns round to you.
      id: "just-keep-going",
      after: "whyMe",
      panels: [
        {
          backdrop: "heights-nest",
          width: 1,
          ms: 4600,
          camera: {
            from: OVER_ITS_SHOULDER,
            to: { ...OVER_ITS_SHOULDER, y: -27, zoom: 1.56 },
            ms: 2400,
          },
          actors: [
            ...byTheStairs.map((a) => ({
              ...a,
              moods: undefined,
              beats: undefined,
            })),
            {
              who: "mystowl",
              pose: "idle",
              facing: "right",
              mood: "happy",
              noShadow: "cut off",
              spot: inFront,
            },
          ],
          props: [...wisps, itsBowl],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.nest.spoilTheEnding",
              left: 3,
              right: 50,
              top: 4,
              at: 400,
            },
            {
              who: "mystowl",
              line: "story.ch4.nest.keepGoing",
              left: 3,
              right: 50,
              top: 22,
              at: 2400,
            },
          ],
        },
      ],
    },
  ],
};
