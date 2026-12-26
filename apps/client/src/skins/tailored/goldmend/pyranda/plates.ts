import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import {
  beads,
  gloss,
  goldLine,
  goldRod,
  tile,
} from "../../vestment/porcelain";
import { HEARTH_FIRE, INK, WARE } from "./ware";

/**
 * Stage III: the good plates, fanned out behind it on gold ribs as on a
 * dresser, each painted with something of autumn.
 */
const ring = (r: number) =>
  `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
const LEAF =
    "M0 12L-1 5L-8 7L-6 3L-12 -1L-7 -3L-8 -9L-3 -6L0 -13L3 -6L8 -9L7 -3L12 -1L6 3L8 7L1 5Z",
  NUT = "M0 -11Q12 -5 12 3Q9 9 0 9Q-9 9 -12 3Q-12 -5 0 -11Z";
const PAINTED = [
  flat(LEAF, WARE.glaze) +
    line(LEAF, WARE.pool, 1.4) +
    line("M0 9V-8", WARE.pool, 1.2),
  flat(HEARTH_FIRE, WARE.glaze) + line(HEARTH_FIRE, WARE.pool, 1.4),
  flat(NUT, WARE.glaze) +
    flat("M-11 4Q0 -2 11 4Q8 8.4 0 8.4Q-8 8.4 -11 4Z", WARE.light) +
    line(NUT, WARE.pool, 1.4),
];
const plate = (
  k: Kit,
  name: string,
  [x, y]: readonly [number, number],
  r: number,
  motif: string,
) =>
  group(
    tile(k, name, ring(r), WARE, {
      span: [-r * 0.7, -r * 0.8, r * 0.7, r * 0.8],
      rim: 1.7,
      inner:
        line(ring(r * 0.86), WARE.glaze, r * 0.26) +
        goldLine(ring(r * 0.68), 1.1) +
        group(motif, `scale(${(r / 26).toFixed(2)})`) +
        gloss(
          `M${(-r * 0.74).toFixed(1)} ${(-r * 0.3).toFixed(1)}Q${(-r * 0.6).toFixed(1)} ${(-r * 0.66).toFixed(1)} ${(-r * 0.22).toFixed(1)} ${(-r * 0.8).toFixed(1)}`,
          2.4,
        ),
    }),
    `translate(${x} ${y})`,
  );
const HUB = [100, 92] as const;
/** One side of the fan, the lowest plate in front. */
const FAN = [
  { at: [150, 26], r: 21 },
  { at: [179, 63], r: 22 },
  { at: [180, 107], r: 21 },
] as const;
const side = (k: Kit, way: string) =>
  FAN.map(({ at }) =>
    goldRod(`M${HUB.join(" ")}L${at.join(" ")}`, INK, 4.4),
  ).join("") +
  FAN.map(({ at, r }, i) => plate(k, `${way}${i}`, at, r, PAINTED[i])).join("");
const fan = (k: Kit) =>
  side(k, "pr") +
  mirrored(side(k, "pl")) +
  plate(k, "hub", HUB, 27, PAINTED[1]) +
  beads(
    [
      [165, 43],
      [184, 85],
      [35, 43],
      [16, 85],
    ],
    2.4,
  );
export const plates =
  ({ dir }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? group(fan(k), "translate(122 0) scale(.42 1) translate(-100 0)")
      : fromBehindToo(dir, fan(k));
