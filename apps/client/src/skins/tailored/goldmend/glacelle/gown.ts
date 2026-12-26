import {
  dot,
  flat,
  group,
  line,
  mirrored,
} from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold, hem } from "../../folds";
import { livingLight } from "../../glow";
import type { Kit, Piece, TailorView } from "../../types";
import { goldCollar } from "../../vestment/mantle";
import { petals, type Petal } from "../../vestment/petals";
import {
  beads,
  gloss,
  goldLine,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { bow } from "./bow";
import { crystal, goldFlake, INK, LACE, laceFlake, SNOW, WARE } from "./ware";

/**
 * A snowdrop turned down: petals of white ware in tiers round a body that ends
 * in a point, the lowest long and closing on it.
 */
interface Tier {
  y: number;
  spread: number;
  half: number;
  long: number;
  turns: readonly number[];
}
const TIERS: readonly Tier[] = [
  { y: 146, spread: 0.62, half: 7.4, long: 27, turns: [14, 5, -5, -14] },
  { y: 134, spread: 0.92, half: 8.6, long: 26, turns: [26, 13, 0, -13, -26] },
  { y: 123, spread: 1.06, half: 8.8, long: 23, turns: [34, 17, 0, -17, -34] },
];
const tier = (k: Kit, name: string, { y, spread, half, long, turns }: Tier) => {
  const row = turns.map((turn): Petal => ({
    at: [100 - turn * spread, y - Math.abs(turn) * 0.12],
    turn,
    half,
    long,
  }));
  return petals(
    k,
    name,
    WARE,
    row,
    ({ half: w, long: l }) =>
      flat(
        `M${-w * 1.3} ${l * 0.66}Q0 ${l * 0.5} ${w * 1.3} ${l * 0.66}V${l * 1.2}H${-w * 1.3}Z`,
        WARE.glaze,
        0.85,
      ) +
      line(`M0 ${l * 0.12}V${l * 0.6}`, WARE.shade, 1.3) +
      line(crystal(2.8), "#ffffff", 0.9).replace(
        "<path",
        `<path transform="translate(0 ${(l * 0.8).toFixed(1)})"`,
      ),
  );
};
const BODICE =
  "M75 112Q100 121 125 112Q134 124 131 140Q121 151 100 152Q79 151 69 140Q66 124 75 112Z";
/** The Winter Heart: rays of gold round the heart that lights it. */
const HEART =
  "M0 11.6Q-10.6 5 -8.8 -2Q-6 -7.6 0 -2.6Q6 -7.6 8.8 -2Q10.6 5 0 11.6Z";
const winterHeart = (k: Kit, stage: number) =>
  group(goldFlake(20 + stage, 3, 10), "") +
  dot(0, 0, 14, 14, INK) +
  dot(
    0,
    0,
    12.6,
    12.6,
    k.radial(
      "glass",
      [-3, -4, 18],
      [
        [0, "#ffffff"],
        [0.5, "#dcecff"],
        [1, WARE.glaze],
      ],
    ),
  ) +
  livingLight(
    dot(0, 0.6, 11, 10.6, "#ffd2a8", 0.55) +
      flat(
        HEART,
        k.radial(
          "heart",
          [-2, -1, 13],
          [
            [0, "#fff6e4"],
            [0.4, "#ffb27a"],
            [1, "#ef6a45"],
          ],
        ),
      ),
    "#ffb27a",
  ) +
  goldLine("M-13 0A13 13 0 1 1 13 0A13 13 0 1 1 -13 0Z", 2.6) +
  line("M-8 -6Q-5 -10 0 -10", "#ffffff", 1.8, 0.9);
/** From behind, the great snowflake of Stage III stands before its shoulders:
 * its collar goes with the gown, under it, and its epaulets don't show. */
const snowBefore = ({ dir, stage }: TailorView) => dir === "up" && stage > 2;
export const gown =
  (view: TailorView): Piece =>
  (k) => {
    const { dir, stage } = view;
    const art =
      TIERS.map((t, i) => tier(k, `t${i}`, t)).join("") +
      tile(k, "bodice", BODICE, WARE, {
        span: [74, 114, 126, 150],
        rim: 1.4,
        inner:
          line("M70 139Q80 149 100 150Q120 149 130 139", WARE.glaze, 5, 0.85) +
          gloss("M74 132Q72 124 78 117", 2),
      }) +
      (dir === "up"
        ? group(goldFlake(15, 2.6), "translate(100 135)") +
          beads([[100, 135]], 3)
        : "");
    if (dir === "up")
      return snowBefore(view)
        ? art + goldCollar(k, dir, WARE)
        : art + (stage < 2 ? bow(k, dir) : "");
    return dir === "left"
      ? group(art, "translate(6 0) scale(.94 1)") +
          group(winterHeart(k, stage), "translate(89 137) scale(.68 .9)")
      : art + group(winterHeart(k, stage), "translate(100 137)");
  };
export const collar =
  (view: TailorView): Piece =>
  (k) =>
    snowBefore(view) ? "" : goldCollar(k, view.dir, WARE);

/** A puffed sleeve of lace that the fin comes out of, bound in gold. */
export const puff: Piece = (k) =>
  k.form(
    "M124 117Q134 105 145 113Q153 128 147 146Q138 156 126 149Q119 132 124 117Z",
    clothFill(k, "puff", LACE, [124, 112, 150, 150]),
    fold(
      k,
      "pf",
      [
        [126, 124],
        [138, 126],
        [150, 124],
      ],
      7,
      LACE,
      { depth: 0.6 },
    ) +
      fold(
        k,
        "pg",
        [
          [125, 140],
          [137, 139],
          [149, 140],
        ],
        7,
        LACE,
        { depth: 0.6 },
      ) +
      laceFlake(136, 132, 5.4, "#7f9dd0"),
  ) +
  goldwork(
    k,
    "cuff",
    "M144 111Q153 127 146 148L150.6 150Q159 128 149 109Z",
    [146, 110, 156, 150],
  );

/** Epaulets of ice crystals from Stage II, longer at III. */
const SPIKES = [
  { turn: 152, half: 4.6, long: 18, at: [120, 117] },
  { turn: 176, half: 5, long: 23, at: [128, 116] },
  { turn: 206, half: 4.8, long: 21, at: [136, 119] },
] as const;
const epaulet = (k: Kit, name: string, stage: number) =>
  SPIKES.map(({ turn, half, long, at }, i) => {
    const l = long * (stage < 3 ? 0.9 : 1.24);
    return group(
      tile(
        k,
        `${name}${i}`,
        `M0 -2L${half} ${l * 0.3}L${half * 0.7} ${l * 0.8}L0 ${l}L${-half * 0.7} ${l * 0.8}L${-half} ${l * 0.3}Z`,
        WARE,
        {
          span: [half, 0, -half, l],
          rim: 1.1,
          inner:
            flat(
              `M0 -2L${half} ${l * 0.3}L${half * 0.7} ${l * 0.8}L0 ${l}Z`,
              WARE.glaze,
              0.8,
            ) + line(`M0 0V${l}`, "#ffffff", 1),
        },
      ),
      `translate(${at.join(" ")}) rotate(${turn})`,
    );
  }).join("") +
  goldwork(
    k,
    `${name}b`,
    "M114 118Q127 110 141 120L140 126Q127 117 115 124Z",
    [114, 114, 140, 124],
  );
export const epaulets =
  (view: TailorView): Piece =>
  (k) =>
    view.stage < 2 || snowBefore(view)
      ? ""
      : view.dir === "left"
        ? group(
            epaulet(k, "en", view.stage),
            "translate(134 131) rotate(84) scale(.8) translate(-128 -122)",
          )
        : epaulet(k, "er", view.stage) + mirrored(epaulet(k, "el", view.stage));

/** The train, from Stage II: lace over snow-blue silk, in a long point. */
const TRAIN = {
  round:
    "M76 118Q100 126 124 118Q140 136 150 157Q142 165 133 160Q129 172 119 167Q113 180 100 184Q87 180 81 167Q71 172 67 160Q58 165 50 157Q60 136 76 118Z",
  left: "M110 118Q123 115 129 121Q146 137 157 155Q152 164 143 160Q141 171 131 168Q126 176 117 172Q117 142 110 118Z",
};
const TRAIN_HEM = {
  round:
    "M150 157Q142 165 133 160Q129 172 119 167Q113 180 100 184Q87 180 81 167Q71 172 67 160Q58 165 50 157",
  left: "M157 155Q152 164 143 160Q141 171 131 168Q126 176 117 172",
};
const train = (k: Kit, dir: TailorView["dir"]) => {
  const cut = dir === "left" ? "left" : "round";
  return k.form(
    TRAIN[cut],
    clothFill(k, "train", SNOW, [60, 124, 144, 164]),
    (cut === "left"
      ? [
          [
            [121, 122],
            [131, 142],
            [134, 168],
          ],
          [
            [127, 122],
            [142, 140],
            [149, 158],
          ],
        ]
      : [70, 86, 114, 130].map((x) => [
          [100 + (x - 100) * 0.6, 122],
          [x, 144],
          [100 + (x - 100) * 1.2, 172],
        ])
    )
      .map((run, i) =>
        fold(k, `tr${i}`, run as [number, number][], 10, SNOW, { depth: 0.7 }),
      )
      .join("") +
      hem(TRAIN_HEM[cut], SNOW, "#ffffff", WARE.light, 5) +
      (cut === "left"
        ? laceFlake(139, 150, 6)
        : laceFlake(100, 163, 9) +
          laceFlake(74, 151, 6.4) +
          laceFlake(126, 151, 6.4)),
  );
};

/**
 * Stage III: the first snowflake there ever was, as tall as it is, standing
 * behind it: arms of white ware on a gold frame.
 */
const ARM =
  "M-5 -14L-7 -40L-22 -56L-19 -63L-6 -54L-6.6 -70L-15 -79L-11.6 -85L-4 -80L0 -106L4 -80L11.6 -85L15 -79L6.6 -70L6 -54L19 -63L22 -56L7 -40L5 -14Z";
const arm = (k: Kit, name: string) =>
  tile(k, name, ARM, WARE, {
    span: [-18, -90, 18, -20],
    rim: 1.8,
    inner:
      flat(
        "M-26 -110H26V-74Q0 -62 -26 -74Z",
        k.linear(
          `${name}d`,
          [0, -106, 0, -66],
          [
            [0, WARE.pool],
            [0.4, WARE.glaze],
            [1, "#cfe2fb"],
          ],
        ),
      ) + gloss("M-3 -24V-52", 2.4),
  });
/** Each arm: which way, how long. The four that show past it are the longest. */
const ARMS = [
  [180, 0.8],
  [0, 0.8],
  [120, 1.12],
  [-120, 1.12],
  [60, 1.16],
  [-60, 1.16],
] as const;
/** What the arms meet in: without it, two of them and the bare middle read as
 * a frown. A warm stone, as in the Winter Heart in front. */
const hub = (k: Kit) =>
  tile(k, "hub", "M0 -32L27.7 -16V16L0 32L-27.7 16V-16Z", WARE, {
    span: [-26, -28, 26, 28],
    rim: 2.4,
  }) +
  group(goldFlake(24, 3, 10), "") +
  dot(0, 0, 10.6, 10.6, INK) +
  dot(
    0,
    0,
    9,
    9,
    k.radial(
      "ember",
      [-2, -3, 11],
      [
        [0, "#fff6e4"],
        [0.45, "#ffb27a"],
        [1, "#ef6a45"],
      ],
    ),
  );
/** The rim that holds them, plain ware and glaze: in a match the skin's gold
 * halo (goldmend, skin-fx.ts) turns right over it, and two gold rings tangle. */
const RING = "M-74 0A74 74 0 1 1 74 0A74 74 0 1 1 -74 0Z";
const firstSnow = (k: Kit) =>
  // A disc of white ware, plain, that the arms are set on.
  dot(
    0,
    0,
    74,
    74,
    k.radial(
      "disc",
      [-16, -20, 92],
      [
        [0, "#ffffff"],
        [0.6, "#eaf2fc"],
        [1, WARE.shade],
      ],
    ),
  ) +
  line(RING, INK, 16) +
  line(RING, WARE.white, 13) +
  line(RING, WARE.glaze, 6) +
  ARMS.map(([turn, long], i) =>
    group(arm(k, `a${i}`), `rotate(${turn}) scale(1.3 ${long})`),
  ).join("") +
  hub(k);
export const back =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const flake =
      stage < 3
        ? ""
        : group(
            firstSnow(k),
            dir === "left"
              ? "translate(138 92) rotate(8) scale(.5 1)"
              : "translate(100 86)",
          );
    // The bow is under the great snowflake: from behind, only without it.
    const hung =
      (stage < 2 ? "" : train(k, dir)) +
      (dir === "left" || stage === 2 ? bow(k, dir) : "");
    return dir === "up" ? hung + flake : flake + hung;
  };
