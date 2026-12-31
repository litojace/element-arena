import { flat, line, path, smooth } from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { CUT } from "../../alma-mexicana/sunbara/jacket";
import { loafShoulders } from "../../bag-sleeves";
import { openShoulders } from "../../bodice";
import { softBow } from "../../bow";
import { drape, sewn, type Drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold, headShade } from "../../folds";
import type { Kit } from "../../types";
import { star } from "../props/star";
import { GOLD, INK, NAVY, RED, SHADE, WHITE } from "./cloth";

/**
 * A navy parade jacket sewn with stars, edged in gold and worn open on a shirt
 * in red and white stripes.
 */
type Side = "front" | "side";
/** Round the loaf of its body, as CUT is. */
const ROUND: Record<Side, Drape> = {
  front: drape([
    [112, 71, 129, 4],
    [138, 53.4, 146.6, 5],
    [165, 47.4, 152.6, 6],
  ]),
  side: drape([
    [112, 83, 122, 4],
    [138, 65, 150, 5],
    [165, 61.8, 156, 6],
  ]),
};
const HEM = 164;
/** The shirt in the opening, from `u0` to `u1` round the body. */
const OPEN: Record<Side, readonly [number, number]> = {
  front: [-0.3, 0.3],
  side: [-1, -0.36],
};
const shirt = (on: Drape, [a, b]: readonly [number, number]) => {
  const count = 7,
    step = (b - a) / count;
  return (
    flat(on.band(108, HEM + 2, a, b), WHITE.base) +
    Array.from({ length: count }, (_, i) =>
      i % 2
        ? flat(
            on.band(108, HEM + 2, a + i * step, a + (i + 1) * step),
            RED.base,
          )
        : "",
    ).join("") +
    [a, b]
      .filter((u) => u > -1)
      .map((u) => {
        const d = smooth(on.down(u, 108, HEM), false);
        return line(d, INK, 5.6) + line(d, GOLD, 3) + line(d, "#fff0a8", 0.9);
      })
      .join("")
  );
};
/** Where its stars are sewn: round, and how far down. */
const STARS: Record<RedesignView, readonly (readonly [number, number])[]> = {
  down: [
    [-0.48, 158],
    [-0.76, 160],
    [0.48, 158],
    [0.76, 160],
  ],
  left: [
    [-0.12, 158],
    [0.16, 160],
    [0.44, 159],
    [0.72, 160],
    [0.62, 145],
    [0.84, 148],
  ],
  up: [-0.72, -0.36, 0, 0.36, 0.72].flatMap((u) => [
    [u, 157] as const,
    [u * 0.86 + 0.13, 144] as const,
    [u * 0.8, 131] as const,
  ]),
};
export const jacket = (k: Kit, dir: RedesignView) => {
  const side: Side = dir === "left" ? "side" : "front",
    cut = CUT[side],
    on = ROUND[side];
  const { outline, ends } =
    side === "front"
      ? openShoulders(cut, INK)
      : { outline: cut.replace(/Z$/, ""), ends: "" };
  return (
    k.form(
      cut,
      clothFill(k, "jacket", NAVY, [48, 128, 152, 152]),
      (side === "front" ? [-0.8, 0.8] : [0.42, 0.72])
        .map((u, i) =>
          fold(k, `j${i}`, on.down(u, 142, 172), 8, NAVY, { depth: 0.6 }),
        )
        .join("") +
        (dir === "down" ? loafShoulders(k, NAVY) : "") +
        fading(k, "far", on.down(0.99, 120, 170), 14, NAVY.deep, 0.6, true) +
        STARS[dir]
          .map(([u, v]) => sewn(flat(star(3.6), "#ffffff"), on.spot(u, v)))
          .join("") +
        line(on.level(HEM + 0.4), GOLD, 3.2) +
        line(on.level(HEM - 1.6), NAVY.deep, 1) +
        (dir === "up" ? "" : shirt(on, OPEN[side])) +
        headShade(k, NAVY, SHADE),
      { outline },
    ) +
    ends +
    (dir === "up"
      ? ""
      : softBow(k, {
          cloth: RED,
          edge: RED.light,
          at: dir === "left" ? [82, 122] : [100, 123],
          size: dir === "left" ? 0.72 : 0.9,
          loops: dir === "left" ? [0.7, 0.95] : [1, 1],
        }))
  );
};
/** A cherry pie: its lattice, its crimped rim and the tin it was baked in. */
export const pie = (k: Kit) => {
  const top = "M-15.4 -1A15.4 7.4 0 1 1 15.4 -1A15.4 7.4 0 1 1 -15.4 -1Z";
  const lattice =
    "M-13 -8L4 7M-5 -10L12 5M-17 -4L-3 8M13 -8L-4 7M5 -10L-12 5M17 -4L3 8";
  return (
    path(
      "M-15.6 0H15.6L11.6 9.6Q0 13.6 -11.6 9.6Z",
      k.linear(
        "tin",
        [-14, 0, 14, 0],
        [
          [0, "#ffffff"],
          [0.4, "#b9c6d8"],
          [1, "#6f7d98"],
        ],
      ),
    ) +
    line("M-9 6.6L-7.6 11M-3 8L-2.6 12M3 8L2.6 12M9 6.6L7.6 11", "#6f7d98", 1) +
    k.form(
      top,
      k.radial(
        "filling",
        [-4, -4, 15],
        [
          [0, "#ff6a70"],
          [0.6, "#d11f3c"],
          [1, "#8a0f2a"],
        ],
      ),
      line(lattice, "#9a5a1e", 4) +
        line(lattice, "#f0b45c", 2.6) +
        line(top, "#9a5a1e", 6) +
        line(top, "#f0b45c", 4.4) +
        `<path d="${top}" fill="none" stroke="#fff0c0" stroke-width="2" stroke-dasharray="1.4 2.6" stroke-linecap="round"/>`,
    ) +
    path(
      star(5),
      "#ffd98a",
      ' stroke-width="1.5" transform="translate(0 -1.4)"',
    )
  );
};
