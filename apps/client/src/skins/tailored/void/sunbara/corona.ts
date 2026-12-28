import { group, line } from "../../../../champion-redesign/kit";
import { rune } from "../../armor/steel";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
import { cape } from "./armor";
import { flameBlade, INK, UMBRA } from "./eclipse";

/**
 * Stage III: the corona itself, forged. An arc of steel behind it with a flame
 * of a blade at each hour, so that it stands where the moon would.
 */
const MIDDLE = [100, 98] as const,
  RADIUS = 73;
const BLADES = [
  { turn: -112, long: 30 },
  { turn: -90, long: 27 },
  { turn: -68, long: 35 },
  { turn: -46, long: 45 },
  { turn: -24, long: 26 },
  { turn: 24, long: 26 },
  { turn: 46, long: 45 },
  { turn: 68, long: 35 },
  { turn: 90, long: 27 },
  { turn: 112, long: 30 },
];
const on = (turn: number, r: number) => {
  const a = (turn * Math.PI) / 180;
  return [
    +(MIDDLE[0] + Math.sin(a) * r).toFixed(1),
    +(MIDDLE[1] - Math.cos(a) * r).toFixed(1),
  ] as const;
};
const ARC = `M${on(-124, RADIUS).join(" ")}A${RADIUS} ${RADIUS} 0 1 1 ${on(124, RADIUS).join(" ")}`;
const ring = (k: Kit) =>
  BLADES.map(({ turn, long }, i) =>
    flameBlade(k, `co${i}`, { at: on(turn, RADIUS), turn, long, half: 8 }),
  ).join("") +
  line(ARC, INK, 15) +
  line(
    ARC,
    k.linear(
      "arc",
      [44, 44, 156, 140],
      [
        [0, UMBRA.edge],
        [0.25, UMBRA.light],
        [0.6, UMBRA.base],
        [1, UMBRA.deep],
      ],
    ),
    11,
  ) +
  rune(UMBRA, ARC, 2.6);
export const back =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? (stage < 3
          ? ""
          : group(ring(k), "translate(122 0) scale(.5 1) translate(-100 0)")) +
        cape(k)
      : stage < 3
        ? ""
        : fromBehindToo(dir, ring(k));
