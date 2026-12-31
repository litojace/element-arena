import { group, mirrored } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, TailorView } from "../../types";
import { goldLine } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { goldFlake, LACE, laceFlake, SNOW, WARE } from "./ware";

/**
 * Tied behind it: a bow of snow-blue silk over a wider one of lace, a crystal
 * of gold on the knot, two ends cut like swallow tails.
 */
const LOOP =
    "M98 141Q108 124 127 125Q142 128 139 143Q134 156 118 154Q104 151 98 141Z",
  LACE_LOOP =
    "M98 141Q110 120 131 120Q138 121 139 126Q146 127 146 134Q150 139 146 145Q146 152 139 153Q136 160 128 158Q110 157 98 141Z",
  END = "M99 142Q112 150 121 172L112 169L108 178Q99 162 97 145Z";
const half = (k: Kit, name: string) =>
  k.form(
    LACE_LOOP,
    clothFill(k, `${name}l`, LACE, [102, 122, 144, 156]),
    laceFlake(140, 141, 5, "#7f9dd0"),
  ) +
  k.form(
    END,
    clothFill(k, `${name}e`, SNOW, [98, 146, 120, 172]),
    goldLine(END, 1.8),
  ) +
  k.form(
    LOOP,
    clothFill(k, `${name}s`, SNOW, [102, 126, 138, 152]),
    fold(
      k,
      `${name}f`,
      [
        [101, 141],
        [115, 137],
        [132, 134],
      ],
      8,
      SNOW,
      { depth: 0.9 },
    ) +
      laceFlake(126, 141, 6) +
      goldLine(LOOP, 1.8),
  );
/** From behind the whole bow; in profile its near loop, behind the body. */
export const bow = (k: Kit, dir: TailorView["dir"]) =>
  dir === "left"
    ? group(half(k, "bn"), "translate(118 0) scale(.72 1) translate(-98 0)")
    : half(k, "br") +
      mirrored(half(k, "bl")) +
      group(
        goldFlake(12.6, 2.4) + stone(k, "knot", WARE, [0, 0], 4.6),
        "translate(100 142)",
      );
