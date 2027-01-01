/**
 * Three places only the premiere shows (story/premiere/film.ts), modeled in
 * Blender (scripts/comic-blender): a beach of Pearlwater where four small
 * waves come in as the song goes (shallows_song), Hearthhollow's hearth from
 * near (soup_hearth), and the road through the sheep gate, open now, to the
 * mountains (sheep_road).
 */
import type { Backdrop, SceneBox, ScenePiece } from "./backdrop";
import { HIGH_LEFT, LOW_LEFT } from "./ground-lights";

/** The waves break one after another, on the song's notes. */
export const WAVES_BREAK = { first: 1000, every: 430 };
/** Each is this much of the frame wide where it breaks, further right and
 *  higher than the last: its middle, the row its foot shows on, its width. */
const WAVES = [
  { x: 1715, foot: 650, w: 270 },
  { x: 1935, foot: 656, w: 360 },
  { x: 2195, foot: 663, w: 460 },
  { x: 2500, foot: 672, w: 580 },
];
/** Its picture's own shape, and how far down that its foot lies. */
const WAVE = { tall: 220 / 600, foot: 0.86 };
/** How long it takes to rise, to hang curled over, and to lie spent, ms. */
const RISES = 620,
  CURLS = 430,
  LIES = 1300;
const MELT = 190;

function wave({ x, foot, w }: (typeof WAVES)[number], at: number) {
  const h = w * WAVE.tall;
  const box: SceneBox = { x: x - w / 2, y: foot - h * WAVE.foot, w, h };
  const about = { x: (100 * x) / 3600, y: (100 * foot) / 900 };
  const falls = at + CURLS;
  return [
    {
      picture: "song-wave-spent",
      box,
      at: falls,
      over: MELT,
      until: falls + LIES,
    },
    {
      picture: "song-wave-swell",
      box,
      at: at - RISES,
      over: MELT,
      until: at + MELT,
      grow: { from: { x: 0.72, y: 0.08 }, about, at: at - RISES, ms: RISES },
      slide: { from: { x: 2.4, y: -0.8 }, at: at - RISES, ms: RISES },
    },
    {
      picture: "song-wave-curl",
      box,
      at: at - MELT / 2,
      over: MELT,
      until: falls,
    },
  ] satisfies ScenePiece[];
}

export const PREMIERE_PLACES_BACKDROPS = {
  "song-beach": {
    layers: {
      far: [{ picture: "song-beach-far" }],
      mid: [
        { picture: "song-beach" },
        ...WAVES.flatMap((w, i) =>
          wave(w, WAVES_BREAK.first + i * WAVES_BREAK.every),
        ),
      ],
    },
    ground: "painted",
    shadows: HIGH_LEFT,
    floor: { eye: 44, wall: 20 },
  },
  "soup-hearth": {
    layers: {
      mid: [
        { picture: "soup-hearth" },
        {
          picture: "soup-hearth-fire",
          box: { x: 1270, y: 560, w: 480, h: 240 },
          motion: "burn",
        },
      ],
    },
    ground: "painted",
    floor: { eye: 44, wall: 13 },
  },
  "sheep-road": {
    layers: {
      far: [{ picture: "sheep-gate-far" }],
      mid: [{ picture: "sheep-road-mid" }],
    },
    ground: "painted",
    shadows: LOW_LEFT,
    floor: { eye: 44, wall: 19 },
  },
} satisfies Record<string, Backdrop>;
