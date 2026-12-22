/**
 * The finale's opening, before its first stage (docs/story/finale.md on
 * claude/story-design, "Opening"): panels 1 and 2. The season's first shot
 * again, at night, with everybody behind you; Terradon in the road, again.
 * Chapter 7's last panel ("Previously") goes before them with that chapter.
 */
import type { CharacterId } from "@arena/shared";
import type { Comic, ComicActor } from "../comic-types";
import { CHAPTER_1_OPENING } from "./chapter-1-opening";

/**
 * The hunt in the dark behind you: where each stands (across, up and how
 * tall, in percent of the road's picture), back row first, the farther the
 * paler. Terradon lies in the road; Cindrake and Voltkit stand in front of
 * them, in the light.
 */
type Row = Partial<Record<CharacterId, readonly [number, number, number]>>;
const CROWD: readonly { haze: number; row: Row }[] = [
  {
    haze: 1,
    row: {
      mystowl: [15, 30, 22],
      glacelle: [19.4, 31, 23],
      coilemur: [23.6, 30, 22],
      sunbara: [27.6, 31, 22],
      duskveil: [31.8, 30, 23],
      auralynx: [35.8, 31, 21],
    },
  },
  {
    haze: 0.5,
    row: {
      tidefin: [17.2, 24, 24],
      mossloth: [21.6, 24, 25],
      lumoth: [25.6, 24, 23],
      halcyra: [29.8, 24, 24],
      astrabun: [34, 24, 23],
    },
  },
  {
    haze: 0.1,
    row: {
      shadopus: [15.2, 17, 25],
      pyranda: [23.4, 17, 25],
      pangrove: [28.8, 17, 25],
      wombolder: [37.4, 18, 26],
    },
  },
];

const crowd = CROWD.flatMap(({ haze, row }) =>
  Object.entries(row).map(([who, [x, bottom, height]]): ComicActor => ({
    who: who as CharacterId,
    pose: "idle",
    facing: "right",
    layer: "mid",
    silhouette: true,
    haze,
    noShadow: true,
    spot: { x, bottom, height },
  })),
);

/** Chapter 1's first panel: the finale's stands on its camera and its spot. */
const FIRST = CHAPTER_1_OPENING.pages[0].panels[0];

export const FINALE_OPENING: Comic = {
  id: "c8.opening",
  place: { before: "finale-t1" },
  element: "nature",
  kicker: "story.finale.kicker",
  title: "story.finale.title",
  pages: [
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
            ...crowd,
            {
              // Where the first shot had its boulder: it always was one.
              who: "terradon",
              pose: "sit",
              facing: "up",
              spot: { x: FIRST.props![0].spot.x, bottom: 17, height: 34 },
            },
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              spot: { x: 16.5, bottom: 9, height: 28 },
              // Round to the crowd, to tell them.
              turns: [{ at: 2500, facing: "left" }],
              beats: [{ at: 2800, pose: "basic" }],
            },
            {
              who: "voltkit",
              pose: "idle",
              facing: "right",
              spot: { x: 25, bottom: 10, height: 27 },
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
              spot: FIRST.actors[0].spot,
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
              top: 14,
              at: 2800,
              loud: true,
            },
            {
              who: "voltkit",
              line: "story.finale.quietest",
              left: 15,
              right: 38,
              top: 36,
              at: 4000,
            },
          ],
          caption: "story.finale.sameRoad",
          captionAt: 1400,
        },
      ],
    },
    {
      id: "boulder",
      panels: [
        {
          // Panel 2 · close, then medium · high angle · 9 s.
          backdrop: "vale-night-close",
          width: 1,
          ms: 9000,
          cues: [
            { at: 200, cue: "snore", cutAfter: 1700 },
            { at: 7800, cue: "mm" },
          ],
          // Holds on Terradon, then over to the sprout and down after it.
          camera: {
            from: { x: 6, y: 0, zoom: 1.14 },
            to: { x: -7, y: 4, zoom: 1.18 },
            at: 3500,
            ms: 2000,
          },
          shake: { at: 7800, strength: "light" },
          actors: [
            {
              who: "terradon",
              pose: "sit",
              spot: { x: 38, bottom: 5, height: 46 },
              moods: [
                { at: 0, mood: "happy" },
                { at: 1900, mood: "normal" },
              ],
            },
            {
              who: "wombolder",
              pose: "idle",
              facing: "left",
              noShadow: true,
              spot: { x: 60, bottom: -4, height: 55 },
            },
            {
              who: "pangrove",
              pose: "idle",
              facing: "left",
              noShadow: true,
              // Straight down, and it can't look away from it.
              crest: { lean: 0.1, tugs: [4300, 7800], bent: true },
              spot: { x: 84, bottom: -10, height: 58 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              noShadow: true,
              spot: { x: 12, bottom: -12, height: 60 },
              lean: 6,
            },
          ],
          sounds: [
            {
              text: "mm~",
              x: 44,
              bottom: 3,
              tilt: -4,
              size: "soft",
              at: 7800,
              drift: true,
            },
          ],
          bubbles: [
            {
              who: "wombolder",
              line: "story.finale.roadAgain",
              left: 46,
              right: 14,
              top: 5,
              at: 500,
            },
            {
              who: "terradon",
              line: "story.finale.likeThisSpot",
              left: 16,
              right: 42,
              top: 24,
              at: 2000,
            },
            {
              who: "pangrove",
              line: "story.finale.pointsDown",
              left: 60,
              right: 2,
              top: 5,
              at: 4600,
            },
            {
              who: "pangrove",
              line: "story.finale.maybeMind",
              left: 60,
              right: 2,
              top: 22,
              at: 6400,
            },
          ],
        },
      ],
    },
  ],
};
