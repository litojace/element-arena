import {
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import type { Kit } from "../types";

/** What a shinobi of the tales carries: a throwing star and a secret scroll. */
interface Steel {
  lit: string;
  base: string;
  deep: string;
}
/** Four blades, each ground on both sides, round a hole. (0, 0) is its middle. */
export const throwingStar = (
  k: Kit,
  { at, turn, size = 1 }: { at: Pt; turn: number; size?: number },
  ink: string,
  { lit, base, deep }: Steel,
) => {
  const blades = [0, 90, 180, 270].map((a) =>
    group(
      flat("M0 -13.6L3.9 -3.9L0 0Z", a < 180 ? base : deep) +
        flat("M0 -13.6L-3.9 -3.9L0 0Z", a < 180 ? lit : base),
      `rotate(${a})`,
    ),
  );
  const star =
    "M0 -13.6L3.9 -3.9L13.6 0L3.9 3.9L0 13.6L-3.9 3.9L-13.6 0L-3.9 -3.9Z";
  return group(
    k.form(star, base, blades.join("")) +
      dot(0, 0, 2.9, 2.9, ink) +
      dot(0, 0, 1.5, 1.5, deep),
    `translate(${at.join(" ")}) rotate(${turn}) scale(${size})`,
  );
};

/** A paper scroll rolled up in a silk cover, tied with a cord. */
export const secretScroll = (
  k: Kit,
  {
    at,
    turn,
    size = 1,
    ink,
    cover,
  }: {
    at: Pt;
    turn: number;
    size?: number;
    ink: string;
    cover: { light: string; base: string; deep: string };
  },
) => {
  const knob = (way: 1 | -1) =>
    path(
      `M${12.4 * way} -2.6H${16.4 * way}Q${18 * way} 0 ${16.4 * way} 2.6H${12.4 * way}Z`,
      "#6b3f22",
      ` stroke="${ink}" stroke-width="1.6"`,
    );
  return group(
    knob(1) +
      knob(-1) +
      k.form(
        "M-13 -6Q-14.6 0 -13 6H13Q14.6 0 13 -6Z",
        k.linear(
          "scroll",
          [0, -6, 0, 6],
          [
            [0, "#fff6dc"],
            [0.5, "#f1dcae"],
            [1, "#b18e57"],
          ],
        ),
        flat("M-8.4 -8H8.4V8H-8.4Z", cover.base) +
          flat("M-8.4 -8H8.4V-2.4H-8.4Z", cover.light, 0.5) +
          flat("M-8.4 2.6H8.4V8H-8.4Z", cover.deep, 0.55) +
          line("M-8.4 -8V8M8.4 -8V8", "#f3c65a", 1.5),
      ) +
      line("M-1.4 -6.4V6.4M1.4 -6.4V6.4", "#d8432f", 1.7) +
      line("M0 5.4Q-4 10 -5.4 13.4M0 5.4Q3 9.6 3 13.8", ink, 3.2) +
      line("M0 5.4Q-4 10 -5.4 13.4M0 5.4Q3 9.6 3 13.8", "#d8432f", 1.7),
    `translate(${at.join(" ")}) rotate(${turn}) scale(${size})`,
  );
};
