/** What lies over a 2.0 Reel's picture, and when (README.md here), for edit.ts. */
import { FPS } from "./plan";
import type { Reel } from "./reel";
import { cutsOf } from "./timing";
import { linePicture } from "./words";

export type Overlay = {
  /** Its picture, by its name in OUT/words/ (draw.ts). */
  picture: string;
  /** The Reel's first frame with it, and the first without it again. */
  from: number;
  until: number;
  /** Whether it fades, or is simply there on a cut. */
  fades: { in: boolean; out: boolean };
};

/**
 * A Reel's lines. On a cut a line comes and goes with its shots; in a crossfade
 * it fades, in once its shot is fully there and out before the next begins.
 */
export function linesOver(name: string, reel: Reel): Overlay[] {
  const cuts = cutsOf(reel);
  return reel.lines.flatMap(
    ({ on: [first, last], behind, after: late = 0, stays }, i) => {
      if (behind) return [];
      const a = cuts[first],
        b = cuts[last],
        next = cuts[last + 1]?.fade ?? 0;
      const from = a.start + a.fade + Math.round(late * FPS);
      const goes = b.start + b.frames - next;
      const until = stays
        ? Math.min(goes, from + Math.round(stays * FPS))
        : goes;
      return [
        {
          picture: linePicture(name, i),
          from,
          until,
          fades: { in: !!(a.fade || late), out: !!next || until < goes },
        },
      ];
    },
  );
}
