import {
  dot,
  flat,
  group,
  line,
  path,
} from "../../../../champion-redesign/kit";
import { leaf, printedBloom } from "../bloom";
import { stick } from "../hairpin";

export const INK = "#4f1324";
/** Osmanthus: tiny four-petal florets, crowded where two leaves meet the twig. */
const PETAL = "M0 0.6Q-3.6 -1 -3.2 -4Q-2 -6 0 -6Q2 -6 3.2 -4Q3.6 -1 0 0.6Z";
const floret = (x: number, y: number, turn: number, color: string) =>
  group(
    [0, 90, 180, 270]
      .map((a) =>
        group(
          path(PETAL, color, ` stroke="${INK}" stroke-width="1.3"`),
          `rotate(${a})`,
        ),
      )
      .join("") + dot(0, 0, 1.5, 1.5, "#fff0b0"),
    `translate(${x} ${y}) rotate(${turn})`,
  );
export const blossom = () =>
  stick(INK, "#6b4a2c") +
  leaf(62, INK, { long: 24, wide: 5.6, base: "#4f8f4a" }) +
  leaf(122, INK, { long: 22, wide: 5.4, base: "#5f9d55" }) +
  leaf(-104, INK, { long: 18, wide: 5, base: "#4f8f4a" }) +
  floret(-6, 5.4, 20, "#ef8a1d") +
  floret(6.4, 6, 50, "#f59a25") +
  floret(-6.4, -5.4, 60, "#f59a25") +
  floret(6, -5.8, 10, "#ffb53c") +
  floret(0, 0, 40, "#ffc24d");
/** On the cloth: two fallen florets. */
export const PRINT =
  group(printedBloom(PETAL, 4, "#ffc96b"), "translate(-1.4 1) scale(.66)") +
  group(
    printedBloom(PETAL, 4, "#f4a64a"),
    "translate(3.6 -3) rotate(40) scale(.42)",
  ) +
  flat("M-2 0.6H-0.8V1.6H-2Z", "#fff0c4") +
  line("M-5.4 4.6L-4.2 3.6", "#ffc96b", 1);
