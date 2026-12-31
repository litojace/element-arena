import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { livingLight } from "../../glow";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { goldLine, goldRod, goldwork } from "../../vestment/porcelain";
import { cape } from "./coat";
import { INK, letter, WARE } from "./ware";

/**
 * The Daybreak Horn, coiled on its back with the bell over one shoulder. One
 * note of it and the sun gets up; there is light in the bell already.
 */
const TUBE =
  "M100 104A24 24 0 1 0 124 128Q124 112 138 104Q150 97 158 84M100 104Q116 104 128 97";
const BELL = "M149 90Q157 76 157 58Q168 52 180 60Q190 68 188 80Q172 84 160 98Z",
  MOUTH = "M157 58Q168 48 182 58Q193 68 188 80Q176 84 165 75Q155 66 157 58Z";
const horn = (k: Kit) =>
  goldRod(TUBE, INK, 9) +
  goldwork(k, "bell", BELL, [150, 62, 186, 90]) +
  line(MOUTH, INK, 5) +
  goldLine(MOUTH, 2.4) +
  livingLight(
    flat(
      MOUTH,
      k.radial(
        "dawn",
        [173, 67, 17],
        [
          [0, "#ffffff"],
          [0.45, WARE.light],
          [1, WARE.glaze],
        ],
      ),
    ),
    WARE.light,
  ) +
  // The cord it hangs by, and its tassel.
  line("M80 116Q90 136 112 140", INK, 5) +
  line("M80 116Q90 136 112 140", WARE.glaze, 2.8);

/** Stage III: wings of letters, every one it has still to bring. */
const FAN = [
  { reach: [86, 79, 72, 64, 60], turns: [212, 228, 244, 261, 279], size: 1.1 },
  { reach: [52, 47, 40], turns: [236, 258, 281], size: 0.9 },
] as const;
const JOINT = "translate(122 112)";
const letters = (k: Kit, name: string) =>
  group(
    FAN.map(({ reach, turns, size }, row) =>
      turns
        .map((turn, i) =>
          group(
            goldRod(`M0 8V${reach[i]! - 8}`, INK, 3) +
              group(
                letter(k, `${name}${row}${i}`),
                `translate(0 ${reach[i]}) rotate(90) scale(${size})`,
              ),
            `rotate(${turn})`,
          ),
        )
        .join(""),
    ).join(""),
    JOINT,
  );
export const back =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? (stage < 3
          ? ""
          : group(
              letters(k, "n"),
              "translate(120 0) scale(.6 1) translate(-122 0)",
            )) +
        group(horn(k), "translate(120 0) scale(.6 1) translate(-108 0)") +
        (stage > 1 ? cape(k) : "")
      : fromBehindToo(
          dir,
          (stage < 3 ? "" : letters(k, "r") + mirrored(letters(k, "l"))) +
            horn(k),
        );
