import { line, smooth, type Pt } from "../../../../champion-redesign/kit";
import { drape } from "../../drape";
import { clothFill } from "../../fabric";
import { fading, fold } from "../../folds";
import { coinRow, pompom, SILVER, SILVER_DARK } from "../../props/silver";
import type { Kit, Piece, TailoredLayers, TailorView } from "../../types";
import { HEMP, STITCH, stitchedBand } from "./hemp";

/**
 * What a Black H'Mông woman winds round her hair: a long strip of polished
 * indigo hemp, turn upon turn; and over it, for a feast, the stiff round cap.
 * Seen a little from below, as this head is, every turn bows up in the middle.
 */
const RED = ["#ff9a80", "#e8322a", "#8d1620"] as const,
  YELLOW = ["#fff2b0", "#ffd84a", "#b9801c"] as const,
  GREEN = ["#a4e0a0", "#3fa04f", "#1b5a34"] as const;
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

/** Wool balls on a silver chain, hung from the cap at each temple. */
const templeWool =
  (dir: TailorView["dir"]): Piece =>
  (k) => {
    const strand = (x: number, way: 1 | -1, name: string) =>
      line(`M${x} 76Q${x + way * 4} 90 ${x + way * 2} 106`, SILVER_DARK, 2.4) +
      `<path d="M${x} 76Q${x + way * 4} 90 ${x + way * 2} 106" fill="none" stroke="${SILVER}" stroke-width="1.3" stroke-dasharray="1.6 1.2"/>` +
      pompom(k, `${name}1`, [x + way * 2.6, 86], 4.4, YELLOW) +
      pompom(k, `${name}2`, [x + way * 3.4, 95.6], 4.4, GREEN) +
      pompom(k, `${name}3`, [x + way * 2, 107], 6, RED);
    const [l, r] = edgesOf(false);
    return dir === "left"
      ? strand(118, 1, "s")
      : strand(l - 1, -1, "l") + strand(r + 1, 1, "r");
  };
/** A stiff round cap set low between the horns: two stitched rounds, coins, wool at the temples. */
const stiffCap = (dir: TailorView["dir"]) => (k: Kit) => {
  const side = dir === "left",
    [l, r] = edgesOf(side),
    mid = (l + r) / 2;
  const on = drape([
    [43, l + 9, r - 9, -7],
    [62, l + 3, r - 3, -8],
    [82, l - 0.4, r + 0.4, -8],
  ]);
  const wall = on.band(44, 78);
  const beads = on.along(44.6, -0.92, 0.92, 9);
  return (
    // Its flat top, seen just over the front edge, and the wool ball on it.
    k.form(
      `M${l + 9} 43Q${mid} 25 ${r - 9} 43Q${mid} 47 ${l + 9} 43Z`,
      clothFill(k, "top", HEMP, [l + 14, 32, r - 14, 46]),
      fold(
        k,
        "topf",
        [
          [l + 16, 41],
          [mid, 33],
          [r - 16, 41],
        ],
        -5,
        HEMP,
      ),
    ) +
    pompom(k, "ball", [mid, 28.6], 6.4, RED) +
    k.form(
      wall,
      clothFill(k, "cap", HEMP, [l + 6, 46, r - 4, 68]),
      stitchedBand(on, 45, 7, { count: 11 }) +
        line(
          on
            .along(60, -0.9, 0.9, 19)
            .map(
              ([x, y], i) =>
                `${i ? "L" : "M"}${x.toFixed(1)} ${(y + (i % 2 ? 2.6 : -2.6)).toFixed(1)}`,
            )
            .join(""),
          "#b9d2f2",
          1.2,
          0.9,
        ) +
        line(on.level(55.4) + on.level(64.6), "#b9d2f2", 0.9, 0.7) +
        stitchedBand(on, 68, 9.6, { count: 13 }) +
        fading(
          k,
          "wfar",
          [
            [r - 4, 30],
            [r + 1, 56],
            [r + 2, 84],
          ],
          -30,
          HEMP.deep,
          0.62,
          true,
        ) +
        // The light on its near side fades both ways: felt has no hard gloss.
        [8, -8]
          .map((width) =>
            fading(
              k,
              `wlit${width > 0 ? "l" : "r"}`,
              [
                [l + 17, 40],
                [l + 14, 60],
                [l + 14, 82],
              ],
              width,
              HEMP.light,
              0.42,
              true,
            ),
          )
          .join(""),
    ) +
    coinRow(beads, 2.5) +
    coins(
      on.along(78, side ? -0.8 : -0.72, side ? 0.5 : 0.72, side ? 6 : 7),
      2.5,
    )
  );
};

/** A headdress: what sits on the crest, and what hangs from it on the head. */
export type Headdress = (
  dir: TailorView["dir"],
) => Pick<TailoredLayers, "head" | "flame">;
export const turban: Headdress = (dir) => ({
  ...(dir === "up" && { head: { over: stripEnd } }),
  flame: { over: wound(dir) },
});
export const feastCap: Headdress = (dir) => ({
  head: { over: templeWool(dir) },
  flame: { over: stiffCap(dir) },
});
