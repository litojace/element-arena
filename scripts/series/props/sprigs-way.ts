/**
 * A sprig on its way to whoever will wear it. It is the worn one all along
 * (props/sprig.ts): drawn in the same place of the order, as big, and at the
 * end of its way just as it is worn. So nothing changes hands in the air.
 */
import type { Point } from "../engine/arms";
import { mix } from "../engine/time";

type Lying = Point & { turn: number };
export interface SprigsWay {
  /** Where its foot sets out, and how it leans there. */
  from: Lying;
  /** How much of the way is behind it, 0 to 1. */
  gone: number;
  /** It rises that far over the straight way, in the middle of it. */
  rises: number;
}
export const alongTheWay = (
  { from, gone, rises }: SprigsWay,
  worn: Lying,
): Lying => ({
  x: mix(from.x, worn.x, gone),
  y: mix(from.y, worn.y, gone) - rises * Math.sin(Math.PI * gone),
  turn: mix(from.turn, worn.turn, gone),
});
