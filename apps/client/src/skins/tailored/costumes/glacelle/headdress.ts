import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold } from "../../folds";
import { coinRow } from "../../props/silver";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import { HEMP, STITCH, stitchedBand } from "./hemp";

/**
 * What a Black H'Mông woman winds round her hair: a long strip of polished
 * indigo hemp, turn upon turn. Seen a little from below, as this head is,
 * every turn bows up in the middle.
 */
/** A row of coins hung from the lower edge of a band. */
const coins = (points: readonly Pt[], r: number) =>
  coinRow(
    points.map(([x, y]): Pt => [x, y + r + 0.6]),
    r,
  );
const edgesOf = (side: boolean) => (side ? [60, 136] : [61, 139]);

/** One turn of the strip: laid from its lower end on one side up across the brow. */
const turn = (
  k: Kit,
  name: string,
  under: readonly [Pt, Pt, Pt],
  over: readonly [Pt, Pt, Pt],
) => {
  const q = ([a, b, c]: readonly [Pt, Pt, Pt], join: "M" | "L") =>
    `${join}${a.join(" ")}Q${b.join(" ")} ${c.join(" ")}`;
  const back: [Pt, Pt, Pt] = [over[2], over[1], over[0]];
  const middle = under.map(([x, y], i): Pt => [
    (x + over[i][0]) / 2,
    (y + over[i][1]) / 2,
  ]);
  return k.form(
    `${q(under, "M")}${q(back, "L")}Z`,
    clothFill(k, name, HEMP, [
      over[1][0] - 8,
      over[1][1] - 4,
      under[1][0] + 8,
      under[1][1] + 6,
    ]),
    fading(
      k,
      `${name}s`,
      [under[0], under[1], under[2]],
      7,
      HEMP.deep,
      0.85,
      true,
    ) + line(smooth(middle, false), HEMP.light, 1.2, 0.6),
  );
};
/** The end of the strip, from behind: tucked in and left to hang. */
const stripEnd: Piece = (k) =>
  k.form(
    "M119 64Q129 70 131.4 82Q132 94 128 105L118.6 102.6Q121 92 119 83Q117 74 111.6 70Z",
    clothFill(k, "end", HEMP, [116, 72, 133, 78]),
    fold(
      k,
      "e0",
      [
        [117, 68],
        [125, 82],
        [123.4, 104],
      ],
      5,
      HEMP,
    ) +
      line("M118 99L129.6 101.6", STITCH.red, 3) +
      line("M118.6 96.4L130.2 99M117.6 101.6L129 104.2", STITCH.yellow, 1),
  );
/** Wound low in crossing turns, the last one stitched, coins along the brow. */
const wound = (dir: TailorView["dir"]) => (k: Kit) => {
  const side = dir === "left",
    [l, r] = edgesOf(side),
    mid = (l + r) / 2;
  const on = drape([
    [60, l + 3, r - 3, -8],
    [76, l, r, -8],
    [82, l - 0.4, r + 0.4, -8],
  ]);
  // Each runs on past the dome's edge, which cuts it off.
  const turns =
    turn(
      k,
      "t1",
      [
        [r + 6, 62],
        [r - 26, 40],
        [l + 4, 54],
      ],
      [
        [r + 2, 48],
        [r - 34, 27],
        [l + 2, 40],
      ],
    ) +
    turn(
      k,
      "t2",
      [
        [l - 6, 70],
        [l + 26, 42],
        [r + 4, 58],
      ],
      [
        [l - 6, 56],
        [l + 26, 32],
        [r + 2, 47],
      ],
    ) +
    turn(
      k,
      "t3",
      [
        [r + 6, 82],
        [mid + 4, 56],
        [l - 6, 80],
      ],
      [
        [r + 6, 62],
        [mid + 10, 45],
        [l - 6, 64],
      ],
    );
  return (
    k.form(
      `M${l} 73Q${l} 65 ${l + 4} 58Q${l + 9} 46 ${mid - 16} 40Q${mid} 34.4 ${mid + 16} 40Q${r - 9} 46 ${r - 4} 58Q${r} 65 ${r} 73Q${mid} 62 ${l} 73Z`,
      clothFill(k, "crown", HEMP, [l + 14, 40, r - 10, 62]),
      turns,
    ) +
    k.form(
      on.band(68.6, 78),
      STITCH.red,
      stitchedBand(on, 68.8, 8.8, { count: 13 }) +
        fading(
          k,
          "sfar",
          [
            [r + 3, 60],
            [r + 3, 90],
          ],
          -26,
          HEMP.deep,
          0.5,
          true,
        ),
    ) +
    (dir === "up"
      ? ""
      : coins(
          on.along(78, side ? -0.8 : -0.72, side ? 0.5 : 0.72, side ? 6 : 7),
          2.5,
        ))
  );
};

/** What sits on the crest, and what hangs from it on the head. */
export const turban = (
  dir: TailorView["dir"],
): Pick<TailoredLayers, "head" | "flame"> => ({
  ...(dir === "up" && { head: { over: stripEnd } }),
  flame: { over: wound(dir) },
});
