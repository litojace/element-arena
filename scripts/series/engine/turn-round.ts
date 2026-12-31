/**
 * A body that turns round in space (the owner, 31 Dec: a cut from a side to
 * the front to the other side "shows what 2D can't do"). Numbers only: when
 * each part of it goes round, and what a shape on something round looks like
 * from any way between the two the game draws. props/round-figure.ts draws it.
 *
 * Which way a part looks: -1 is the game's own picture from the side to the
 * viewer's left, 0 the one from the front, 1 the side to the right. All shapes
 * are in the game's own art units, about the middle line x = 100, and told as
 * they are from the front and to the left; the right is that, mirrored.
 */
import { clamp, ease, mix } from "./time";

/** Which way each part of a body looks just now. */
export interface TurnedParts {
  head: number;
  chest: number;
  hips: number;
  tail: number;
  /** What stands on its head: a touch after that. */
  worn: number;
}
/** From one side to the other, from here to there, in seconds. */
export interface TurnRound {
  from: number;
  to: number;
  /** The side it ends on. */
  toward: -1 | 1;
}
/** When each part goes, as shares of the turn: its eyes lead, its tail comes
 *  round when the rest is there. */
const GOES: Readonly<Record<keyof TurnedParts, readonly [number, number]>> = {
  head: [0, 0.76],
  worn: [0.06, 0.86],
  chest: [0.12, 0.9],
  hips: [0.2, 1],
  tail: [0.3, 1.3],
};
export function turnedAt(
  { from, to, toward }: TurnRound,
  t: number,
): TurnedParts {
  const of = (part: keyof TurnedParts) => {
    const [a, b] = GOES[part].map((share) => mix(from, to, share));
    return toward * (2 * ease(t, a, b) - 1);
  };
  return {
    ...{ head: of("head"), chest: of("chest"), hips: of("hips") },
    ...{ tail: of("tail"), worn: of("worn") },
  };
}
/** Any of its body is between two pictures of the game's. (Its tail may still
 *  be on its way then: that is a drawing of its own.) */
export const isTurning = ({ head, chest, hips }: TurnedParts) =>
  [head, chest, hips].some((way) => Math.abs(way) < 1);

const MIDDLE = 100;
/** How far the game's side of a head is turned from its front, in radians
 *  (props/on-crown.ts has it for a box: there a bit less). What the side
 *  doesn't show has gone round by so much. */
const GOES_BY = (62 * Math.PI) / 180;
const angleOf = (x: number, round: number) =>
  Math.asin(clamp((x - MIDDLE) / round, -1, 1));
/** So far round something with that radius, `k` of the way from the front
 *  (`from`) to the side: there it is at `to`, or out of sight behind the edge. */
export function goesRound(
  from: number,
  to: number | undefined,
  round: number,
  k: number,
) {
  const a = angleOf(from, round),
    b = to === undefined ? a - GOES_BY : angleOf(to, round);
  return MIDDLE + round * Math.sin(Math.max(-Math.PI / 2, mix(a, b, k)));
}

/** A line as the game draws it from the front and from the side (facing left):
 *  the same commands, only absolute M, L, Q and Z. */
export interface TurnedLine {
  front: string;
  /** Left out: it goes round out of sight. */
  side?: string;
  /** How round what it is on is, in art units; flat if left out: an outline. */
  round?: number;
}
type Step = readonly [command: string, ...numbers: number[]];
const known = new Map<string, readonly Step[]>();
function stepsOf(line: string): readonly Step[] {
  let steps = known.get(line);
  if (!steps) {
    if (/[^MLQZ\d.\s-]/.test(line))
      throw new Error(`turn-round: only M, L, Q and Z turn, not "${line}"`);
    steps = [...line.matchAll(/([MLQZ])([^MLQZ]*)/g)].map(
      ([, command, rest]): Step => [
        command,
        ...(rest.match(/-?[\d.]+/g) ?? []).map(Number),
      ],
    );
    known.set(line, steps);
  }
  return steps;
}
/** That line, `k` of the way from the front to the side. */
export function lineBetween({ front, side, round }: TurnedLine, k: number) {
  const from = stepsOf(front),
    to = side === undefined ? undefined : stepsOf(side);
  const shape = (steps: readonly Step[]) =>
    steps.map(([command, ...at]) => command + at.length).join();
  if (to && shape(from) !== shape(to))
    throw new Error(`turn-round: "${front}" can't turn into "${side}"`);
  if (!to && !round)
    throw new Error(`turn-round: "${front}" is on nothing round to go behind`);
  return from
    .map(([command, ...at], i) => {
      const numbers = at.map((a, n) => {
        const b = to?.[i][n + 1] as number | undefined,
          isX = n % 2 === 0;
        if (isX && round) return goesRound(a, b, round, k);
        return mix(a, b ?? a, k);
      });
      return command + numbers.map((it) => it.toFixed(3)).join(" ");
    })
    .join("");
}
/** An ellipse, the same way: its middle, and half its width and height. */
type Oval = readonly [x: number, y: number, rx: number, ry: number];
export interface TurnedOval {
  front: Oval;
  side?: Oval;
  round: number;
}
export function ovalBetween({ front, side, round }: TurnedOval, k: number) {
  const x = goesRound(front[0], side?.[0], round, k),
    [, y, rx, ry] = side
      ? front.map((it, i) => mix(it, side[i], k))
      : [
          ...front.slice(0, 2),
          (front[2] * Math.sqrt(1 - ((x - MIDDLE) / round) ** 2)) /
            Math.sqrt(1 - ((front[0] - MIDDLE) / round) ** 2),
          front[3],
        ];
  return { x, y, rx, ry };
}
