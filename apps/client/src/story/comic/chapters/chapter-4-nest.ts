/**
 * Chapter 4, panels 9, 10 and 10a: the Nest at night, before the Keeper.
 * Snoozaku asleep over the party, one more bad dream leaking out of it; then
 * Mystowl says how it wakes, and the player says yes.
 */
import type { Comic, ComicActor, PictureProp } from "../comic-types";

/** On its bed (heights-nest.ts BED), asleep. */
const asleep: ComicActor = {
  who: "snoozaku",
  pose: "sit",
  facing: "down",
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
const OVER_ITS_SHOULDER = { x: 15, y: -21, zoom: 1.5 };
const byTheStairs: ComicActor[] = [
  { ...asleep },
  {
    who: "you",
    pose: "idle",
    facing: "left",
    mood: "normal",
    spot: { x: 53, bottom: 4, height: 24 },
  },
  {
    who: "astrabun",
    pose: "idle",
    facing: "left",
    mood: "normal",
    moods: [{ at: 2700, mood: "happy" }],
    beats: [{ at: 2800, pose: "victory" }],
    spot: { x: 63, bottom: 4, height: 24 },
  },
];
const itsBowl: PictureProp = {
  picture: "heights-mochi-bowl",
  front: true,
  spot: { x: 69.5, bottom: 3, height: BOWL_HEIGHT },
};

export const CHAPTER_4_NEST: Comic = {
  id: "ch4.nest",
  place: { after: "c4-t7" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.nest.title",
  pages: [
    {
      // Panel 9 · low angle · 6 s: up the stairs to it, in full at last.
      id: "one-more",
      panels: [
        {
          backdrop: "heights-nest",
          width: 1,
          ms: 6000,
          cues: [
            { at: 600, cue: "mm", volume: 0.5 },
            // Your foot, on the first step.
            { at: 1400, cue: "hop", volume: 0.35 },
            { at: 2300, cue: "greatSnore" },
          ],
          camera: {
            from: { x: 0, y: -25, zoom: 1.5 },
            to: { x: 0, y: 18, zoom: 1.38 },
            at: 1400,
            ms: 2100,
          },
          actors: [
            asleep,
            {
              who: "you",
              ...lookingUp,
              walkIn: { from: -3, ms: 1400 },
              spot: { x: 47, bottom: 4, height: 22 },
            },
            {
              who: "astrabun",
              ...lookingUp,
              spot: { x: 57, bottom: 3.4, height: 22 },
            },
            {
              who: "mystowl",
              ...lookingUp,
              spot: { x: 38, bottom: 3.4, height: 22 },
            },
          ],
          props: [
            ...wisps,
            {
              picture: "heights-mochi-bowl",
              front: true,
              spot: { x: 63, bottom: 2.6, height: BOWL_HEIGHT },
            },
          ],
          sounds: [
            // It stops when your foot comes down.
            {
              text: "mm~",
              x: 38.4,
              bottom: 54,
              tilt: -6,
              size: "soft",
              at: 600,
              until: 1400,
              layer: "mid",
            },
            {
              text: "ZZZZ…",
              x: 23,
              bottom: 56,
              tilt: -7,
              size: "loud",
              tinted: true,
              at: 2400,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "snoozaku",
              line: "story.ch4.nest.oneMore",
              left: 20,
              right: 20,
              top: 4,
              at: 3600,
            },
            {
              who: "snoozaku",
              line: "story.ch4.nest.theyCanRest",
              left: 20,
              right: 20,
              top: 17,
              at: 4600,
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
              noShadow: true,
              beats: [{ at: 1700, pose: "basic" }],
              spot: { x: 27.5, bottom: -6.5, height: 48 },
            },
          ],
          props: [...wisps, itsBowl],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.nest.walksThrough",
              left: 3,
              right: 53,
              top: 4,
              at: 400,
            },
            {
              who: "mystowl",
              line: "story.ch4.nest.theDreamer",
              left: 3,
              right: 53,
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
      id: "only-one-awake",
      after: "whyMe",
      panels: [
        {
          backdrop: "heights-nest",
          width: 1,
          ms: 2600,
          camera: {
            from: OVER_ITS_SHOULDER,
            to: { ...OVER_ITS_SHOULDER, zoom: 1.56 },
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
              noShadow: true,
              spot: { x: 27.5, bottom: -6.5, height: 48 },
            },
          ],
          props: [...wisps, itsBowl],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.nest.onlyOneAwake",
              left: 3,
              right: 53,
              top: 8,
              at: 400,
            },
          ],
        },
      ],
    },
  ],
};
