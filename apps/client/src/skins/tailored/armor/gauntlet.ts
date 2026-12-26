import { flat, group } from "../../../champion-redesign/kit";
import type { Piece } from "../types";
import { plate, rivets, type Steel } from "./steel";

/** A weapon, and where its haft runs in each view, so a fist can close on it. */
export interface Weapon {
  held: Piece;
  /** Puts the grip at (0, 0) with the haft upright. */
  grip: string;
}
/** Three finger plates, from the thumb's side down: how far each one reaches. */
const FINGERS = [
  { y: -7.6, reach: 8.6 },
  { y: -2, reach: 9.2 },
  { y: 3.6, reach: 8.2 },
];
/**
 * A steel fist closed round an upright haft at (0, 0): the back of the hand
 * on the outside, and three fingers over the haft.
 */
export const gauntlet =
  (s: Steel, grip: string): Piece =>
  (k) =>
    group(
      plate(
        k,
        "fist",
        "M-9.6 -7Q-4 -11.4 4 -10Q9.6 -8 9.8 0Q9.6 8 4 10.4Q-4 11.6 -9 7.4Q-11.6 0 -9.6 -7Z",
        s,
        { span: [-9, -9, 9, 9], rim: 0 },
      ) +
        // The light on its back lies under the fingers' ink, never over it.
        flat("M-9.4 -4Q-10.6 0 -9.2 5L-7 5Q-7.8 0 -7 -4Z", s.edge, 0.5) +
        FINGERS.map(({ y, reach }, i) =>
          plate(
            k,
            `finger${i}`,
            `M${-reach} ${y + 1.4}Q${-reach - 0.6} ${y - 0.2} ${-reach + 1.6} ${y - 0.2}H${reach - 3}Q${reach} ${y} ${reach} ${y + 2.8}Q${reach} ${y + 5.6} ${reach - 3} ${y + 5.8}H${-reach + 1.6}Q${-reach - 0.6} ${y + 5.6} ${-reach} ${y + 1.4}Z`,
            s,
            { span: [-8, y, 8, y + 6], rim: 1 },
          ),
        ).join("") +
        rivets(
          s,
          FINGERS.map(({ y }) => [-4.6, y + 2.8] as const),
          1.1,
        ),
      grip,
    );
