/**
 * What is laid over each scene, and when (seconds of the Reel): the opening's
 * line, the bare lines, the end card, the song; and the cover and the story,
 * which are frames of the film with a line.
 */
export type Line = { text: string[]; at: number; until: number; top: number };
export type Picture = {
  /** The frame it is, in seconds. */
  at: number;
  lines: { text: string; top: number; size: number }[];
};
export type Reel = {
  seconds: number;
  opening: {
    text: string[];
    /** Which height of the film its window looks at (px). */
    focus: number;
  };
  lines: Line[];
  /** When the end card comes in, over the scene as it plays on. */
  card: number;
  /** One of the game's songs (music.spec.ts), from this second of it. */
  song: { name: "pvp" | "pvp-alt" | "lobby"; from: number };
  cover: Picture;
  story: Picture;
};

const LIGHTS = ["slowpoke just wants his", "name up there. once."];
const PHOTO = ["group photo.", "party of 1."];
const picture = (at: number, text: string[], top: number): Picture => ({
  at,
  lines: text.map((t, i) => ({ text: t, top: top + i * 108, size: 88 })),
});

export const REELS: Record<string, Reel> = {
  lights: {
    seconds: 27,
    opening: { text: LIGHTS, focus: 660 },
    lines: [],
    card: 24,
    // Its 21st bar, a new part of the song, as the wall turns (15.95 s).
    song: { name: "pvp-alt", from: 16.92 },
    cover: picture(9, LIGHTS, 1340),
    story: picture(9, LIGHTS, 1340),
  },
  photo: {
    seconds: 27,
    opening: { text: PHOTO, focus: 850 },
    lines: [{ text: ["party of 4."], at: 17.9, until: 21, top: 1470 }],
    card: 23.4,
    // The full band comes in (36.57 s of it) as the ghost runs back (14.5 s).
    song: { name: "lobby", from: 22.07 },
    cover: picture(2.6, [PHOTO.join(" ")], 1460),
    story: picture(2.6, [PHOTO.join(" ")], 1460),
  },
};
