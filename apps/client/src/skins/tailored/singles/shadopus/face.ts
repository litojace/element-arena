import { mixHex } from "../../../../champion-markings";
import { smiling } from "../../../../art/mouths";
import { line } from "../../../../champion-redesign/kit";
import { furOf, headFrom } from "../../../../champion-redesign/plush/base";
import { MANTLE } from "../../../../champion-redesign/plush/shadopus";
import { blush } from "../../../../champion-redesign/plush/soft";
import type { Palette } from "../../../../creature-palette";
import type { Kit } from "../../types";

/**
 * Its head without the mask, which is drawn on the same layer: the hood leaves
 * the face open, and here the eyes are seen as they are.
 */
export const bareFace = (k: Kit, dir: "down" | "left", p: Palette) => {
  const side = dir === "left";
  return (
    headFrom(
      k,
      furOf({ ...p, mid: mixHex(p.mid, p.light, 0.3) }, 0.3),
      side ? MANTLE.side : MANTLE.front,
      [side ? 82 : 100, 90],
      blush(
        k,
        side
          ? [[92, 110]]
          : [
              [70, 110],
              [130, 110],
            ],
        p.glow,
        [9, 5.4],
      ),
    ) +
    smiling(
      line(
        side ? "M62 110.6Q69 116 77 109.6" : "M91 110Q99 117 109 108.4",
        p.dark,
        2.5,
      ),
      [side ? 69.4 : 100, 112, 8.6],
      p.dark,
    )
  );
};
