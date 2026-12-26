import { flat, group, line } from "../../../../champion-redesign/kit";
import { heldUp } from "../../../free-paw";
import type { Kit, Piece, TailorView } from "../../types";
import { gloss, goldLine, goldwork, tile } from "../../vestment/porcelain";
import { pearl, WARE } from "./ware";

/**
 * Its sacred thing: the Tide Ewer, a conch of celadon with a gold lip and
 * handle, that has never run dry. It is always pouring a little.
 */
const CONCH =
    "M-15 -13Q-8 -22 4 -21Q18 -19 19 -6Q19 6 9 14Q2 20 -2 27Q-7 17 -11 10Q-19 0 -15 -13Z",
  WHORL =
    "M3 -21Q5 -29 12 -30Q14 -36 19 -38Q19 -31 22 -28Q25 -20 18.6 -9Q13 -18 3 -21Z",
  MOUTH = "M-15 -13Q-10 -17 -5 -13Q-1 -4 -5 6Q-7 10 -11 10Q-19 0 -15 -13Z";
const STREAM = [
  "M-15 -8Q-27 -7 -28 10Q-28.6 21 -31 27Q-37 30 -34 33.4Q-28 36.4 -23.6 34.6Q-17 36.6 -13.6 33Q-12 30 -17 27.4Q-21.6 20 -20.6 10Q-19 -1 -11 -1Z",
  "M-16 -6Q-24.6 -4 -25.4 10Q-26 20 -26 29",
] as const;
const water = (k: Kit) =>
  k.form(
    STREAM[0],
    k.linear(
      "run",
      [0, -8, 0, 34],
      [
        [0, "#f2fffb"],
        [0.6, "#9fe6d8"],
        [1, "#62c4be"],
      ],
    ),
    line(STREAM[1], "#ffffff", 1.6, 0.9),
  ) +
  // Where it breaks: drops thrown up.
  flat(
    "M-37 28Q-40 24 -38.4 21Q-35 24 -35.4 28ZM-12 27Q-10 22 -7 21Q-7 26 -10 28Z",
    "#d6fff4",
  );
const conch = (k: Kit, stage: number) =>
  tile(k, "whorl", WHORL, WARE, {
    span: [6, -34, 22, -12],
    rim: 1.2,
    inner: line("M10 -29Q17 -29 23 -24M6 -23Q16 -23 22 -15", WARE.glaze, 2.6),
  }) +
  tile(k, "conch", CONCH, WARE, {
    span: [-14, -18, 16, 16],
    rim: 1.3,
    inner:
      flat(
        "M-4 -26Q10 -14 6 18L24 20V-26Z",
        k.linear(
          "cg",
          [2, -16, 18, 8],
          [
            [0, "#a6e0cb"],
            [0.5, WARE.glaze],
            [1, WARE.pool],
          ],
        ),
      ) +
      line("M2 -20Q12 -8 5 13M9 -20Q18 -8 11 9", WARE.pool, 1.4, 0.7) +
      gloss("M9 -14Q13 -8 12 -2", 1.7),
  }) +
  k.form(
    MOUTH,
    "#8fd8c4",
    flat("M-13 -8Q-8 -11 -6 -7Q-4 1 -8 6Q-14 2 -13 -8Z", WARE.pool, 0.75),
    {
      kind: "lobe",
    },
  ) +
  goldLine(MOUTH, 2.2) +
  goldwork(
    k,
    "handle",
    "M16 -14Q29 -12 27 2Q25 13 11 14L10 9.6Q21 8 22.4 0Q23 -8 15 -9.6Z",
    [12, -12, 28, 12],
  ) +
  (stage < 2 ? "" : pearl(k, "tip", 19, -38, 2 + stage * 0.4));

/** Its arms are drawn as from the front from behind too (TailorView.armsDir). */
const HELD = {
  down: { at: "translate(41 143)" },
  left: { at: "translate(49 149)" },
} as const;
const SIZE = { down: [1, 1.08, 1.16], left: [0.76, 0.8, 0.84] } as const;
export const ewer =
  ({ armsDir, stage }: TailorView): Piece =>
  (k) => {
    const view = armsDir === "left" ? "left" : "down",
      { at } = HELD[view],
      size = SIZE[view][stage - 1];
    return heldUp(group(water(k) + conch(k, stage), `${at} scale(${size})`));
  };
