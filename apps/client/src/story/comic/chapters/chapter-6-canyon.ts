/**
 * Chapter 6 after its first duel (T1): panels 5 and 5a of
 * docs/story/chapter-6.md on claude/story-design. Pyranda was brave, and
 * asks you if it was; then Lumiwick drops embers, and two Echoes are in it.
 */
import type { Comic, ComicActor, PictureProp } from "../comic-types";

const EMBER = "festival-ember";
/** An ember on its way down out of the sky, gone out where it lands. */
const falling = (
  x: number,
  bottom: number,
  height: number,
  at: number,
): PictureProp => ({
  picture: EMBER,
  spot: { x, bottom, height },
  slide: { from: { x: 5, y: -70 }, at, ms: 1500 },
  at,
  until: at + 1900,
  over: 700,
});
/**
 * Two that glow on in the open sand, on both pages that speak of the embers:
 * the others are gone by the time a page is read, and with Reduce motion
 * they never show.
 */
const LANDED = [
  { x: 67, bottom: 13, height: 10 },
  { x: 82.5, bottom: 10, height: 11 },
] as const;
const landing = (spot: (typeof LANDED)[number], at: number): PictureProp => ({
  picture: "festival-ember-landed",
  spot,
  slide: { from: { x: 5, y: -90 }, at, ms: 1100, falls: true },
  at,
  over: 300,
});
const PYRANDA_LISTENING: ComicActor = {
  who: "pyranda",
  pose: "idle",
  facing: "right",
  mood: "hurt",
  // Clear of the skull in the sand, which peeped out from behind its tail.
  spot: { x: 16.8, bottom: 13, height: 37 },
};
const YOU_LISTENING: ComicActor = {
  who: "you",
  pose: "idle",
  facing: "right",
  tag: true,
  spot: { x: 31, bottom: 13, height: 37 },
};

export const CHAPTER_6_CANYON: Comic = {
  id: "ch6.canyon",
  place: { after: "c6-t1" },
  element: "fire",
  kicker: "story.ch6.kicker",
  title: "story.ch6.canyon.title",
  pages: [
    {
      // Panel 5 · medium · eye level · 3.5 s, pushing in on Pyranda.
      id: "brave",
      panels: [
        {
          backdrop: "sandstorm",
          width: 1,
          ms: 3500,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: -4, y: -4.5, zoom: 1.16 },
            ms: 3500,
          },
          props: [
            {
              picture: "sandstorm-rock",
              spot: { x: 91, bottom: 6, height: 26 },
            },
          ],
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              mood: "dizzy",
              moods: [{ at: 1000, mood: "happy" }],
              spot: { x: 61, bottom: 14, height: 43 },
            },
            {
              who: "you",
              pose: "idle",
              facing: "right",
              tag: true,
              beats: [{ at: 400, pose: "skill1" }],
              spot: { x: 33, bottom: 14, height: 43 },
            },
          ],
          cues: [
            { at: 100, cue: "rockWind" },
            { at: 1050, cue: "pyrandaSqueak", semitones: 3 },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "quips.pyranda.brave",
              left: 48,
              right: 6,
              top: 7,
              at: 1200,
            },
          ],
        },
      ],
      replies: [
        { id: "veryBrave", line: "story.ch6.canyon.veryBrave" },
        { id: "elevenTimes", line: "story.ch6.canyon.elevenTimes" },
      ],
    },
    {
      // Told it was brave: all tail, and once more, please.
      id: "very-brave",
      after: "veryBrave",
      panels: [
        {
          backdrop: "sandstorm",
          width: 1,
          // Its cheer hops for two seconds: down, and still, before the page is.
          ms: 2500,
          camera: {
            from: { x: -14, y: -5, zoom: 1.34 },
            to: { x: -14, y: -7, zoom: 1.4 },
            ms: 2500,
          },
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "left",
              mood: "happy",
              holds: [{ at: 300, pose: "victory" }],
              // Down from its jump: measured in the air, it stood under the line.
              at: 2.2,
              spot: { x: 61, bottom: 13, height: 42 },
            },
          ],
          cues: [{ at: 300, cue: "pyrandaSqueak", semitones: 5 }],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.canyon.sayItAgain",
              left: 4,
              right: 50,
              top: 7,
              at: 1100,
            },
          ],
        },
      ],
    },
    {
      // Panel 5a, after "You said sorry eleven times": it kept count too.
      id: "twelve",
      after: "elevenTimes",
      panels: [
        {
          backdrop: "sandstorm",
          width: 1,
          ms: 2200,
          camera: {
            from: { x: -14, y: -13, zoom: 1.56 },
            to: { x: -14, y: -15, zoom: 1.62 },
            ms: 2200,
          },
          actors: [
            {
              who: "pyranda",
              pose: "sit",
              facing: "left",
              mood: "hurt",
              spot: { x: 61, bottom: 13, height: 41 },
            },
          ],
          bubbles: [
            {
              who: "pyranda",
              line: "story.ch6.canyon.twelve",
              voice: "small",
              left: 4,
              right: 50,
              top: 7,
              at: 500,
            },
          ],
        },
      ],
    },
    {
      // Cindrake, out of the ember rain: what falls there, and from whom.
      id: "ember-rain",
      panels: [
        {
          backdrop: "sandstorm",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.02 },
            to: { x: 0, y: 0, zoom: 1.06 },
            ms: 4600,
          },
          props: [
            falling(72, 24, 8, 0),
            falling(93, 18, 11, 700),
            falling(80, 26, 7, 1500),
            falling(68, 22, 9, 2300),
            falling(95, 24, 8, 3000),
            landing(LANDED[0], 300),
            landing(LANDED[1], 1900),
          ],
          actors: [
            {
              who: "lumiwick",
              pose: "idle",
              mood: "happy",
              edged: true,
              on: "the air",
              noShadow: "in the air",
              beats: [{ at: 2700, pose: "basic" }],
              spot: { x: 86, bottom: 53, height: 12 },
            },
            PYRANDA_LISTENING,
            YOU_LISTENING,
            {
              who: "cindrake",
              pose: "idle",
              facing: "left",
              mood: "focus",
              begins: { x: 45 },
              legs: [{ at: 0, ms: 900, to: { x: 0 }, gait: "run" }],
              spot: { x: 55, bottom: 13, height: 39 },
            },
          ],
          cues: [
            { at: 1500, cue: "sizzle", volume: 0.7 },
            { at: 2600, cue: "cackleFar" },
            { at: 3700, cue: "sizzle", volume: 0.5 },
          ],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.canyon.droppingEmbers",
              left: 18,
              right: 44,
              top: 4,
              at: 900,
            },
            {
              who: "lumiwick",
              line: "story.ch6.canyon.butterfingers",
              left: 60,
              right: 3,
              top: 2,
              at: 2700,
            },
          ],
        },
      ],
    },
    {
      // …and who is at play in it: two Echoes, see-through, behind.
      id: "two-echoes",
      panels: [
        {
          backdrop: "sandstorm",
          width: 1,
          ms: 4600,
          camera: {
            from: { x: 0, y: 0, zoom: 1.03 },
            to: { x: -2, y: 0, zoom: 1.08 },
            ms: 4600,
          },
          props: [
            falling(78, 26, 8, 200),
            falling(90, 24, 8, 1600),
            ...LANDED.map((spot) => ({
              picture: "festival-ember-landed",
              spot,
            })),
          ],
          actors: [
            {
              who: "pyranda",
              pose: "idle",
              facing: "right",
              echo: true,
              mood: "happy",
              beats: [
                { at: 900, pose: "basic" },
                { at: 2900, pose: "basic" },
              ],
              spot: { x: 74, bottom: 20, height: 27 },
            },
            {
              who: "lumoth",
              pose: "idle",
              facing: "left",
              echo: true,
              mood: "happy",
              beats: [{ at: 1900, pose: "basic" }],
              spot: { x: 90, bottom: 20, height: 26 },
            },
            PYRANDA_LISTENING,
            YOU_LISTENING,
            {
              who: "cindrake",
              pose: "idle",
              facing: "right",
              turns: [{ at: 2500, facing: "left" }],
              mood: "focus",
              spot: { x: 55, bottom: 13, height: 39 },
            },
          ],
          cues: [{ at: 1700, cue: "sizzle", volume: 0.5 }],
          bubbles: [
            {
              who: "cindrake",
              line: "story.ch6.canyon.twoEchoes",
              left: 22,
              right: 22,
              top: 3,
              at: 400,
            },
            {
              who: "cindrake",
              line: "story.ch6.canyon.clearThemOut",
              left: 22,
              right: 22,
              top: 24,
              at: 2500,
            },
          ],
        },
      ],
    },
  ],
};
