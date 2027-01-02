import { dot, flat, group, line } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, Piece, TailorView } from "../../types";
import { goldCollar, heartOf } from "../../vestment/mantle";
import { gloss, goldLine, tile } from "../../vestment/porcelain";
import { silkPanel } from "../../vestment/robe";
import { stone } from "../../vestment/stone";
import {
  WRAITH_CUFF,
  wraithRobe,
  wraithSleeves,
  type WraithSleeve,
} from "../../wraith";
import { INK, MOONLIT, NIGHT, stars, WARE, waves } from "./ware";

const HEM = "M54 167Q100 182 146 167";
const TIDE = "M52 160q6 -6 11 0t11 0t11 0t11 0t11 0t11 0t11 0t11 0t11 0";
/** Its robe the night, a sea along the hem; the moon's road down the front. */
export const robe =
  ({ dir }: TailorView): Piece =>
  (k) =>
    wraithRobe(
      k,
      dir,
      NIGHT,
      stars([
        [70, 150, 3.6],
        [131, 148, 3.8],
        [78, 138, 2.6],
        [124, 136, 2.6],
      ]) +
        waves(TIDE) +
        line(HEM, MOONLIT.base, 10) +
        goldLine("M54 163Q100 177 146 163", 1.8),
    ) +
    silkPanel(
      k,
      dir,
      MOONLIT,
      goldLine("M-10 -2Q-7 9 0 9Q7 9 10 -2Q5 4 0 4Q-5 4 -10 -2Z", 1.6) +
        stars([[0, -6, 6]], "#4c5ccc"),
    );

/**
 * Round its shoulders, the month: a row of moons in porcelain from new to
 * full to new; a second month under it from Stage II.
 */
interface Phase {
  x: number;
  y: number;
  /** -1 a thin old moon, 0 full, 1 a thin new one. */
  age: number;
}
const MONTH: readonly Phase[] = [
  { x: 60, y: 126, age: -0.8 },
  { x: 74, y: 131, age: -0.45 },
  { x: 126, y: 131, age: 0.45 },
  { x: 140, y: 126, age: 0.8 },
  { x: 87, y: 134.6, age: -0.2 },
  { x: 113, y: 134.6, age: 0.2 },
  { x: 100, y: 136, age: 0 },
];
const moon = (k: Kit, name: string, { x, y, age }: Phase, r: number) => {
  const disc = `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`;
  return group(
    tile(k, name, disc, WARE, {
      span: [-r * 0.7, -r * 0.8, r * 0.7, r * 0.8],
      rim: 1.2,
      inner:
        gloss(
          `M${-r * 0.5} ${-r * 0.2}Q${-r * 0.4} ${-r * 0.56} 0 ${-r * 0.6}`,
        ) +
        (age
          ? dot(
              (Math.sign(age) - age) * -r * 1.9,
              0,
              r * 1.04,
              r * 1.1,
              WARE.pool,
            )
          : dot(r * 0.24, r * 0.26, r * 0.2, r * 0.17, WARE.shade) +
            dot(-r * 0.2, r * 0.36, r * 0.12, r * 0.1, WARE.shade)),
    }),
    `translate(${x} ${y})`,
  );
};
const month = (
  k: Kit,
  name: string,
  dir: TailorView["dir"],
  r: number,
  drop: number,
) =>
  MONTH.map((one, i) =>
    moon(
      k,
      `${name}${i}`,
      {
        ...one,
        x: dir === "left" ? 101 + (one.x - 100) * 0.74 : one.x,
        y: one.y + drop - Math.abs(one.x - 100) * 0.03,
      },
      r,
    ),
  ).join("");
const YOKE = {
  round:
    "M68 112Q100 124 132 112Q147 114 153 129Q146 137 128 138Q100 146 72 138Q54 137 47 129Q53 114 68 112Z",
  left: "M76 113Q100 124 124 113Q135 118 138 129Q132 137 122 138Q100 145 80 138Q68 136 65 129Q68 118 76 113Z",
};
export const mantle = (k: Kit, { dir, stage }: TailorView) => {
  const cut = YOKE[dir === "left" ? "left" : "round"];
  return (
    (stage < 2 ? "" : month(k, "lo", dir, 6.2, 11)) +
    tile(k, "yoke", cut, WARE, {
      span: [60, 112, 140, 142],
      rim: 1.4,
      colored: true,
      inner: gloss(
        dir === "left" ? "M75 119Q71 123 70 128" : "M62 118Q55 122 54 128",
      ),
    }) +
    month(k, "up", dir, 7.4, 0)
  );
};
export const collar =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    goldCollar(k, dir, WARE) +
    (dir === "up"
      ? ""
      : stone(k, "heart", WARE, heartOf(dir), 4.4 + stage * 0.5));

/** Wide moonlit sleeves with the night in the cuff. */
const sleeve: WraithSleeve = (k, cut) =>
  k.form(
    cut.cloth,
    clothFill(k, "sleeve", MOONLIT, [116, 120, 150, 156]),
    fold(
      k,
      "sf",
      [
        [122, 122],
        [136, 134],
        [138, 156],
      ],
      9,
      MOONLIT,
    ) +
      flat(WRAITH_CUFF, NIGHT.base) +
      goldLine("M126 148.8Q140 153.8 152 145.8", 1.8) +
      stars([[140, 155.4, 2.6]]),
    { outline: cut.edge },
  );
export const sleeves = (view: TailorView) => wraithSleeves(view, sleeve, INK);
