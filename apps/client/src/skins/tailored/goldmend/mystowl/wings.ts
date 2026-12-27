import { mixHex } from "../../../../champion-markings";
import { flat, line } from "../../../../champion-redesign/kit";
import { onTheWing } from "../../../carry-strap";
import { paired } from "../../pair";
import type { Kit, TailoredLayer, TailorView } from "../../types";
import { fringe, type Fringe } from "../../vestment/feathers";
import { gloss, tile } from "../../vestment/porcelain";
import { constellation } from "../../vestment/stars";
import { WARE } from "./ware";

/**
 * Its own wings in enamel: the outline of each kept, the sky on it a chart in
 * gold, and porcelain feathers behind it, longer at each stage.
 */
const WING = {
  open: "M116 116Q146 116 156 140Q163 156 159 167Q152 171 147 164Q142 173 134 167Q127 172 120 162Z",
  folded:
    "M97 124Q112 115 126 128Q137 142 160 158Q164 164 156 167Q146 171 136 169Q112 170 100 154Q90 137 97 124Z",
};
/** How far the ware was dipped in its glaze. */
const DIP = {
  open: "M108 138Q118 130 126 134Q134 126 142 131Q152 126 170 134V180H108Z",
  folded: "M88 146Q100 134 110 139Q118 131 128 138Q142 136 170 146V180H88Z",
};
const CHART = {
  open: [
    [131, 140, 2.8],
    [145, 138, 4],
    [139, 149, 3],
    [150, 156, 3.8],
    [137, 160, 2.8],
  ],
  folded: [
    [108, 145, 3],
    [122, 144, 4.2],
    [118, 156, 2.8],
    [133, 154, 3.8],
    [147, 162, 2.8],
  ],
} as const;
const FRINGE: Record<"open" | "folded", readonly Fringe[]> = {
  open: [
    { joint: [122, 126], turns: [-30, -46, -62], long: 48 },
    { joint: [122, 126], turns: [-26, -42, -58, -74, -90], long: 58 },
    {
      joint: [122, 126],
      turns: [-44, -58, -72, -86, -100, -114, -128],
      long: 74,
    },
  ],
  folded: [
    { joint: [112, 134], turns: [-42, -54, -66], long: 56 },
    { joint: [112, 134], turns: [-48, -60, -72, -84], long: 62 },
    { joint: [112, 134], turns: [-56, -68, -80, -92, -104], long: 74 },
  ],
};
const wing = (k: Kit, name: string, { dir, stage }: TailorView) => {
  const how = dir === "left" ? "folded" : "open",
    d = WING[how];
  return (
    fringe(k, name, WARE, FRINGE[how][stage - 1]) +
    tile(k, `${name}w`, d, WARE, {
      span: [112, 118, 154, 170],
      rim: 1.8,
      inner:
        flat(
          DIP[how],
          k.linear(
            `${name}dip`,
            [0, 126, 0, 170],
            [
              [0, mixHex(WARE.glaze, "#ffffff", 0.2)],
              [0.4, WARE.glaze],
              [1, WARE.pool],
            ],
          ),
        ) +
        line(DIP[how], "#f2c452", 1.4) +
        constellation(CHART[how]) +
        gloss(
          how === "open"
            ? "M128 121Q142 122 149 133"
            : "M103 127Q112 122 120 129",
          2,
          0.8,
        ),
    })
  );
};
export const wings = (view: TailorView): TailoredLayer => ({
  keep: "",
  over: (k) =>
    onTheWing(paired(view.dir, wing(k, "f", view), wing(k, "g", view))),
});
