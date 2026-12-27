/** What lies over a 2.0 Reel's picture, and when (README.md here), for edit.ts. */
import { FPS } from "./plan";
import type { Reel } from "./reel";
import { cutsOf } from "./timing";
import { linePicture, movePicture } from "./words";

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
 * it fades, in once its shot is fully there and out before the next begins. The
 * shot after an opening goes on from it without a cut to be seen: its line
 * fades in too.
 */
function linesOver(name: string, reel: Reel): Overlay[] {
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
          fades: {
            in: !!(a.fade || late || (reel.opening && first === 1)),
            out: !!next || until < goes,
          },
        },
      ];
    },
  );
}

/** The names of its moves, each from the moment it is cast. */
function movesOver(reel: Reel): Overlay[] {
  const cuts = cutsOf(reel);
  return (reel.moves ?? []).map(({ move, shot, after, stays }) => {
    const { start, frames } = cuts[shot];
    const from = start + Math.round(after * FPS);
    return {
      picture: movePicture(move),
      from,
      until: Math.min(start + frames, from + Math.round(stays * FPS)),
      fades: { in: true, out: true },
    };
  });
}

/**
 * All of a Reel's words. Its lines and its moves' names share one place, so a
 * line makes way when a move is cast.
 */
export function wordsOver(name: string, reel: Reel): Overlay[] {
  const moves = movesOver(reel);
  const lines = linesOver(name, reel).map((line) => {
    const next = moves.find(
      ({ from }) => from >= line.from && from < line.until,
    );
    return next
      ? { ...line, until: next.from, fades: { ...line.fades, out: true } }
      : line;
  });
  return [...lines, ...moves];
}
