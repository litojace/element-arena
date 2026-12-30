/** A tail out of a file soft_tail.py wrote, as the film takes it: at any moment
 *  of its act, with the air its flame feels. */
import type { TailPose } from "../engine/tail-chain";

/** Lengths are in the body's own art units from the tail's root: x the way the
 *  tail goes, y up. */
export interface SoftTailFrame {
  bends: number[];
  /** Its middle line, a point a link; as thick as `half` there, both ways. */
  points: [x: number, y: number][];
  /** How far under its root the floor is. */
  under: number;
  /** From where to where it lies on that floor: its dark line goes there, and
   *  there the wet floor's mirror starts at the tail itself. */
  touches: [from: number, to: number][];
  /** How fast its tip goes over the ground, a second. */
  goes: [x: number, y: number];
  /** Its flame's height against the game's, where the act says one. */
  fire?: number;
}
export interface SoftTailFile {
  who: string;
  view: string;
  fps: number;
  /** How long the tail is, and half as thick as it is at each point. */
  long: number;
  half: number[];
  frames: SoftTailFrame[];
}
const mixed = (a: readonly number[], b: readonly number[], k: number) =>
  a.map((it, i) => it + (b[i] - it) * k);

/** At `t` seconds of its act; before it and after it, as it begins and ends. */
export function softTailAt(
  { fps, frames, long }: SoftTailFile,
  t: number,
): TailPose {
  const at = Math.min(frames.length - 1, Math.max(0, t * fps)),
    i = Math.floor(at),
    now = frames[i],
    next = frames[Math.min(i + 1, frames.length - 1)],
    [x, y] = mixed(now.goes, next.goes, at - i);
  return {
    bends: mixed(now.bends, next.bends, at - i),
    fire: now.fire,
    // (That is over the ground, its body's own way in it.)
    goes: { own: { x: x / long, y: -y / long }, body: { x: 0, y: 0 } },
  };
}
