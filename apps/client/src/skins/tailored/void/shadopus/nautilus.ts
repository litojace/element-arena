import {
  dot,
  group,
  line,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import { opening, plate, rivets } from "../../armor/steel";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { CHITIN, INK, spikes, type Spike } from "./chitin";

/**
 * Stage III: a nautilus of its own shell on its back, taller than it is, with
 * a light on in every room. The spiral winds in from its mouth, low on the
 * viewer's right, over the top.
 */
const SIZE = 116,
  MOUTH = 0.95,
  TURN = Math.PI * 2;
/** How far out the spiral is after winding in by `a`, in radians. */
const out = (a: number) => SIZE * Math.exp(-0.145 * a);
const at = (a: number, r: number): Pt => [
  +(Math.cos(MOUTH - a) * r).toFixed(1),
  +(Math.sin(MOUTH - a) * r).toFixed(1),
];
const arc = (from: number, to: number, r: (a: number) => number): Pt[] =>
  Array.from({ length: 5 }, (_, i) => {
    const a = from + ((to - from) * i) / 4;
    return at(a, r(a));
  });
const joined = (d: string) => d.replace(/^M/, "L");
const OUTLINE = (() => {
  const edge = Array.from({ length: 25 }, (_, i) => {
    const a = (i * TURN) / 24;
    return at(a, out(a));
  });
  const [lx, ly] = at(-0.22, out(0) * 0.72),
    [x, y] = edge[0]!;
  return `${smooth(edge, false)}Q${lx} ${ly} ${x} ${y}Z`;
})();
/** One room: between two walls that bow the way the shell grew. */
const room = (from: number, to: number) => {
  const outer = arc(from, to, (a) => out(a) * 0.9),
    inner = arc(to, from, (a) => out(a + TURN) * 1.16);
  const bow = (a: number) => at(a - 0.1, (out(a) + out(a + TURN)) * 0.54);
  return `${smooth(outer, false)}Q${bow(to).join(" ")} ${joined(smooth(inner, false)).slice(1)}Q${bow(from).join(" ")} ${outer[0]!.join(" ")}Z`;
};
const FIRST = 1.15,
  STEP = 0.46,
  ROOMS = 15;
const rooms = (k: Kit) =>
  Array.from({ length: ROOMS }, (_, i) => {
    const from = FIRST + i * STEP,
      mid = from + STEP / 2,
      [x, y] = at(mid, (out(mid) + out(mid + TURN)) / 2);
    return opening(k, `room${i}`, CHITIN, room(from, from + STEP * 0.72), [
      x,
      y,
      +(out(mid) * 0.24).toFixed(1),
    ]);
  }).join("");
const THORNS: readonly Spike[] = Array.from({ length: 9 }, (_, i) => {
  const a = 0.62 + i * 0.5,
    r = out(a);
  return {
    at: at(a, r - 2),
    tall: r * 0.26,
    half: r * 0.09,
    turn: ((MOUTH - a) * 180) / Math.PI + 90 - 14,
  };
});
const nautilus = (k: Kit) =>
  spikes(k, "thorn", THORNS) +
  plate(k, "nautilus", OUTLINE, CHITIN, {
    span: [-62, -60, 56, 56],
    rim: 3,
    inner: line(
      [0.25, 0.5, 0.75]
        .map((a) => {
          const [x0, y0] = at(a, out(a + TURN) * 1.1),
            [cx, cy] = at(a - 0.12, out(a) * 0.7),
            [x1, y1] = at(a, out(a));
          return `M${x0} ${y0}Q${cx} ${cy} ${x1} ${y1}`;
        })
        .join(""),
      CHITIN.deep,
      3,
    ),
  }) +
  rooms(k) +
  rivets(
    CHITIN,
    [0.34, 0.66, 0.94].map((a) => at(a, out(a) * 0.86)),
    2.2,
  ) +
  dot(0, 0, 5, 5, INK) +
  dot(0, 0, 3, 3, CHITIN.hot);
export const onBack =
  ({ dir }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? group(nautilus(k), "translate(142 78) scale(.5 .74)")
      : fromBehindToo(dir, group(nautilus(k), "translate(80 66)"));
