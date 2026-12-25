/**
 * Chapter 4, panel 8: the bridge to the Nest at night, after the sixth
 * stage. Mystowl on the bridge's post: we ask what it saw, and it would
 * rather sleep. Then Astrabun, alone with its mortar and the moon, keeps its
 * promise and explains.
 */
import { HEIGHTS_GROUND } from "../backdrops/dozy-heights-ground";
import type {
  Comic,
  ComicActor,
  ComicPanel,
  PictureProp,
} from "../comic-types";

/** Its mortar, beside it at every panel shape. */
const MORTAR_SPOT = { x: 86.2, bottom: 18.2, height: 16 };
const mortar: PictureProp = { picture: "heights-mortar", spot: MORTAR_SPOT };
/** The log it stands on, to reach over the rim. */
const itsLog: PictureProp = {
  picture: "heights-log",
  spot: { x: 82.6, bottom: 17.6, height: 13.3 },
};
/** When the mallet lands: each its "pound", its "thunk" and its dent. */
const POUNDS = [2900, 3650, 4400];
/** On the bridge's post, all through. */
const onItsPost = { x: 50, bottom: 38.6, height: 23 };
/** Astrabun by the mortar, its eyes on the moon. */
const alone: ComicActor = {
  who: "astrabun",
  pose: "idle",
  facing: "right",
  mood: "normal",
  on: "its log",
  onWide: 0.4,
  spot: { x: 82.7, bottom: 28, height: 24 },
};
/** Over the bridge, Mystowl still in sight, Astrabun far down it. */
const OVER_THE_BRIDGE = { x: -15, y: 5, zoom: 1.3 };
/** On Mystowl, you under it. */
const ON_THE_POST = { x: 4, y: -3, zoom: 1.6 };
const you: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  mood: "normal",
  spot: { x: 43, bottom: HEIGHTS_GROUND.bridgeNear, height: 24 },
};
const mystowl: ComicActor = {
  who: "mystowl",
  pose: "sit",
  mood: "normal",
  on: "the bridge's post",
  onWide: 0.26,
  spot: onItsPost,
};
const atThePost = {
  backdrop: "heights-bridge",
  width: 1,
  props: [itsLog, mortar],
} as const satisfies Partial<ComicPanel>;

/** Beside its mortar: you have come over, and it looks up. */
const youByIt: ComicActor = {
  ...you,
  spot: { x: 73.4, bottom: HEIGHTS_GROUND.bridgeFar, height: 24 },
};
/** Nightmares up out of the clouds, one after another, and they stay. */
const nightmare = (
  x: number,
  bottom: number,
  height: number,
  at: number,
): PictureProp => ({
  picture: "heights-nightmare-small",
  spot: { x, bottom, height },
  afloat: true,
  at,
  over: 700,
  slide: { from: { x: -1.5, y: 9 }, at, ms: 1300, asLeg: true },
});
const NIGHTMARES = [
  nightmare(56.5, 27, 13, 300),
  nightmare(61, 39, 15, 1100),
  nightmare(65.5, 28, 12, 1900),
];
const UNDER_THE_MOON = { x: -20, y: 4.5, zoom: 1.4 };

export const CHAPTER_4_BRIDGE: Comic = {
  id: "ch4.bridge",
  place: { after: "c4-t6" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.bridge.title",
  pages: [
    {
      id: "didnt-see",
      panels: [
        {
          ...atThePost,
          ms: 3200,
          // "Wind; rope creaking."
          cues: [
            { at: 100, cue: "breeze" },
            { at: 1700, cue: "creak", volume: 0.5 },
          ],
          camera: { from: ON_THE_POST, to: ON_THE_POST, ms: 1 },
          actors: [
            you,
            {
              ...mystowl,
              mood: "dizzy",
              moods: [{ at: 1500, mood: "normal" }],
            },
            alone,
          ],
          caption: "story.ch4.bridge.lastBridge",
          captionAt: 100,
          // Short of the moon's glow.
          captionRight: 20,
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.bridge.didntSee",
              left: 58,
              right: 12,
              top: 28,
              at: 600,
            },
          ],
        },
      ],
      replies: [
        { id: "whosTheGardener", line: "story.ch4.bridge.whosTheGardener" },
        { id: "whatDidYouSee", line: "story.ch4.bridge.whatDidYouSee" },
      ],
    },
    {
      // Asked, it is suddenly asleep.
      id: "zzz",
      panels: [
        {
          ...atThePost,
          ms: 2600,
          cues: [{ at: 500, cue: "snore", volume: 0.5 }],
          camera: { from: ON_THE_POST, to: ON_THE_POST, ms: 1 },
          actors: [you, { ...mystowl, asleep: { at: 300 } }, alone],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.bridge.zzz",
              left: 58,
              right: 12,
              top: 20,
              at: 600,
            },
          ],
        },
      ],
      replies: [{ id: "notAsleep", line: "story.ch4.bridge.notAsleep" }],
    },
    {
      // One eye open. The finale answers this one bubble.
      id: "do-it-wrong",
      panels: [
        {
          ...atThePost,
          ms: 4000,
          camera: {
            from: ON_THE_POST,
            // (No further right: Astrabun is alone just past the edge.)
            to: { x: 4, y: 0, zoom: 1.6 },
            at: 400,
            ms: 2800,
          },
          actors: [you, mystowl, alone],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.bridge.doItWrong",
              left: 58,
              right: 14,
              top: 8,
              at: 1200,
            },
          ],
        },
      ],
    },
    {
      // From Mystowl over the bridge to who it means, and then it says it.
      id: "go-and-ask",
      panels: [
        {
          ...atThePost,
          ms: 4200,
          cues: [{ at: 100, cue: "breeze" }],
          camera: {
            from: ON_THE_POST,
            to: OVER_THE_BRIDGE,
            at: 200,
            ms: 1700,
          },
          actors: [you, mystowl, alone],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.bridge.goAndAsk",
              left: 40,
              right: 24,
              top: 12,
              at: 1500,
            },
          ],
        },
      ],
    },
    {
      // Over to Astrabun, its eyes on the moon. No joke here. The two lines
      // have a page each: in one, the first bubble's tail would cross you.
      id: "home",
      panels: [
        {
          ...atThePost,
          ms: 4000,
          cues: [{ at: 0, cue: "breeze", volume: 0.5 }],
          camera: {
            from: { x: -18, y: 6, zoom: 1.36 },
            to: UNDER_THE_MOON,
            ms: 4000,
          },
          actors: [
            { ...youByIt, walkIn: { from: -1.8, ms: 1000 } },
            alone,
            mystowl,
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.bridge.home",
              left: 58,
              right: 23,
              top: 14,
              at: 1200,
            },
          ],
        },
      ],
    },
    {
      id: "sit-still",
      panels: [
        {
          ...atThePost,
          ms: 3200,
          camera: { from: UNDER_THE_MOON, to: UNDER_THE_MOON, ms: 1 },
          actors: [youByIt, alone, mystowl],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.bridge.sitStill",
              left: 63,
              right: 18,
              top: 14,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // Down from the moon to the mortar: why, and what it takes.
      id: "to-make-mochi",
      panels: [
        {
          ...atThePost,
          ms: 4600,
          camera: {
            from: UNDER_THE_MOON,
            to: { x: -30, y: -4, zoom: 1.7 },
            at: 200,
            ms: 2400,
          },
          actors: [mystowl, youByIt, { ...alone, facing: "down" }],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.bridge.anythingNice",
              left: 18,
              right: 52,
              top: 3,
              at: 700,
            },
            {
              who: "astrabun",
              line: "story.ch4.bridge.toMakeMochi",
              left: 64,
              right: 8,
              top: 8,
              at: 2300,
            },
          ],
        },
      ],
    },
    {
      id: "guard-my-mortar",
      panels: [
        {
          // It stays this time, and pounds.
          backdrop: "heights-bridge",
          width: 1,
          ms: 5000,
          cues: POUNDS.map((at) => ({ at, cue: "pound", volume: 0.7 })),
          camera: {
            from: OVER_THE_BRIDGE,
            to: { x: -20, y: 5, zoom: 1.4 },
            ms: 1500,
          },
          actors: [
            mystowl,
            youByIt,
            { ...alone, facing: "down", pounds: POUNDS },
          ],
          props: [
            itsLog,
            {
              picture: "heights-mortar-struck",
              spot: MORTAR_SPOT,
              struck: { picture: "heights-mochi-heap", at: POUNDS, foot: 41 },
            },
          ],
          // Right over the mortar, one for each blow.
          sounds: POUNDS.map((at, i) => ({
            text: "thunk",
            x: [80.4, 79.8, 80.8][i],
            bottom: [29, 30.5, 29][i],
            tilt: [6, -7, 5][i],
            size: "soft",
            at,
            ...(i < POUNDS.length - 1 ? { until: at + 400 } : {}),
          })),
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.bridge.guardMortar",
              left: 57,
              right: 21,
              top: 8,
              at: 1100,
            },
          ],
        },
      ],
    },
    {
      // What it is guarded from: they come up out of the clouds, by the
      // bridge, and Mystowl saw them first.
      id: "they-smelled-it",
      panels: [
        {
          backdrop: "heights-bridge",
          width: 1,
          ms: 5000,
          cues: [
            { at: 200, cue: "breeze" },
            { at: 700, cue: "pound", volume: 0.7 },
          ],
          camera: {
            from: { x: -20, y: 5, zoom: 1.4 },
            to: OVER_THE_BRIDGE,
            ms: 2200,
          },
          actors: [
            { ...mystowl, moods: [{ at: 400, mood: "focus" }] },
            { ...youByIt, facing: "left" },
            {
              ...alone,
              facing: "down",
              pounds: [700],
              // Then it looks up from the mortar, at what Mystowl sees.
              turns: [{ at: 1700, facing: "left" }],
            },
          ],
          props: [
            ...NIGHTMARES,
            itsLog,
            {
              picture: "heights-mortar-struck",
              spot: MORTAR_SPOT,
              struck: { picture: "heights-mochi-heap", at: [700], foot: 41 },
            },
          ],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.bridge.nightmares",
              left: 30,
              right: 34,
              top: 5,
              at: 900,
            },
          ],
        },
      ],
    },
  ],
};
