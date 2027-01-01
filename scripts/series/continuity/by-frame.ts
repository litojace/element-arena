/**
 * Inside a shot: who or what is elsewhere, in other paws, in another state or
 * gone from one frame to the next. What flies or falls goes as far in frame
 * after frame; a leap is one step far longer than those beside it.
 */
import { FPS } from "../engine/scene";
import { acrossPicture, type View } from "./holes";
import type { Standing } from "./jumps";
import { sizeOf } from "./sizes";

export interface StagedFrame {
  staged: readonly Standing[];
  view: View;
}
export interface ByFrame {
  shot: string;
  frames: readonly StagedFrame[];
}
export interface Leap {
  shot: string;
  /** The first frame that has it so. */
  frame: number;
  who: string;
  what: string;
}
/** A step this far is seen, in champion's heights and in degrees, and so many
 *  times as far as those beside it. */
const FAR = 0.06,
  BENT = 25,
  AS_FAR = 2;

const isSeen = ({ who, at }: Standing, { view }: StagedFrame) =>
  !at || !!acrossPicture(at, sizeOf(who), view);
/** What each of two frames tells of it, as steps from one to the other. */
function stepsOf(was?: Standing, now?: Standing): Record<string, number> {
  const steps: Record<string, number> = {};
  if (was?.at && now?.at)
    steps.moves = Math.hypot(
      was.at.x - now.at.x,
      was.at.y - now.at.y,
      was.at.up - now.at.up,
    );
  // (Another side of it is another drawing, with its arms elsewhere.)
  if (was && was.faces === now?.faces)
    for (const [arm, { upper, fore }] of Object.entries(now?.arms ?? {})) {
      const before = was.arms?.[arm];
      if (before)
        steps[arm] = Math.max(
          Math.abs(upper - before.upper),
          Math.abs(fore - before.fore),
        );
    }
  return steps;
}
const least = (step: string) => (step === "moves" ? FAR : BENT);
const stepTold = (step: string, far: number) =>
  step === "moves"
    ? `${far.toFixed(2)} away`
    : `${step} ${far.toFixed(0)}° elsewhere`;

/** What it is, and in whose paws, that it wasn't a frame ago. */
function changesOf(was: Standing, now: Standing): string[] {
  const by = (it: Standing) => (it.heldBy ? `held by ${it.heldBy}` : "free");
  return [
    ...(was.heldBy === now.heldBy ? [] : [`${by(was)}, then ${by(now)}`]),
    ...Object.entries(now.is ?? {})
      .filter(([name, is]) => (was.is?.[name] ?? is) !== is)
      .map(([name, is]) => `${name}: ${was.is![name]}, then ${is}`),
  ];
}
export function leapsIn({ shot, frames }: ByFrame): Leap[] {
  const names = new Set(frames.flatMap((it) => it.staged.map((s) => s.who)));
  return [...names].flatMap((who) => {
    const track = frames.map(({ staged }) =>
      staged.find((it) => it.who === who),
    );
    return track.slice(1).flatMap((now, i): Leap[] => {
      const was = track[i],
        frame = i + 1,
        leap = (what: string) => ({ shot, frame, who, what });
      if (was && !now)
        return isSeen(was, frames[i]) ? [leap("gone at once")] : [];
      if (!was || !now)
        return now && isSeen(now, frames[frame]) ? [leap("there at once")] : [];
      if (!isSeen(now, frames[frame]) && !isSeen(was, frames[i])) return [];
      const before = stepsOf(track[i - 1], was),
        after = stepsOf(now, track[frame + 1]),
        far = Object.entries(stepsOf(was, now)).filter(
          ([step, it]) =>
            it > least(step) &&
            it > AS_FAR * Math.max(before[step] ?? 0, after[step] ?? 0),
        );
      return [
        ...far.map(([step, it]) => stepTold(step, it)),
        ...changesOf(was, now),
      ].map(leap);
    });
  });
}
const leapTold = ({ shot, frame, who, what }: Leap) =>
  `LEAP   ${shot} frame ${frame} (${(frame / FPS).toFixed(2)} s), ${who}: ${what}`;
/** Prints what `leapsOf` finds in a film's shots; true if there is none. */
export function reportLeaps(
  shots: readonly ByFrame[],
  leapsOf: (shot: ByFrame) => Leap[] = leapsIn,
) {
  if (!shots.some(({ frames }) => frames.some((it) => it.staged.length)))
    throw new Error("Nobody was staged in any shot: the check read nothing");
  const leaps = shots.flatMap(leapsOf);
  for (const it of leaps) console.log(leapTold(it));
  console.log(
    `${shots.length} shots, ${shots.reduce((n, it) => n + it.frames.length, 0)} frames: ${leaps.length} leaps`,
  );
  return !leaps.length;
}
/** How long it stays the same, one stretch after the other. */
export function runsOf<Value>(values: readonly Value[]) {
  const runs: { from: number; lasts: number; value: Value }[] = [];
  values.forEach((value, from) => {
    const last = runs.at(-1);
    if (last && last.value === value) last.lasts += 1;
    else runs.push({ from, lasts: 1, value });
  });
  return runs;
}
/** The moments of all frames of a shot. */
export const framesOf = (lasts: number) =>
  Array.from({ length: Math.round(lasts * FPS) }, (_, i) =>
    Number((i / FPS).toFixed(5)),
  );
