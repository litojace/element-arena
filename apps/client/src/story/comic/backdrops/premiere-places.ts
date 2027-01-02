/**
 * Three places only the premiere shows (story/premiere/film.ts), modeled in
 * Blender (scripts/comic-blender): a beach of Pearlwater where four small
 * waves come in as the song goes (shallows_song, song_wash), Hearthhollow's hearth from
 * near (soup_hearth; its fire and its steam are drawn by moments), and the road through the sheep gate, open now, to the
 * mountains (sheep_road).
 */
import { TIMES } from "../../premiere/timing";
import type { Backdrop } from "./backdrop";

/** The waves break one after another, on the song's notes (drawn so:
 *  scripts/comic-blender/song_wash/stage.py). */
export const WAVES_BREAK = TIMES.sea.waves;
/** Where the sheet of that water (water/, "song-wash") lies: its middle is the
 *  picture's, and it counts up and down from the still sea's edge. */
export const SEA_EDGE = { x: 50, bottom: (100 * (900 - 715)) / 900 };

/** The pot sings a note and lets out a breath of steam with it, each rising
 *  higher than the last (drawn so: scripts/comic-blender/soup_hearth/steam.py). */
export const POT_SINGS = TIMES.soup.toots;
/** Where the sheets of its steam and its fire (water/, "hearth-steam" and
 *  "hearth-fire") count from: the picture's middle, and its foot. */
export const HEARTH = { x: 50, bottom: 0 };

export const PREMIERE_PLACES_BACKDROPS = {
  "song-beach": {
    layers: {
      far: [{ picture: "song-beach-far" }],
      mid: [{ picture: "song-beach" }],
    },
    ground: "painted",
    floor: { eye: 44, wall: 20 },
  },
  "soup-hearth": {
    layers: {
      mid: [
        { picture: "soup-hearth" },
        {
          picture: "soup-hearth-glow",
          box: { x: 1030, y: 520, w: 600, h: 260 },
          motion: "flicker",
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
    floor: { eye: 44, wall: 19 },
  },
} satisfies Record<string, Backdrop>;
