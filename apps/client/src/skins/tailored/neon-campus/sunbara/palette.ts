import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { slungProp } from "../../../modern-designs";
import type { Kit } from "../../types";
import { BEECH, INK, PAINTS } from "./cloth";
import { softLight } from "../props/soft-light";

/** A brush laid across it, its bristles loaded with paint. */
const brush = (k: Kit) =>
  softLight(k, [0, -36, 10], "#a8e4ff") +
  line("M0 0V-27", INK, 5) +
  line("M0 0V-27", "#8a4a2c", 2.8) +
  line("M0 -25V-31", INK, 6.4) +
  line("M0 -25V-31", "#dfe6ee", 4) +
  path(
    "M-3.4 -31Q-5 -36 0 -42Q5 -36 3.4 -31Z",
    PAINTS[4],
    ' stroke-width="1.7"',
  );
/** Where its paints are squeezed out, round the rim. */
const SPOTS = [
  [-14, 1.6],
  [-11.4, -6],
  [-4, -9.4],
  [4.4, -9],
  [11.6, -5],
] as const;
/** A painter's palette of beech round (0, 0). */
const palette = (k: Kit) =>
  k.form(
    "M-20 0Q-20 -14 0 -14.6Q20 -14 20.6 -1Q20 6 13 5.6Q7 5 6.6 9.4Q6 14.6 -3 14Q-20 13 -20 0Z",
    k.linear(
      "beech",
      [-16, -12, 14, 13],
      [
        [0, BEECH.lit],
        [0.55, BEECH.mid],
        [1, BEECH.deep],
      ],
    ),
    line("M-17 6Q-9 12 2 11.4M-8 1Q2 -3 14 0", BEECH.deep, 1, 0.5) +
      SPOTS.map(
        ([x, y], i) =>
          dot(x, y + 0.6, 3.8, 3.2, BEECH.deep) +
          dot(x, y, 3.4, 2.9, PAINTS[i]) +
          dot(x - 1, y - 1, 1, 0.7, "#ffffff", 0.9),
      ).join("") +
      dot(-4, 6.4, 3.6, 2.6, INK) +
      flat("M-7 5.6Q-4 3 -1 5.6Q-4 4.8 -7 5.6Z", BEECH.deep),
  ) + group(brush(k), "translate(-8 9) rotate(60) scale(0.85)");
export const heldPalette =
  (x: number, y: number, size: number) =>
  (k: Kit): string =>
    slungProp(
      "palette",
      group(palette(k), `translate(${x} ${y}) scale(${size})`),
    );
