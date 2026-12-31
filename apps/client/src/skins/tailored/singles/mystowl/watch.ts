import { dot, group, line, path } from "../../../../champion-redesign/kit";
import { softGlow } from "../../grand-prix/props/soft-glow";
import { BRASS } from "../../props/clockwork";
import type { Kit } from "../../types";

const INK = "#3a2412";
const brass = (k: Kit, name: string) =>
  k.linear(
    name,
    [-9, -10, 9, 10],
    [
      [0, BRASS.lit],
      [0.45, BRASS.base],
      [1, BRASS.deep],
    ],
  );
const dial = () => {
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const a = (i * Math.PI) / 6,
      long = i % 3 ? 1.4 : 2.6;
    const at = (r: number) =>
      `${(Math.sin(a) * r).toFixed(1)} ${(-Math.cos(a) * r).toFixed(1)}`;
    return `M${at(8.6)}L${at(8.6 - long)}`;
  }).join("");
  return (
    dot(0, 0, 10.6, 10.6, INK) +
    dot(0, 0, 9.8, 9.8, "#f2ffff") +
    line(ticks, "#4d5a6a", 1.3) +
    line("M0 0L-3.6 -4M0 0L4.8 -4.4", INK, 1.9) +
    dot(0, 0, 1.6, 1.6, "#a03048")
  );
};
/** The back of its case: plain brass, one turned ring, lit from above. */
const caseBack = () =>
  `<circle r="8.4" fill="none" stroke="${BRASS.deep}" stroke-width="1.6"/>` +
  line("M-7.4 -7.4Q-2 -11.4 4.6 -9.6", BRASS.lit, 2, 0.9);
/**
 * An open pocket watch, round (0, 0): its lid thrown back, its dial shining.
 * `behind`: seen from behind, where the dial faces away.
 */
export const pocketWatch = (k: Kit, behind = false) =>
  // The lid, hinged at the side and seen a little from its edge.
  group(
    k.form(
      "M0 -12A8 12 0 0 1 0 12A8 12 0 0 1 0 -12Z",
      brass(k, "lid"),
      behind
        ? ""
        : dot(-0.6, 0, 5.4, 9, BRASS.deep, 0.8) +
            line("M-3.6 -7Q-6 0 -3.6 7", BRASS.lit, 1.5, 0.9),
    ),
    "translate(-18 -1) rotate(-6)",
  ) +
  // Crown and bow.
  line("M0 -14V-18", INK, 6) +
  line("M0 -14V-17.4", BRASS.base, 3) +
  `<circle cy="-21" r="3.8" fill="none" stroke="${INK}" stroke-width="4.4"/><circle cy="-21" r="3.8" fill="none" stroke="${BRASS.base}" stroke-width="2"/>` +
  softGlow(k, "dial", "#c8fbff", [0, 0, 22], 0.95) +
  dot(0, 0, 14, 14, INK) +
  dot(0, 0, 12.6, 12.6, brass(k, "case")) +
  (behind ? caseBack() : dial());
/** Its chain, link by link along a curve. */
export const chain = (d: string) =>
  line(d, INK, 4) +
  `<path d="${d}" fill="none" stroke="${BRASS.base}" stroke-width="2.4" stroke-dasharray="3 1.4" stroke-linecap="round"/>`;
/** Two feathers of the wing, folded over the rim. */
export const feathers = ({ mid, lit, ink }: Record<string, string>) => {
  const one = (at: string, size: number) =>
    group(
      path("M13 9Q10 -4 -3 -7Q-9 -5 -6 0Q0 8 7 11Q11 12 13 9Z", mid!) +
        line("M10 7Q4 0 -3 -4", lit!, 1.3) +
        line("M4 -3L3 0M8 2L6 5", ink!, 1.1, 0.7),
      `${at} scale(${size})`,
    );
  return one("translate(2 5)", 0.92) + one("translate(-3 9) rotate(10)", 0.8);
};
