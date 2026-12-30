/** Whoever rests stays where it is: how far each foot, seat or mitt on the
 *  floor goes while nothing but breath and life moves its body. For
 *  check-breath.mts. */
import { acted } from "../../../engine/acted";
import type { Actor } from "../cast/roof-actors";

export interface SpotSeen {
  frame: number;
  who: string;
  spot: string;
  /** From its figure's foot, in rig units. */
  x: number;
  y: number;
  /** The film's pixels a rig unit: a camera that comes nearer moves nobody. */
  size: number;
}
export interface Moved {
  who: string;
  spot: string;
  from: number;
  to: number;
  /** The furthest apart it ever was there: up and down, and to the sides. */
  up: number;
  aside: number;
}
/** Shorter than this nobody rests, in frames; and so many come before it, while
 *  what it did last (a tap, a step) still runs out. */
const RESTS_FOR = 12,
  RUNS_OUT = 8;

/** How its clip has it stand or sit, but for breath: as long as this stays the
 *  same it rests. */
export function stance({ at, act, ...it }: Actor): string {
  const { sent, leans } = acted(act, it.facing),
    { facing, sits, tilt, legs, lies } = it;
  return JSON.stringify([
    [at.x, at.y, at.up, sent.x, sent.y, sent.legs, leans].map((n) =>
      n.toFixed(4),
    ),
    { facing, sits, tilt, legs, lies },
  ]);
}
const spread = (all: readonly number[]) => Math.max(...all) - Math.min(...all);
/** `stanceAt` is what `stance` says of `who` in a frame. */
export function movedAtRest(
  seen: readonly SpotSeen[],
  stanceAt: (who: string, frame: number) => string,
): Moved[] {
  const tracks = new Map<string, SpotSeen[]>();
  for (const it of seen) {
    const name = `${it.who} ${it.spot} ${stanceAt(it.who, it.frame)}`;
    // (Back in a pose it was in before, it is another rest.)
    const before = tracks.get(name),
      goesOn = before?.at(-1)!.frame === it.frame - 1;
    if (goesOn) before!.push(it);
    else {
      if (before) tracks.set(`${name} until ${it.frame}`, before);
      tracks.set(name, [it]);
    }
  }
  return [...tracks.values()]
    .map((track) => (track[0].frame ? track.slice(RUNS_OUT) : track))
    .filter((track) => track.length >= RESTS_FOR)
    .map((track) => {
      const size = Math.max(...track.map((it) => it.size));
      return {
        ...{ who: track[0].who, spot: track[0].spot },
        ...{ from: track[0].frame, to: track.at(-1)!.frame },
        up: size * spread(track.map(({ y }) => y)),
        aside: size * spread(track.map(({ x }) => x)),
      };
    });
}
