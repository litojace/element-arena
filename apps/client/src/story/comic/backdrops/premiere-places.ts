/**
 * Three places only the premiere shows (story/premiere/film.ts), modeled in
 * Blender (scripts/comic-blender): a beach of Pearlwater where four small
 * waves come in as the song goes (shallows_song, song_wash), Hearthhollow's hearth from
 * near (soup_hearth), and the road through the sheep gate, open now, to the
 * mountains (sheep_road).
 */
import type { Backdrop, ScenePiece } from "./backdrop";
import { HIGH_LEFT, LOW_LEFT } from "./ground-lights";

/** The waves break one after another, on the song's notes (drawn so:
 *  scripts/comic-blender/song_wash/stage.py). */
export const WAVES_BREAK = { first: 1000, every: 430 };
/** Where the sheet of that water (water/, "song-wash") lies: its middle is the
 *  picture's, and it counts up and down from the still sea's edge. */
export const SEA_EDGE = { x: 50, bottom: (100 * (900 - 715)) / 900 };

/** The pot lets out a puff on each note, each higher than the last. */
export const POT_SINGS = { first: 900, every: 430 };
/** The middle of its mouth, and its steam at its fullest, in the frame. */
const MOUTH = { x: 1337, y: 478 };
const STEAM = { w: 240, h: 400, of: [0.55, 0.7, 0.85, 1] };
/** How long a puff rises, and how long it takes to come and to go, ms. */
const RISES = 820,
  MELTS = 300;

const puffs = (): ScenePiece[] =>
  STEAM.of.map((size, i) => {
    const at = POT_SINGS.first + i * POT_SINGS.every;
    const w = STEAM.w * size,
      h = STEAM.h * size;
    return {
      picture: "soup-steam",
      box: { x: MOUTH.x - w / 2, y: MOUTH.y - h, w, h },
      at,
      over: MELTS,
      until: at + RISES - MELTS / 2,
      grow: {
        from: { x: 0.34, y: 0.16 },
        about: { x: (100 * MOUTH.x) / 3600, y: (100 * MOUTH.y) / 900 },
        at,
        ms: RISES,
      },
    };
  });

export const PREMIERE_PLACES_BACKDROPS = {
  "song-beach": {
    layers: {
      far: [{ picture: "song-beach-far" }],
      mid: [{ picture: "song-beach" }],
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
          box: { x: 1100, y: 560, w: 480, h: 240 },
          motion: "burn",
        },
        ...puffs(),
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
