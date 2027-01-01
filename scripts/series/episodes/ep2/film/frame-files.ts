/** Where a shot's filmed frames are in a work folder, and which it has. */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { labelOf } from "../plan/shots";
import type { TimedShot } from "../plan/timed";

/** On the film's own clock, so that voices stay with their mouths. */
export function framesOf({ at, lasts }: TimedShot, fps: number) {
  const first = Math.ceil(at * fps - 1e-6),
    end = Math.ceil((at + lasts) * fps - 1e-6);
  return Array.from({ length: end - first }, (_, i) => first + i);
}
export const folderOf = (work: string, { number }: TimedShot) =>
  join(work, `shot-${labelOf(number).padStart(2, "0")}`);
export const frameFile = (work: string, shot: TimedShot, frame: number) =>
  join(folderOf(work, shot), `${String(frame).padStart(5, "0")}.jpg`);
export const isThere = (work: string, shot: TimedShot, fps: number) =>
  framesOf(shot, fps).every((it) => existsSync(frameFile(work, shot, it)));
/** How many frames some shots are. */
export const countOf = (shots: readonly TimedShot[], fps: number) =>
  shots.reduce((sum, it) => sum + framesOf(it, fps).length, 0);
/** What ffmpeg's concat reads: every frame, and how long it stays. */
export const frameList = (
  shots: readonly { shot: TimedShot; work: string; fps: number }[],
) =>
  shots
    .flatMap(({ shot, work, fps }) =>
      framesOf(shot, fps).map(
        (it) => `file '${frameFile(work, shot, it)}'\nduration ${1 / fps}`,
      ),
    )
    .join("\n");
