/** Puts an opening (openings.ts) in front of a finished Reel. */
import { OPENING_FRAMES, openingFilm, type Opening } from "./openings";
import { FPS } from "./plan";
import type { Reel } from "./reel";

/**
 * The Reel with its opening first, over the moments of its first film just
 * before its first shot, which then goes on in the very next frame. Its song
 * starts that much earlier: everything in the Reel stays on its beat.
 */
export function opened(
  name: string,
  reel: Reel,
  says: Omit<Opening, "film" | "from">,
): Reel {
  const [first, ...others] = reel.shots;
  const from = Math.round(first.from * FPS) - OPENING_FRAMES;
  if (from < 0)
    throw new Error(`opened: ${first.film} has no opening before its shot`);
  const seconds = OPENING_FRAMES / FPS;
  const song = { ...reel.song, from: reel.song.from - seconds };
  if (song.from < 0)
    throw new Error(`opened: ${name}'s song would start before its first note`);
  return {
    ...reel,
    opening: { ...says, film: first.film, from },
    song,
    hits: reel.hits.map((hit) =>
      hit.shot < 0 ? hit : { ...hit, shot: hit.shot + 1 },
    ),
    shots: [
      { film: openingFilm(name), from: 0, seconds, sound: says.sound },
      { ...first, cut: true },
      ...others,
    ],
    lines: reel.lines.map((line) => ({
      ...line,
      on: [line.on[0] + 1, line.on[1] + 1],
    })),
    moves: reel.moves?.map((move) => ({ ...move, shot: move.shot + 1 })),
  };
}
