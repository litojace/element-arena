import { flat, group } from "../../../champion-redesign/kit";
import type { Kit, Piece } from "../types";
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
 * How a view shows a fist. From the front, and on the far arm in profile, its
 * fingers come over the haft and end on the body's side; on the near arm and
 * from behind it is the back of the hand, and the tips are out of sight.
 */
export interface FistSeen {
  shows: "fingers" | "back";
  /** The knuckles' side, away from the body: -1 the viewer's left, 1 right. */
  knuckles: -1 | 1;
}
const fingers = (k: Kit, s: Steel) =>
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
  );
/** Three knuckles round the edge, and one plate over the back of the hand. */
const backOfHand = (k: Kit, s: Steel) =>
  FINGERS.map(({ y }, i) =>
    plate(
      k,
      `knuckle${i}`,
      `M0 ${y - 0.2}H-7.6Q-11.4 ${y} -11.4 ${y + 2.8}Q-11.4 ${y + 5.6} -7.6 ${y + 5.8}H0Z`,
      s,
      { span: [-11, y, -2, y + 6], rim: 0.9 },
    ),
  ).join("") +
  plate(
    k,
    "hand",
    "M-5.6 -8.8Q2 -12 7.2 -8.8Q10.6 -4 10 2Q8.8 8.8 3 10.4Q-3 11 -6 7.6Q-3.8 0 -5.6 -8.8Z",
    s,
    { span: [-5, -9, 9, 9], rim: 1.1 },
  ) +
  rivets(s, [[2.6, 0.4]], 1.3);
/** A steel fist closed round an upright haft at (0, 0). */
export const gauntlet =
  (s: Steel, grip: string, { shows, knuckles }: FistSeen): Piece =>
  (k) =>
    group(
      plate(
        k,
        "fist",
        "M-9.6 -7Q-4 -11.4 4 -10Q9.6 -8 9.8 0Q9.6 8 4 10.4Q-4 11.6 -9 7.4Q-11.6 0 -9.6 -7Z",
        s,
        { span: [-9, -9, 9, 9], rim: 0 },
      ) + (shows === "back" ? backOfHand : fingers)(k, s),
      knuckles > 0 ? `${grip} scale(-1 1)` : grip,
    );
