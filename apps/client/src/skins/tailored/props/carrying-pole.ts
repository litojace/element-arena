import {
  airLight,
  dot,
  flat,
  group,
  line,
  path,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * A street seller's load (quang gánh): a springy bamboo pole (đòn gánh) that
 * bows under a rattan sling (quang) at each end. What a sling holds is drawn
 * from the point it hangs on, 0 0.
 */
const INK = "#3b2110",
  RATTAN = "#d9a559",
  BAMBOO = { base: "#cf9a48", lit: "#f6dc9c", dark: "#7c4f1e" };
export type Load = "chestnuts" | "brazier";
export interface CarryingPole {
  ends: readonly [Pt, Pt];
  loads: readonly [Load, Load];
  size: number;
}

/** Glossy brown nuts in a heap, each with its pale eye. */
const nuts = (places: readonly Pt[]) =>
  places
    .map(
      ([x, y]) =>
        path(
          `M${x - 3.6} ${y + 1}Q${x - 3} ${y - 3} ${x} ${y - 3.8}Q${x + 3} ${y - 3} ${x + 3.6} ${y + 1}Q${x} ${y + 3.6} ${x - 3.6} ${y + 1}Z`,
          "#8c3f1c",
          ' stroke-width="1.1"',
        ) +
        line(`M${x - 1.8} ${y - 0.8}q.4 -1.4 1.4 -1.8`, "#eaa468", 1) +
        dot(x + 0.6, y + 1.6, 1.8, 0.8, "#e9c08c"),
    )
    .join("");

/** A round basket of split bamboo (thúng), heaped with chestnuts. */
const basket = (k: Kit, name: string) =>
  nuts([
    [-7, 20],
    [0, 17.4],
    [7, 20],
    [-3.6, 21],
    [3.6, 21],
    [-10, 22],
    [10, 22],
  ]) +
  k.form(
    "M-14 22Q0 25.4 14 22Q13.4 32 8.6 34.6Q0 36.6 -8.6 34.6Q-13.4 32 -14 22Z",
    k.linear(
      `${name}weave`,
      [-13, 24, 12, 34],
      [
        [0, "#f3cf86"],
        [0.5, "#d79d47"],
        [1, "#94602a"],
      ],
    ),
    line(
      "M-13.4 27.4Q0 30.6 13.4 27.4M-11.6 31.4Q0 34 11.6 31.4",
      BAMBOO.dark,
      1,
      0.7,
    ) +
      line(
        "M-9 23.4L-7.4 34.6M-4.4 24.2L-3.6 35.4M0 24.4V35.6M4.4 24.2L3.6 35.4M9 23.4L7.4 34.6",
        BAMBOO.dark,
        0.9,
        0.55,
      ),
  ) +
  line("M-14 22.4Q0 26 14 22.4", INK, 4) +
  line("M-14 22.4Q0 26 14 22.4", "#f0c777", 2);

/** A clay stove of glowing coals with an iron pan of nuts on it. */
const brazier = (k: Kit, name: string) =>
  airLight(
    0,
    27,
    19,
    k.radial(
      `${name}air`,
      [0, 27, 19],
      [
        [0.3, "#ff9d3a", 0.5],
        [1, "#ff8a2a", 0],
      ],
    ),
  ) +
  nuts([
    [-6, 17.6],
    [6, 17.6],
    [0, 15.6],
    [-2.6, 18.4],
    [3, 18.4],
  ]) +
  path(
    "M-13 18.6Q0 21.4 13 18.6Q11.4 23.4 6 24H-6Q-11.4 23.4 -13 18.6Z",
    "#3d3a45",
    ' stroke-width="1.4"',
  ) +
  line("M-11 20.4Q-4 22 2 21.8", "#8d8a9c", 1.1, 0.9) +
  k.form(
    "M-9.4 24H9.4L8 34.4Q0 36.4 -8 34.4Z",
    k.linear(
      `${name}clay`,
      [-9, 24, 9, 35],
      [
        [0, "#f0935c"],
        [0.5, "#c65c30"],
        [1, "#7c2f1c"],
      ],
    ),
    "",
  ) +
  lit(
    flat("M-4.6 33.6V29.4Q0 25.8 4.6 29.4V33.6Z", "#ffb52e") +
      flat("M-2.8 33.6V30.8Q0 28.4 2.8 30.8V33.6Z", "#fff0a0"),
    "#ff9d3a",
  );
const LOADS = { chestnuts: basket, brazier } as const;

/** The sling: cords from the pole's end round a hoop under the load. */
const sling = (front: boolean) => {
  const cords = front
    ? "M0 0L-13.4 24.6Q-12.6 33.4 -6 36.6M0 0L13.4 24.6Q12.6 33.4 6 36.6"
    : "M0 0L-5.6 20M0 0L5.6 20";
  const hoop = front ? "M-8 36.4Q0 39.4 8 36.4" : "";
  return line(cords + hoop, INK, 3) + line(cords + hoop, RATTAN, 1.4);
};

export function carryingPole(
  k: Kit,
  { ends: [a, b], loads, size }: CarryingPole,
) {
  // It bends down toward both ends.
  const middle = (a[0] + b[0]) / 2,
    bow = `M${a.join(" ")}Q${middle} ${Math.min(a[1], b[1]) - 9} ${b.join(" ")}`;
  const hung = [a, b].map(([x, y], i) =>
    group(
      sling(false) + LOADS[loads[i]](k, `load${i}`) + sling(true),
      `translate(${x} ${y}) scale(${size})`,
    ),
  );
  return (
    line(bow, INK, 7) +
    line(bow, BAMBOO.base, 4.4) +
    line(bow, BAMBOO.lit, 1.2, 0.9) +
    hung.join("") +
    // The notch each sling is looped in.
    [a, b]
      .map(([x, y]) => dot(x, y, 3, 3, INK) + dot(x, y, 1.7, 1.7, RATTAN))
      .join("")
  );
}
