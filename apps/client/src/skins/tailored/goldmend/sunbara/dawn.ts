import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { beads, gloss, goldLine, tile } from "../../vestment/porcelain";
import { wrap } from "./robe";
import { INK, ROSE, WARE } from "./ware";

/**
 * Stage III: the whole sunrise, fired in three glazes: arch over arch of dawn,
 * standing in two banks of cloud.
 */
const FOOT = 124;
const arch = (r: number) =>
  `M${100 - r} ${FOOT}V${FOOT - 22}A${r} ${r * 0.9} 0 0 1 ${100 + r} ${FOOT - 22}V${FOOT}`;
const BANDS = [
  { r: 90, color: ROSE.base, light: ROSE.light },
  { r: 77, color: WARE.glaze, light: "#fff3c0" },
  { r: 64, color: "#fff8e4", light: "#ffffff" },
];
const band = ({ r, color, light }: (typeof BANDS)[number]) =>
  line(arch(r), color, 13) +
  line(arch(r + 3), light, 2.4, 0.85) +
  goldLine(arch(r - 6.4), 2);
const BANK =
    "M112 146Q106 134 118 129Q117 117 130 116Q135 103 149 108Q160 97 172 107Q186 106 187 119Q202 122 200 136Q199 148 186 147Q176 155 165 148Q153 156 143 148Q128 156 112 146Z",
  CURLS =
    "M138 136Q132 127 141 123Q150 123 147 131M170 131Q164 121 174 117Q184 118 180 127M158 144Q152 138 159 134";
const bank = (k: Kit, name: string) =>
  tile(k, name, BANK, WARE, {
    span: [118, 106, 196, 150],
    rim: 1.6,
    inner:
      flat("M100 142Q150 128 204 138V160H100Z", WARE.glaze, 0.7) +
      line(CURLS, WARE.pool, 2, 0.8) +
      gloss("M124 124Q126 120 131 120", 2.4),
  });
const dawn = (k: Kit) =>
  // One ink edge round the three together.
  line(arch(96.6), INK, 3.4) +
  line(arch(77), INK, 42) +
  BANDS.map(band).join("") +
  goldLine(arch(96), 2.4) +
  beads(
    [-58, -30, 0, 30, 58].map((turn) => {
      const a = (turn * Math.PI) / 180;
      return [
        +(100 + Math.sin(a) * 77).toFixed(1),
        +(FOOT - 22 - Math.cos(a) * 77 * 0.9).toFixed(1),
      ] as const;
    }),
    2.6,
  ) +
  bank(k, "br") +
  mirrored(bank(k, "bl"));
export const back =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? (stage < 3
          ? ""
          : group(dawn(k), "translate(122 0) scale(.5 1) translate(-100 0)")) +
        wrap(k)
      : stage < 3
        ? ""
        : fromBehindToo(dir, dawn(k));
