import { group, line } from "../../../../champion-redesign/kit";
import type { Kit, Piece, TailorView } from "../../types";
import { goldCollar, heartOf } from "../../vestment/mantle";
import { goldLine, tile } from "../../vestment/porcelain";
import { pleatedRobe, silkPanel } from "../../vestment/robe";
import { stone } from "../../vestment/stone";
import { IVORY, MOSS, WARE } from "./ware";

/** The mountain that stands in the sea, as on the hem of an old court robe. */
const EMBLEM =
  goldLine("M-13 6L-6 -7L-1 0L5 -11L13 6", 2) +
  line("M-16 11q4 -5 8 0t8 0t8 0t8 0", "#ffffff", 2) +
  line("M-14 15.4q4 -4 8 0t8 0t8 0", WARE.light, 1.6);
export const robe =
  ({ dir }: TailorView): Piece =>
  (k) =>
    pleatedRobe(k, dir, IVORY, WARE.glaze) + silkPanel(k, dir, MOSS, EMBLEM);

/**
 * A cloud collar: heads of cloud in porcelain hung round the shoulders, each
 * curled in gold; a second row, glazed, under them from Stage II.
 */
const HEAD =
  "M-7 -4Q-17 -3 -16 6Q-14 13.6 -7 12Q-5.6 18.4 0 19.4Q5.6 18.4 7 12Q14 13.6 16 6Q17 -3 7 -4Z";
const CURLS =
  "M-6 4Q-12 5 -11.4 0.6Q-10 -2 -7 -.6M6 4Q12 5 11.4 .6Q10 -2 7 -.6M-6 4Q0 8 6 4";
const clouds = (
  k: Kit,
  name: string,
  row: readonly (readonly [number, number, number])[],
  colored: boolean,
) =>
  row
    .map(([x, y, turn], i) =>
      group(
        tile(k, `${name}${i}`, HEAD, WARE, {
          span: [-12, -4, 12, 18],
          rim: 1.3,
          colored,
          inner: colored ? "" : goldLine(CURLS, 1.2),
        }),
        `translate(${x} ${y}) rotate(${turn})`,
      ),
    )
    .join("");
const ROWS = {
  upper: [
    [66, 120, 52],
    [134, 120, -52],
    [80, 122, 22],
    [120, 122, -22],
    [100, 123, 0],
  ],
  lower: [
    [61, 128, 44],
    [139, 128, -44],
    [73, 131, 26],
    [127, 131, -26],
    [90, 132, 8],
    [110, 132, -8],
  ],
} as const;
const inProfile = (row: readonly (readonly [number, number, number])[]) =>
  row.map(
    ([x, y, turn]) => [100 + (x - 100) * 0.8, y + 1, turn * 0.8] as const,
  );
export const cloudCollar =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const seen =
      dir === "left"
        ? inProfile
        : (row: (typeof ROWS)["upper"] | (typeof ROWS)["lower"]) => row;
    return (
      (stage < 2 ? "" : clouds(k, "lo", seen(ROWS.lower), true)) +
      clouds(k, "up", seen(ROWS.upper), false)
    );
  };
export const collar =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    goldCollar(k, dir, WARE) +
    (dir === "up"
      ? ""
      : stone(k, "heart", WARE, heartOf(dir), 4.4 + stage * 0.5));
