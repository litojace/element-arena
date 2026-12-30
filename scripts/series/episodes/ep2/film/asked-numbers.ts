/** The shots a check is asked for, by their first and last number: from one
 *  label to another ("21 25b"), or a stretch in the film's seconds. */
import {
  isSpan,
  shotsIn,
  shotsRound,
  spanFrom,
} from "../../../continuity/span";
import { numberFrom } from "../plan/shots";
import { timedShots } from "../plan/timed";

export function askedNumbers(
  args: readonly string[],
  { borders = false } = {},
): [from: number, to: number] {
  const [first, last] = args;
  if (isSpan(first)) {
    const all = timedShots().map(({ number, at, lasts }) => ({
        ...{ number, from: at, lasts },
      })),
      shots = (borders ? shotsRound : shotsIn)(all, spanFrom(first));
    return [shots[0].number, shots.at(-1)!.number];
  }
  return [first ? numberFrom(first) : 0, last ? numberFrom(last) : Infinity];
}
