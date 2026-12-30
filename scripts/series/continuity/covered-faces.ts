/** Is somebody's face behind something for too long? One who passes behind
 *  another is out of sight for a moment; one who stays there has gone missing. */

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
  /** One mark may still show: an eyebrow is no face. */
  SEEN = 0.07;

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
