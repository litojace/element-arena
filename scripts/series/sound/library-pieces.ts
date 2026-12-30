/**
 * Pieces of a scene's music that are cut from the season's library, by the name
 * the scenes call them. Everything else about them (when they come in, where
 * they stop) is in the scenes, like that of our own pieces (music.ts).
 */
import type { MusicCue, SceneScript } from "../engine/scene";
import { takeOf } from "../engine/speech";
import { dipsUnder, stepBack, type Talk } from "./give-way";
import { playLibrary, type LibraryCue } from "./library";
import type { Stereo } from "./mix";
import { keepUnderPhrases, LIBRARY_GIVES_WAY } from "./under-phrases";

interface Cut extends Omit<LibraryCue, "from" | "to"> {
  /** How far it steps back while somebody talks, in dB, where that is more
   *  than the library's usual. */
  givesWay?: number;
}
export const LIBRARY_PIECES: Readonly<Record<string, Cut>> = {
  // "A customer!" It comes in on the half beat, as a pickup, light; the
  // clarinet's tune enters by itself after 6.25 s, with "The last door."
  "everyday-visitor": {
    ...{ theme: "everyday", starts: 9.75 },
    levels: [
      [0, -2.5],
      [6.24, -8],
    ],
    // (Its clarinet plays as high as Pyranda talks: check-voices.mts.)
    givesWay: 13.5,
  },
  // Off they go: its liveliest part.
  "everyday-off": { theme: "everyday", starts: 48, levels: [[0, -6.5]] },
};
export const isFromLibrary = ({ piece }: MusicCue) => piece in LIBRARY_PIECES;
export const libraryCueOf = ({ piece, from, to }: MusicCue): LibraryCue => ({
  ...LIBRARY_PIECES[piece],
  ...{ from, to },
});

/** Lays a scene's library pieces into its finished music, lower under every
 *  phrase of its finished voices. */
export function layLibrary(
  into: Stereo,
  script: SceneScript,
  talks: readonly Talk[],
  voice: Stereo,
) {
  const played = script.music.filter(isFromLibrary);
  if (!played.length) return;
  const music = playLibrary(played.map(libraryCueOf), script.seconds);
  for (const cue of played) {
    const { givesWay = LIBRARY_GIVES_WAY } = LIBRARY_PIECES[cue.piece],
      under = talks.filter((it) => it.to > cue.from && it.from < cue.to);
    for (const ear of music) stepBack(ear, dipsUnder(under, givesWay));
  }
  const phrases = script.lines.flatMap((line) =>
    takeOf(line).phrases.map(([a, b]) => ({
      ...{ id: line.id, from: line.at + a, to: line.at + b },
    })),
  );
  const near = keepUnderPhrases(music, voice, phrases).find(
    ({ tooNear }) => tooNear,
  );
  if (near)
    throw new Error(
      `${script.name}: music only ${near.db.toFixed(1)} dB beside "${near.id}" at ${near.from.toFixed(1)} s`,
    );
  into.forEach((ear, side) => {
    for (let i = 0; i < ear.length; i++) ear[i] += music[side][i] ?? 0;
  });
}
