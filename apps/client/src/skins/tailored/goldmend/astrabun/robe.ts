import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { hem } from "../../folds";
import type { Kit, Piece, TailorView } from "../../types";
import { goldCollar, heartOf } from "../../vestment/mantle";
import { gloss, goldLine, goldwork, tile } from "../../vestment/porcelain";
import { pleatedRobe } from "../../vestment/robe";
import { constellation, spark } from "../../vestment/stars";
import { stone } from "../../vestment/stone";
import { DUSK, MOONCLOTH, SKY, WARE } from "./ware";

/**
 * It wears its map. A long roll of night-blue silk lies over the shoulders
 * like a stole; its two gold rollers hang in front, and behind is the piece of
 * sky that was always drawn on its back.
 */
const STOLE = {
  /** Longer from Stage II. */
  down: (foot: number) =>
    `M112 113Q128 114 135 124L132 ${foot}H112L113 130Q113 120 106 118Z`,
  left: "M84 113Q104 121 122 113Q132 120 134 134L132 156H106L104 134Q94 131 80 127Z",
};
const ROLL = "M-14 -4.4Q-15.6 0 -14 4.4H14Q15.6 0 14 -4.4Z";
/** A roller, the rest of the map still on it; its middle at (0, 0). */
const roller = (k: Kit, name: string, half = 1) =>
  group(
    goldwork(k, `${name}a`, "M-19 -2.4H19V2.4H-19Z", [-19, -2, 19, 2]) +
      goldwork(
        k,
        `${name}b`,
        "M-21 0A3.4 3.8 0 1 1 -14.2 0A3.4 3.8 0 1 1 -21 0Z",
        [-21, -3, -14, 3],
      ) +
      goldwork(
        k,
        `${name}c`,
        "M14.2 0A3.4 3.8 0 1 1 21 0A3.4 3.8 0 1 1 14.2 0Z",
        [14, -3, 21, 3],
      ) +
      tile(k, name, ROLL, WARE, {
        span: [0, -4, 0, 5],
        rim: 0.9,
        inner:
          flat("M-14 .6H14V5H-14Z", WARE.glaze, 0.5) +
          gloss("M-11 -1.6H4", 1.5),
      }),
    `scale(${half} 1)`,
  );
const band = (k: Kit, name: string, d: string) =>
  k.form(
    d,
    k.linear(
      name,
      [108, 114, 134, 156],
      [
        [0, SKY.white],
        [1, SKY.shade],
      ],
    ),
    goldLine(d, 2.6),
  );
const MAP = {
  small:
    "M72 113Q100 123 128 113Q140 117 144 127L139 153Q100 163 61 153L56 127Q60 117 72 113Z",
  large:
    "M72 113Q100 123 128 113Q142 117 147 127L143 164Q100 175 57 164L53 127Q58 117 72 113Z",
};
/** Its own five stars (plush/astrabun.ts), and from Stage II all their names. */
const SKYLINE = [
  [80, 136, 3.4],
  [92, 143, 4.6],
  [105, 134, 3.6],
  [117, 143, 4.8],
  [123, 151, 3.4],
] as const;
const map = (k: Kit, stage: number) => {
  const large = stage > 1,
    d = large ? MAP.large : MAP.small;
  return (
    k.form(
      d,
      k.linear(
        "map",
        [58, 116, 138, 168],
        [
          [0, SKY.white],
          [1, SKY.shade],
        ],
      ),
      line(d, WARE.white, 9) +
        goldLine(d, 2.4) +
        constellation(SKYLINE) +
        spark(70, 145, 1.8) +
        spark(104, 151, 1.8) +
        spark(130, 134, 1.8),
    ) +
    group(
      roller(k, "foot", large ? 2.05 : 1.95),
      `translate(100 ${large ? 169 : 157.4})`,
    )
  );
};
const HEMS = {
  down: "M81.4 158L100 167L118.6 158",
  up: "",
  left: "M71 158L83 165L95 158",
};
const PLACKET = {
  down: "M88 112H112L118.6 158L100 167L81.4 158Z",
  left: "M75 116L92 114L95 158L83 165L71 158Q72 136 75 116Z",
};
export const robe =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    pleatedRobe(k, dir, MOONCLOTH, WARE.glaze) +
    (dir === "up"
      ? map(k, stage)
      : k.form(
          PLACKET[dir],
          clothFill(k, "placket", DUSK, [80, 118, 120, 160]),
          hem(HEMS[dir], DUSK, WARE.glaze, WARE.light, 4) +
            goldLine(PLACKET[dir], 2.4) +
            (dir === "down"
              ? spark(100, 145, 5) + spark(94, 155, 2) + spark(107, 153, 2.4)
              : spark(83, 146, 4)),
        ));

export const stole =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    if (dir === "up") return "";
    if (dir === "left")
      return (
        k.form(
          STOLE.left,
          k.linear(
            "stole",
            [84, 114, 132, 156],
            [
              [0, SKY.white],
              [1, SKY.shade],
            ],
          ),
          goldLine(STOLE.left, 2.6) +
            constellation([
              [112, 126, 2.6],
              [122, 133, 3.6],
              [116, 143, 2.6],
            ]),
        ) + group(roller(k, "rn", 0.8), "translate(119 157)")
      );
    const foot = stage > 1 ? 161 : 155;
    const one = (name: string) =>
      band(k, name, STOLE.down(foot)) +
      constellation([
        [120, 124, 2.4],
        [126, 133, 3.4],
        [119, 143, 2.6],
      ]) +
      group(roller(k, `${name}r`, 0.68), `translate(122 ${foot})`);
    return one("sr") + mirrored(one("sl"));
  };
export const collar =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    goldCollar(k, dir, WARE) +
    (dir === "up"
      ? ""
      : stone(k, "heart", WARE, heartOf(dir), 4.4 + stage * 0.5));
