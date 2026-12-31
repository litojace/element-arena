/** Does a line tremble? A spot on it is held against the smooth way it goes. */
import { FPS } from "./engine/scene";
import type { Seen } from "./spells";

/** Where one spot was in one frame, in the picture's pixels (1080 wide). */
export interface SpotAt {
  frame: number;
  x: number;
  y: number;
}
/** So far off its smooth way, to and fro, is seen as a tremble. */
export const TREMBLES = 0.5;
/** That often on the other side of it within so many frames. A step, a nod or a
 *  shake of the head is slower. */
const TURNS = 4,
  WITHIN = 10;
/** A jump: so far in one frame, and so many times as far as the frames before
 *  and after it. */
const JUMPS = 3,
  AS_FAR = 3;
/** A smooth way through seven frames: the cubic nearest to them, at the middle
 *  one (Savitzky and Golay). */
const SMOOTH = [-2, 3, 6, 7, 6, 3, -2].map((k) => k / 21);
const HALF = (SMOOTH.length - 1) / 2;

/** Its frames without a gap or a cut in them. */
function runsOf(track: readonly SpotAt[], cuts: ReadonlySet<number>) {
  const runs: SpotAt[][] = [];
  for (const it of [...track].sort((a, b) => a.frame - b.frame)) {
    const last = runs.at(-1);
    if (last?.at(-1)!.frame === it.frame - 1 && !cuts.has(it.frame))
      last.push(it);
    else runs.push([it]);
  }
  return runs;
}
/** How far each is off the smooth way, along one axis. */
const offSmooth = (run: readonly SpotAt[], axis: "x" | "y") =>
  run.slice(HALF, run.length - HALF).map((it, i) => ({
    frame: it.frame,
    off: it[axis] - SMOOTH.reduce((sum, k, j) => sum + k * run[i + j][axis], 0),
  }));

/** Where a spot is more than `most` off its smooth way, in one frame or many:
 *  for what stands still while only the camera moves. */
export const strayingIn = (
  name: string,
  track: readonly SpotAt[],
  cuts: ReadonlySet<number>,
  most: number,
): Seen[] =>
  runsOf(track, cuts).flatMap((run) =>
    (["x", "y"] as const).flatMap((axis) =>
      offSmooth(run, axis)
        .filter(({ off }) => Math.abs(off) > most)
        .map(({ frame, off }) => ({
          ...{ frame, name, much: Math.abs(off) },
          what: `${Math.abs(off).toFixed(2)} px off its way`,
        })),
    ),
  );

function toAndFro(run: readonly SpotAt[], name: string): Seen[] {
  return (["x", "y"] as const).flatMap((axis) => {
    const far = offSmooth(run, axis).filter(
      (it) => Math.abs(it.off) > TREMBLES,
    );
    // (One on each side in turn: the frames between two of them are nearer.)
    const turns = far.filter(
      (it, i) => i === 0 || Math.sign(it.off) !== Math.sign(far[i - 1].off),
    );
    return turns.flatMap((it, i) => {
      const last = turns[i + TURNS - 1];
      if (!last || last.frame - it.frame >= WITHIN) return [];
      const much = Math.max(
        ...turns.slice(i, i + TURNS).map(({ off }) => Math.abs(off)),
      );
      return Array.from({ length: last.frame - it.frame + 1 }, (_, j) => ({
        ...{ frame: it.frame + j, much, name: `${name} trembles` },
        what: `${much.toFixed(1)} px to and fro`,
      }));
    });
  });
}
function jumps(run: readonly SpotAt[], name: string): Seen[] {
  const steps = run.slice(1).map((it, i) => ({
    frame: it.frame,
    far: Math.hypot(it.x - run[i].x, it.y - run[i].y),
  }));
  return steps.slice(1, -1).flatMap(({ frame, far }, i) => {
    const beside = Math.max(steps[i].far, steps[i + 2].far);
    if (far < JUMPS || far < AS_FAR * beside) return [];
    return [
      {
        ...{ frame, much: far, name: `${name} jumps` },
        what: `${far.toFixed(1)} px in one frame`,
      },
    ];
  });
}
/** Everything wrong with one spot's way through the film, `cuts` in frames. */
export const tremblesIn = (
  name: string,
  track: readonly SpotAt[],
  cuts: ReadonlySet<number>,
): Seen[] =>
  runsOf(track, cuts).flatMap((run) => {
    const jumped = jumps(run, name),
      // (A jump would ring on in the smooth way of the frames beside it.)
      apart = new Set(jumped.map(({ frame }) => frame));
    return [
      ...jumped,
      ...runsOf(run, apart).flatMap((it) => toAndFro(it, name)),
    ];
  });
export const secondsOf = (frame: number) => Number((frame / FPS).toFixed(5));
