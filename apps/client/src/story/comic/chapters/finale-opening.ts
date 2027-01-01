/**
 * The finale's opening, before its first stage (docs/story/finale.md on
 * claude/story-design, "Opening", with F2 of docs/story/read-through/
 * finale.md on claude/story-read-through): panels 1 and 2. The season's
 * first shot again, at night, with everybody behind you; the spot where
 * Wombolder said hello; Terradon in the road, again; and seven Echoes, who
 * hate noise. "Previously" goes before them (finale-previously.ts).
 */
import type { CharacterId } from "@arena/shared";
import type {
  Comic,
  ComicActor,
  ComicPanel,
  Facing,
  PanelSpot,
} from "../comic-types";
import { CHAPTER_1_OPENING } from "./chapter-1-opening";
import { arrived } from "./arrived";
import { hunt } from "./finale-hunt";
import { FINALE_PREVIOUSLY } from "./finale-previously";

/** Chapter 1's first panel: the finale's stands on its camera and its spot. */
const FIRST = CHAPTER_1_OPENING.pages[0].panels[0];
const firstSpot = (who: string) =>
  FIRST.actors.find((a) => a.who === who)!.spot;

/** And its reply panel, over your shoulder: where Wombolder said hello. */
const HELLO = CHAPTER_1_OPENING.pages.find((p) => p.id === "reply")!.panels[0];
const helloSpot = (who: string) =>
  HELLO.actors.find((a) => a.who === who)!.spot;

/** Mossloth, flat out across Terradon's back: `on`, where Terradon sits. */
const asleepOn = (on: PanelSpot, facing: Facing): ComicActor => ({
  who: "mossloth",
  pose: "sit",
  mood: "happy",
  facing,
  lean: 58,
  on: "Terradon's back",
  noShadow: "behind a thing",
  spot: {
    x: on.x,
    aside: 0.42,
    bottom: on.bottom + on.height * 0.5,
    height: on.height * 0.6,
  },
});

/** The first shot's front row: low, so that Cindrake's shout has room above. */
const ROW = 14.5;

/** Where Terradon sits in the first shot, and close by it. */
const FAR_ROCK = { x: firstSpot("terradon").x, bottom: ROW, height: 31 };
const ROCK = { x: 57, bottom: 3, height: 46 };

/** An Echo of T1's seven, standing up in the road, wincing. */
const wakes = (
  who: CharacterId,
  x: number,
  bottom: number,
  height: number,
  facing: Facing,
  at: number,
): ComicActor => ({
  who,
  pose: "idle",
  mood: "hurt",
  echo: true,
  facing,
  spot: { x, bottom, height },
  rise: { at, ms: 600 },
});

/** Terradon in the road, again, and what it likes about it. */
const boulder = {
  // Panel 2 · close · high angle.
  backdrop: "vale-night-close",
  width: 1,
  ms: 5200,
  cues: [{ at: 200, cue: "snore", cutAfter: 1700 }],
  camera: {
    from: { x: 2, y: 0, zoom: 1.14 },
    to: { x: 0, y: 1, zoom: 1.17 },
    ms: 5200,
  },
  actors: [
    asleepOn(ROCK, "down"),
    {
      who: "terradon",
      pose: "sit",
      spot: ROCK,
      moods: [
        { at: 0, mood: "happy" },
        { at: 1900, mood: "normal" },
      ],
    },
    {
      who: "wombolder",
      pose: "idle",
      facing: "right",
      noShadow: "cut off",
      spot: { x: 34, bottom: -4, height: 53 },
    },
    {
      who: "pangrove",
      pose: "idle",
      facing: "left",
      noShadow: "cut off",
      // Straight down, and it can't look away from it.
      crest: { lean: 0.1, bent: true },
      spot: { x: 84, bottom: -10, height: 58 },
    },
    {
      who: "you",
      pose: "idle",
      facing: "right",
      noShadow: "cut off",
      spot: { x: 12, bottom: -12, height: 60 },
      lean: 6,
    },
  ],
  bubbles: [
    {
      who: "wombolder",
      line: "story.finale.roadAgain",
      left: 34,
      right: 40,
      top: 5,
      at: 500,
    },
    {
      who: "terradon",
      line: "story.finale.likeThisSpot",
      left: 43,
      right: 31,
      top: 5,
      at: 2000,
    },
  ],
} satisfies ComicPanel;

/** … and what Pangrove's sprout says about it: a clue, so near and alone. */
const HUMS = 4300;
const sproutDown: ComicPanel = {
  ...boulder,
  ms: 5600,
  cues: [{ at: HUMS, cue: "mm" }],
  camera: {
    from: { x: -12, y: -7, zoom: 1.28 },
    to: { x: -15, y: -8, zoom: 1.34 },
    ms: 5000,
  },
  shake: { at: HUMS, strength: "light" },
  actors: arrived(boulder.actors).map((one) =>
    one.crest ? { ...one, crest: { ...one.crest, tugs: [500, HUMS] } } : one,
  ),
  sounds: [
    {
      text: "mm~",
      x: 44,
      bottom: 3,
      tilt: -4,
      size: "soft",
      at: HUMS,
      drift: true,
    },
  ],
  bubbles: [
    {
      who: "pangrove",
      line: "story.finale.pointsDown",
      left: 48,
      right: 22,
      top: 4,
      at: 800,
    },
    {
      who: "pangrove",
      line: "story.finale.maybeMind",
      left: 66,
      right: 2,
      top: 12,
      at: 2600,
    },
  ],
};

export const FINALE_OPENING: Comic = {
  id: "c8.opening",
  place: { before: "finale-t1" },
  element: "nature",
  kicker: "story.finale.kicker",
  title: "story.finale.title",
  pages: [
    ...FINALE_PREVIOUSLY,
    {
      id: "road",
      panels: [
        {
          // Panel 1 · establishing · eye level, low · 6 s.
          backdrop: "vale-night",
          width: 1,
          ms: 6000,
          cues: [{ at: 300, cue: "hum", volume: 1.3, semitones: -1 }],
          camera: { ...FIRST.camera!, ms: 5000 },
          actors: [
            ...hunt(),
            {
              // Where the first shot had its boulder: it always was one.
              who: "terradon",
              pose: "sit",
              facing: "up",
              spot: FAR_ROCK,
            },
            asleepOn(FAR_ROCK, "up"),
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              // Its own size, flame and all, as in a match: the shout gives way.
              spot: { x: 16.5, bottom: ROW, height: 31 },
              // Round to the crowd, to tell them.
              turns: [{ at: 2500, facing: "left" }],
              beats: [{ at: 2800, pose: "basic" }],
            },
            {
              // Ahead of everybody, and back to Cindrake to answer.
              who: "voltkit",
              pose: "idle",
              facing: "right",
              spot: { x: 49, bottom: ROW, height: 28 },
              turns: [{ at: 3400, facing: "left" }],
              // It has been still for four whole seconds.
              beats: [
                { at: 700, pose: "blink" },
                { at: 4000, pose: "basic" },
              ],
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              // A step on from there: Cindrake's shout goes beside its ears.
              spot: {
                ...firstSpot("you"),
                x: firstSpot("you").x + 4,
                bottom: ROW,
              },
              beats: [{ at: 1200, pose: "blink" }],
            },
          ],
          sounds: [
            {
              text: "hmmMMmm~",
              x: 60,
              bottom: 3,
              tilt: -3,
              size: "soft",
              at: 300,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.finale.sneaking",
              left: 1,
              right: 50,
              top: 26,
              at: 2800,
              voice: "shout",
              // Its name stays under the caption, in Vietnamese too.
              tight: true,
            },
            {
              who: "voltkit",
              line: "story.finale.quietest",
              left: 34,
              right: 40,
              top: 62,
              at: 4000,
            },
          ],
          caption: "story.finale.sameRoad",
          captionAt: 1400,
        },
      ],
    },
    {
      id: "hello",
      panels: [
        {
          // F2: the first meeting's camera, at night. The finale's own line
          // (panel 16) stands on it again.
          backdrop: "vale-night",
          width: 1,
          ms: 3600,
          camera: HELLO.camera,
          actors: [
            ...hunt(["wombolder"]),
            {
              who: "wombolder",
              pose: "idle",
              spot: helloSpot("wombolder"),
              beats: [{ at: 1500, pose: "skill0" }],
            },
            {
              who: "you",
              pose: "idle",
              facing: "up",
              noShadow: "cut off",
              spot: helloSpot("you"),
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.finale.saidHello",
              left: 40,
              right: 4,
              top: 9,
              at: 400,
            },
          ],
        },
      ],
    },
    { id: "boulder", panels: [boulder] },
    { id: "sprout-down", panels: [sproutDown] },
    {
      id: "echoes",
      panels: [
        {
          // F2's last panel: why there is a fight.
          backdrop: "vale-night",
          width: 1,
          ms: 6200,
          actors: [
            ...hunt(["wombolder", "pangrove", "shadopus"]),
            wakes("duskveil", 51, 25, 23, "left", 200),
            wakes("lumoth", 63.5, 25, 23, "left", 500),
            wakes("coilemur", 72, 25, 23, "left", 350),
            wakes("wombolder", 56, 20, 27, "left", 900),
            wakes("astrabun", 78, 20, 27, "left", 1150),
            wakes("pyranda", 87, 20, 27, "left", 1000),
            wakes("tidefin", 94, 15, 31, "left", 1300),
            {
              who: "shadopus",
              pose: "idle",
              facing: "right",
              spot: { x: 12, bottom: 15, height: 30 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 38, bottom: 15, height: 31 },
              beats: [{ at: 4100, pose: "basic" }],
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              spot: { x: 25, bottom: 15, height: 31 },
            },
          ],
          bubbles: [
            {
              who: "shadopus",
              line: "story.finale.hateNoise",
              left: 3,
              right: 45,
              top: 7,
              at: 1900,
            },
            {
              who: "cindrake",
              line: "story.finale.wasWhispering",
              left: 16,
              right: 53,
              top: 32,
              at: 4100,
              voice: "shout",
            },
          ],
        },
      ],
    },
  ],
};
