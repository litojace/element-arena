/** Is somebody's face behind something for too long? One who passes behind
 *  another is out of sight for a moment; one who stays there has gone missing. */
import { FPS } from "../engine/scene";

/** A face in one frame: so many of its marks (engine/subjects.ts) are inside
 *  the frame, and so many of those are seen. */
export interface FaceSeen {
  /** Frames from the film's start. */
  frame: number;
  /** Where the shot starts: a cut ends whatever was covered. */
  shot: number;
  who: string;
  of: number;
  inPicture: number;
  shows: number;
}
export interface Covered {
  who: string;
  /** Its first and its last frame. */
  from: number;
  to: number;
}
/** Less of a face than this in the frame, and it is the frame that ends it. */
const THERE = 0.6,
  /** A third of its marks may still show: a brow over a box is no face. */
  SEEN = 1 / 3;

/** Faces covered for longer than `most` frames. `seen` may leave out up to
 *  `step - 1` frames between two. */
export function coveredFaces(
  seen: readonly FaceSeen[],
  { most, step }: { most: number; step: number },
): Covered[] {
  const found: (Covered & { shot: number })[] = [],
    covered = seen
      .filter(
        ({ of, inPicture, shows }) =>
          inPicture >= THERE * of && shows <= SEEN * of,
      )
      .sort((a, b) => a.frame - b.frame);
  for (const { frame, shot, who } of covered) {
    const last = found.findLast((it) => it.who === who);
    if (last && last.shot === shot && frame - last.to <= step) last.to = frame;
    else found.push({ who, shot, from: frame, to: frame });
  }
  return found
    .filter(({ from, to }) => to - from >= most)
    .map(({ who, from, to }) => ({ who, from, to }));
}
/** Longer than so many frames is too long. */
const MOST = 0.4 * FPS;
/** Prints them, in the film's seconds. */
export function reportCovered(seen: readonly FaceSeen[], step: number) {
  const covered = coveredFaces(seen, { most: MOST, step });
  for (const { who, from, to } of covered)
    console.log(
      `COVERED ${(from / FPS).toFixed(2)} to ${(to / FPS).toFixed(2)} s: ${who}`,
    );
  console.log(`${seen.length} faces looked at, ${covered.length} covered`);
}
