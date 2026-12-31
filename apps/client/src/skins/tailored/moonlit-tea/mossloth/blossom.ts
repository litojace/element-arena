import { flat, group, path } from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { leaf } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#4d1625";
/**
 * A garden chrysanthemum seen from the side: petals curling in over one
 * another, out of a green cup. Never from above, which is a family's crest.
 */
const PETAL =
  "M0 0Q-5 -6 -4.4 -13.6Q-3 -19 0.6 -19.4Q4 -18 4.4 -12Q4.4 -5 0 0Z";
const petals = (
  k: Kit,
  name: string,
  leans: readonly number[],
  size: number,
  [deep, light]: readonly [string, string],
) =>
  leans
    .map((lean) =>
      group(
        path(
          PETAL,
          k.linear(
            name,
            [0, 0, 0, -18],
            [
              [0, deep],
              [1, light],
            ],
          ),
          ` stroke="${INK}" stroke-width="${(1.6 / size).toFixed(2)}"`,
        ),
        `rotate(${lean}) scale(${lean < 0 ? size : -size} ${size})`,
      ),
    )
    .join("");
const flower = (k: Kit) =>
  petals(k, "mumback", [-30, 30, 0], 1.08, ["#e8a93a", "#ffe9a0"]) +
  petals(k, "mummid", [-74, 74, -48, 48], 0.98, ["#f0b745", "#fff0b8"]) +
  petals(k, "mumfront", [-22, 22, 0], 0.76, ["#f6c65a", "#fffbe0"]) +
  path(
    "M-6.4 -2.6Q0 -5.6 6.4 -2.6Q5.4 5 0 6Q-5.4 5 -6.4 -2.6Z",
    "#5f9d55",
    ` stroke="${INK}" stroke-width="1.7"`,
  );
export const blossom = (k: Kit) =>
  stick(INK, "#6b4a2c") +
  leaf(124, INK, { long: 23, wide: 6.4, base: "#4f8f4a" }) +
  leaf(-116, INK, { long: 20, wide: 6, base: "#4f8f4a" }) +
  group(flower(k), "translate(-1 7) rotate(14)");
/** On the cloth: loose petals, steeping. */
const loose = (x: number, y: number, turn: number, color: string) =>
  group(
    flat("M0 4Q-2.4 0 -1.4 -3.4Q0 -4.6 1.4 -3.4Q2.4 0 0 4Z", color),
    `translate(${x} ${y}) rotate(${turn})`,
  );
export const PRINT =
  loose(-2.4, 0.6, -34, "#fff3bd") +
  loose(3.2, -0.6, 28, "#ffe08a") +
  loose(1, 4.4, 84, "#fff3bd");
