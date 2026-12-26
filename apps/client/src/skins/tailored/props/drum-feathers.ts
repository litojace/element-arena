import {
  dot,
  group,
  line,
  path,
  smooth,
  type Pt,
} from "../../../champion-redesign/kit";
import { lit } from "../glow";
import type { Kit } from "../types";

/**
 * After the feathered figures on the Đông Sơn drums: slender plumes standing
 * in a bronze band cast with the drums' own circles, and their Lạc bird.
 */
export interface Plume {
  root: Pt;
  /** How far it leans from upright, in degrees. */
  lean: number;
  /** Which way its tip bends, and how much: -1 to 1. */
  bow: number;
  long: number;
}
const VANE = { lit: "#fffaf0", base: "#f3e3bf", deep: "#c39a5a" },
  QUILL = "#7a4a1c",
  BRONZE = { lit: "#ffdf94", base: "#c98a35", deep: "#6d3f12", ink: "#4a2a0c" };

const plume = (k: Kit, { root, lean, bow: bent, long }: Plume, i: number) => {
  // Slender as a reed, and its tip bends outward.
  const bow = bent * long * 0.14,
    tip = `${bow.toFixed(1)} ${-long}`,
    quill = `M0 0Q0 ${(-long * 0.6).toFixed(1)} ${tip}`,
    vane = `M-1.6 0C-4.8 ${-long * 0.4} ${bow * 0.3 - 5} ${-long * 0.86} ${tip}C${bow * 0.4 + 4.6} ${-long * 0.8} 4.4 ${-long * 0.4} 1.6 0Z`;
  return group(
    k.form(
      vane,
      k.linear(
        `plume${i}`,
        [0, 0, 0, -long],
        [
          [0, VANE.deep],
          [0.4, VANE.base],
          [1, VANE.lit],
        ],
      ),
      lit(
        line(
          `M${(bow * 0.42).toFixed(1)} ${(-long * 0.74).toFixed(1)}L${tip}`,
          "#ffd98a",
          4,
          0.7,
        ),
        "#ffc760",
        "chase",
        i % 2,
      ) + line(quill, QUILL, 1.3, 0.75),
    ),
    `translate(${root.join(" ")}) rotate(${lean})`,
  );
};
/** The outermost first, so the middle one stands in front. */
export const plumes = (k: Kit, all: readonly Plume[]) =>
  all
    .map((p, i) => ({ p, i }))
    .sort((a, b) => Math.abs(b.p.bow) - Math.abs(a.p.bow))
    .map(({ p, i }) => plume(k, p, i))
    .join("");

export interface BronzeBand {
  top: readonly Pt[];
  bottom: readonly Pt[];
}
const midway = ([ax, ay]: Pt, [bx, by]: Pt, t: number): Pt => [
  +(ax + (bx - ax) * t).toFixed(1),
  +(ay + (by - ay) * t).toFixed(1),
];
/** Circles joined by slanting lines, as they run round a drum's face. */
export function bronzeBand(k: Kit, { top, bottom }: BronzeBand) {
  const shape = `${smooth(top, false)}${smooth([...bottom].reverse(), false).replace("M", "L")}Z`;
  const centers = top.slice(1, -1).flatMap((p, i) => {
    const here = midway(p, bottom[i + 1], 0.5),
      next = top[i + 2] && midway(top[i + 2], bottom[i + 2], 0.5);
    return next && i < top.length - 3
      ? [here, midway(here, next, 0.5)]
      : [here];
  });
  const xs = top.map(([x]) => x);
  return k.form(
    shape,
    k.linear(
      "bronze",
      [Math.min(...xs), 0, Math.max(...xs), 0],
      [
        [0, BRONZE.deep],
        [0.28, BRONZE.lit],
        [0.55, BRONZE.base],
        [1, BRONZE.deep],
      ],
    ),
    line(
      centers
        .slice(1)
        .map(
          ([x, y], i) => `M${centers[i][0]} ${centers[i][1] + 2}L${x} ${y - 2}`,
        )
        .join(""),
      BRONZE.deep,
      1,
    ) +
      centers
        .map(
          ([x, y]) =>
            dot(x, y, 2.8, 2.8, BRONZE.deep) +
            dot(x, y, 1.9, 1.9, BRONZE.lit) +
            dot(x, y, 0.8, 0.8, BRONZE.deep),
        )
        .join("") +
      line(smooth(top, false), BRONZE.lit, 3.2, 0.7),
  );
}

/** Cuts a piece of the bird, cast in bronze. */
const casting = (k: Kit) => {
  const fill = k.linear(
    "lac",
    [0, -14, 0, 12],
    [
      [0, BRONZE.lit],
      [0.5, BRONZE.base],
      [1, BRONZE.deep],
    ],
  );
  return (d: string) =>
    path(d, fill, ` stroke="${BRONZE.ink}" stroke-width="1.7"`);
};
/**
 * The Lạc bird as the drums show it in flight: a long straight beak, a crest
 * streaming back, one broad wing and a fanned tail. It flies to the left.
 */
export const lacBird = (k: Kit, [x, y]: Pt, size: number) => {
  const cast = casting(k);
  return group(
    // Its tail, its far crest, then the body from the beak back.
    cast("M10 0L27 -5.6L28.4 0L27.4 6L10 3.6Z") +
      cast("M-9 -3Q-3 -10.6 8 -9.4Q1 -6.4 -3 -1.6Z") +
      cast(
        "M-31 1.4L-14 -2.8Q-10 -5.8 -6 -3.6Q0 -4.4 12 -1.6V3.6Q0 6.4 -7 3.6Q-11 4.6 -14 2.4Z",
      ) +
      cast("M-4 -.6Q3 -15.6 14.6 -17.4Q14.6 -7 8.6 1.6Q2 3 -4 -.6Z") +
      line(
        "M0 -2.4Q5 -10.6 11.6 -13.6M3.6 -1.4Q8 -7 12 -9.6M14 -1.2L25.6 -3M14 2L25.8 2.8",
        BRONZE.ink,
        1,
        0.8,
      ) +
      dot(-10, -0.8, 1.7, 1.7, BRONZE.ink) +
      dot(-10, -0.8, 0.8, 0.8, "#fff3cf"),
    `translate(${x} ${y}) scale(${size})`,
  );
};
/**
 * The same bird flying at whoever looks: its beak down the middle, a wing
 * spread evenly on either side and its crest over its head.
 */
export const lacBirdHeadOn = (k: Kit, [x, y]: Pt, size: number) => {
  const cast = casting(k);
  const wing =
    cast(
      "M2 -3Q9 -14.6 26.6 -17.6Q27 -13.4 24 -10.4Q24 -6.6 20 -4.4Q18.6 -1 14 .4Q8 4 2 3Z",
    ) +
    line(
      "M5 -3Q12 -11.4 22.6 -14.6M6.4 -.6Q13 -6.6 20.6 -8.8M8 1Q12.6 -2 16.4 -3",
      BRONZE.ink,
      1,
      0.8,
    );
  return group(
    cast("M-2.8 -4Q-2.4 -11 0 -15Q2.4 -11 2.8 -4Z") +
      wing +
      group(wing, "scale(-1 1)") +
      cast(
        "M0 -7Q4.4 -6.6 4.4 -1Q4.2 3.4 2.6 5.4Q0 7.4 -2.6 5.4Q-4.2 3.4 -4.4 -1Q-4.4 -6.6 0 -7Z",
      ) +
      path(
        "M-2.7 2.4Q0 .2 2.7 2.4L0 17Z",
        BRONZE.lit,
        ` stroke="${BRONZE.ink}" stroke-width="1.5"`,
      ) +
      line("M0 4.4V12", BRONZE.ink, 0.9, 0.7) +
      dot(-2.7, -1.4, 1.1, 1.3, BRONZE.ink) +
      dot(2.7, -1.4, 1.1, 1.3, BRONZE.ink),
    `translate(${x} ${y}) scale(${size})`,
  );
};
