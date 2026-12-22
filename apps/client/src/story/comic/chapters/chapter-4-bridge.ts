/**
 * Chapter 4, panel 8: the bridge to the Nest at night, after the sixth
 * stage. Mystowl on the bridge's post, dizzy, then calm; and Astrabun, alone
 * with its mortar and the moon. "Medium, then wide": a page each.
 */
import type { Comic, ComicActor, PictureProp } from "../comic-types";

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
  spot: { x: 82.7, bottom: 28, height: 24 },
};
/** Both pages: over the bridge, Mystowl still in sight, Astrabun far down it. */
const OVER_THE_BRIDGE = { x: -15, y: 5, zoom: 1.3 };

export const CHAPTER_4_BRIDGE: Comic = {
  id: "ch4.bridge",
  place: { after: "c4-t6" },
  element: "psychic",
  kicker: "story.ch4.kicker",
  title: "story.ch4.bridge.title",
  pages: [
    {
      id: "go-and-ask",
      panels: [
        {
          // It holds on Mystowl, then drifts over the bridge to who it means.
          backdrop: "heights-bridge",
          width: 1,
          ms: 4200,
          // "Wind; rope creaking."
          cues: [
            { at: 100, cue: "breeze" },
            { at: 2700, cue: "creak", volume: 0.5 },
          ],
          camera: {
            from: { x: 4, y: 4, zoom: 1.6 },
            to: OVER_THE_BRIDGE,
            at: 2600,
            ms: 1500,
          },
          actors: [
            {
              who: "you",
              pose: "idle",
              facing: "right",
              mood: "normal",
              spot: { x: 43, bottom: 20.4, height: 24 },
            },
            {
              who: "mystowl",
              pose: "sit",
              mood: "dizzy",
              moods: [{ at: 1500, mood: "normal" }],
              spot: onItsPost,
            },
            alone,
          ],
          props: [itsLog, mortar],
          bubbles: [
            {
              who: "mystowl",
              line: "story.ch4.bridge.didntSee",
              left: 4,
              right: 26,
              top: 4,
              at: 600,
            },
            {
              who: "mystowl",
              line: "story.ch4.bridge.goAndAsk",
              left: 4,
              right: 26,
              top: 18,
              at: 1800,
            },
          ],
        },
      ],
    },
    {
      id: "guard-my-mortar",
      panels: [
        {
          // Over to Astrabun, with you. It stays this time, and pounds.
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
            { who: "mystowl", pose: "sit", mood: "normal", spot: onItsPost },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              mood: "normal",
              walkIn: { from: -4, ms: 1300 },
              spot: { x: 71.6, bottom: 21, height: 24 },
            },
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
              line: "story.ch4.bridge.anythingNice",
              left: 36,
              right: 18,
              top: 4,
              at: 1100,
            },
            {
              who: "astrabun",
              line: "story.ch4.bridge.guardMortar",
              left: 36,
              right: 18,
              top: 18,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
