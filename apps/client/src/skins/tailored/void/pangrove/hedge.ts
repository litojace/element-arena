import { group, line, ribbon } from "../../../../champion-redesign/kit";
import type { Spine } from "../../../../champion-redesign/plush/materials";
import { plate } from "../../armor/steel";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { INK, leafPlate, THORN, thistle } from "./thorn";

/**
 * Stage III: the hedge it has kept grows up behind it, a fan of thistles as
 * tall as a champion, thorns all the way up their stalks.
 */
interface Stalk {
  /** From straight up, in degrees, out from its back. */
  turn: number;
  long: number;
  size: number;
}
const ROUND: readonly Stalk[] = [
  { turn: -84, long: 74, size: 1.05 },
  { turn: 84, long: 74, size: 1.05 },
  { turn: -57, long: 92, size: 1.25 },
  { turn: 57, long: 92, size: 1.25 },
  { turn: -31, long: 110, size: 1.36 },
  { turn: 31, long: 110, size: 1.36 },
];
const BEHIND: readonly Stalk[] = [
  { turn: 78, long: 54, size: 1 },
  { turn: 52, long: 74, size: 1.16 },
  { turn: 27, long: 96, size: 1.26 },
];
const stalk = (k: Kit, name: string, { turn, long, size }: Stalk) => {
  const spine: Spine = [
    [0, 0, 5],
    [turn > 0 ? -2.4 : 2.4, -long / 2, 4.4],
    [0, -long, 3.6],
  ];
  const thorns = [0.42, 0.6, 0.78]
    .map((v, i) => {
      const way = i % 2 ? 1 : -1,
        y = -long * v;
      return `M${way * 3} ${y + 4}L${way * 11} ${y - 4}L${way * 3} ${y - 4}Z`;
    })
    .join("");
  return group(
    line(thorns, INK, 3.4) +
      `<path d="${thorns}" fill="${THORN.light}"/>` +
      plate(k, name, ribbon(spine), THORN, {
        span: [-4, 0, 4, 0.1],
        rim: 1,
      }) +
      group(
        leafPlate(k, `${name}l`, false),
        `translate(0 ${-long + 6}) rotate(-62) scale(.5 .6)`,
      ) +
      group(
        leafPlate(k, `${name}r`, false),
        `translate(0 ${-long + 6}) rotate(62) scale(.5 .6)`,
      ) +
      group(thistle(k, name), `translate(0 ${-long}) scale(${size})`),
    `rotate(${turn})`,
  );
};
const fan = (k: Kit, stalks: readonly Stalk[]) =>
  stalks.map((one, i) => stalk(k, `st${i}`, one)).join("");
export const hedge =
  ({ dir }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? group(fan(k, BEHIND), "translate(120 142)")
      : fromBehindToo(dir, group(fan(k, ROUND), "translate(100 138)"));
