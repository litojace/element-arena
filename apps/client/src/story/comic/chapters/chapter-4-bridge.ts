/**
 * Chapter 4, panel 8: the bridge to the Nest at night, after the sixth
 * stage. Mystowl on the bridge's post, dizzy, then calm; and Astrabun, alone
 * with its mortar and the moon. "Medium, then wide": a page each.
 */
import type { Comic, ComicActor, PictureProp } from "../comic-types";

/** Its mortar, beside it at every panel shape. */
const mortar: PictureProp = {
  picture: "heights-mortar",
  spot: { x: 86.2, bottom: 18.2, height: 18 },
};
/** On the bridge's post, all through. */
const onItsPost = { x: 50, bottom: 38.6, height: 23 };
/** Astrabun by the mortar, its eyes on the moon. */
const alone: ComicActor = {
  who: "astrabun",
  pose: "idle",
  facing: "right",
  mood: "normal",
  spot: { x: 79.6, bottom: 20, height: 24 },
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
          props: [mortar],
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
          // Over to Astrabun, with you. It doesn't hop. One soft pound.
          backdrop: "heights-bridge",
          width: 1,
          ms: 4200,
          cues: [{ at: 3300, cue: "pound", volume: 0.7 }],
          camera: {
            from: OVER_THE_BRIDGE,
            to: { x: -25, y: 0, zoom: 1.5 },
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
            { ...alone, beats: [{ at: 3100, pose: "basic" }] },
          ],
          props: [mortar],
          sounds: [
            {
              text: "thunk",
              x: 88,
              bottom: 45,
              tilt: 6,
              size: "soft",
              at: 3300,
            },
          ],
          bubbles: [
            {
              who: "astrabun",
              line: "story.ch4.bridge.anythingNice",
              left: 34,
              right: 23,
              top: 4,
              at: 1100,
            },
            {
              who: "astrabun",
              line: "story.ch4.bridge.guardMortar",
              left: 34,
              right: 23,
              top: 18,
              at: 2300,
            },
          ],
        },
      ],
    },
  ],
};
