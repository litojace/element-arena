import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import type { Kit } from "../../types";
import { leaf } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#7a1d48";
/** A peony: ruffled petals laid close over one another round a small gold heart. */
const RUFFLED =
  "M0 2Q-9 -1 -10.4 -8.6Q-10.6 -13.4 -6.4 -13.6Q-4.4 -16.6 -1 -15Q2 -17.4 5 -14.6Q9.6 -14.6 10.4 -9.6Q10 -1 0 2Z";
const ring = (
  k: Kit,
  name: string,
  count: number,
  turn: number,
  size: number,
  colors: readonly [string, string],
) =>
  Array.from({ length: count }, (_, i) =>
    group(
      path(
        RUFFLED,
        k.radial(
          name,
          [0, 0, 16],
          [
            [0.15, colors[1]],
            [1, colors[0]],
          ],
        ),
        ` stroke="${INK}" stroke-width="${(1.7 / size).toFixed(2)}"`,
      ),
      `rotate(${turn + (360 / count) * i}) scale(${size})`,
    ),
  ).join("");
export const blossom = (k: Kit) =>
  stick(INK) +
  leaf(112, INK, { long: 25, wide: 6.4 }) +
  leaf(-104, INK, { long: 22, wide: 6 }) +
  ring(k, "peonya", 6, 0, 1.1, ["#a9d4fb", "#4b83d6"]) +
  ring(k, "peonyb", 5, 24, 0.8, ["#cfe8ff", "#6ea5ea"]) +
  ring(k, "peonyc", 4, 10, 0.5, ["#f1f9ff", "#9cc8f6"]) +
  dot(0, 0, 2.6, 2.6, "#ffd75e") +
  dot(-0.7, -0.7, 0.9, 0.9, "#fff4c4");
/** On the cloth: a fallen petal, and the smaller one after it. */
export const PRINT =
  group(flat(RUFFLED, "#f4faff"), "translate(-1 3) scale(.36)") +
  group(flat(RUFFLED, "#dcecff"), "translate(4.4 1.4) rotate(60) scale(.22)") +
  line("M-1 2.6V-0.6", "#8fb2e6", 0.8);
