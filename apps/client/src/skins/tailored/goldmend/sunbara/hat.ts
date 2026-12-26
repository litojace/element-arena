import { flat, group, line } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { fold, hem } from "../../folds";
import { woundCloth, type WoundBand } from "../../props/wound-cloth";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { halo, onHalo, type Halo } from "../../vestment/halo";
import { beads, gloss, goldLine, tile } from "../../vestment/porcelain";
import { stone } from "../../vestment/stone";
import { steam, yuzu } from "./sun";
import { INK, LINEN, ROSE, WARE } from "./ware";

/**
 * A bath towel wound round its head, a bowl set down on the towel, and the sun
 * coming up in the bowl as it does every morning.
 */
const TONES = { lit: "#ffffff", base: "#fff0d6", deep: "#c69a6a", ink: INK };
/** Wound to its own loaf of a head, as its New Year's turban is. */
const TOWEL: Record<TailorView["dir"], Omit<WoundBand, "turns" | "tones">> = {
  down: {
    outer: [
      [57, 80],
      [58, 66],
      [74, 53],
      [100, 49],
      [126, 53],
      [142, 66],
      [143, 80],
    ],
    // Low enough to cover the tufts on its brow.
    inner: [
      [56, 85.4],
      [65, 81],
      [80, 75.8],
      [100, 73.6],
      [120, 75.8],
      [135, 81],
      [144, 85.4],
    ],
    crossed: 3,
  },
  left: {
    outer: [
      [68, 66],
      [77, 54],
      [94, 49],
      [113, 50.6],
      [128, 62],
      [134.6, 78],
      [133, 91],
    ],
    inner: [
      [68, 68],
      [80, 72],
      [95, 70],
      [108, 73],
      [119, 80],
      [126.6, 88],
      [130, 94],
    ],
  },
  up: {
    outer: [
      [55, 78],
      [59, 64],
      [76, 53],
      [100, 50],
      [124, 53],
      [141, 64],
      [145, 78],
    ],
    inner: [
      [55, 80],
      [63, 85],
      [80, 89],
      [100, 90.4],
      [120, 89],
      [137, 85],
      [145, 80],
    ],
  },
};
/** The end of the towel, let down over the nape: striped, with a sun on it. */
const END: Partial<Record<TailorView["dir"], { cloth: string; hem: string }>> =
  {
    left: {
      cloth:
        "M113 74Q124 80 132 92L137.6 114Q130 119.6 121 116.6Q120 96 113 74Z",
      hem: "M137.6 114Q130 119.6 121 116.6",
    },
    up: {
      cloth: "M80 84H120Q122 101 125 116Q100 123 75 116Q78 101 80 84Z",
      hem: "M125 116Q100 123 75 116",
    },
  };
const towelEnd = (k: Kit, dir: TailorView["dir"]) => {
  const end = END[dir];
  if (!end) return "";
  return k.form(
    end.cloth,
    clothFill(k, "end", LINEN, [78, 86, 124, 118]),
    (dir === "up"
      ? fold(
          k,
          "endfold",
          [
            [112, 84],
            [114, 102],
            [117, 120],
          ],
          9,
          LINEN,
          { depth: 0.7 },
        )
      : "") +
      group(line(end.hem, ROSE.base, 6.4), "translate(0 -5)") +
      hem(end.hem, LINEN, WARE.glaze, WARE.pool, 3) +
      (dir === "up" ? group(yuzu(k, "endsun", 7), "translate(100 101)") : ""),
  );
};
const BOWL =
    "M-31 0Q0 11 31 0Q30 16 17 23L15 29Q0 33 -15 29L-17 23Q-30 16 -31 0Z",
  MOUTH = "M-31 0Q-30 -9 0 -9Q30 -9 31 0Q0 11 -31 0Z",
  NEAR = "M-31 0Q0 11 31 0",
  WAVES = "M-28 9Q-21 3 -14 10Q-7 17 0 12Q7 7 14 11Q21 15 29 8";
const SAT: Record<TailorView["dir"], string> = {
  down: "translate(100 43) scale(.88)",
  up: "translate(100 43) scale(.88)",
  left: "translate(101 43.4) rotate(3) scale(.86)",
};
const bowl = (k: Kit, { dir, stage }: TailorView) =>
  k.form(
    MOUTH,
    k.linear(
      "inside",
      [0, -9, 0, 8],
      [
        [0, WARE.pool],
        [0.5, WARE.glaze],
        [1, WARE.light],
      ],
    ),
    goldLine("M-31 0Q-30 -9 0 -9Q30 -9 31 0", 2),
  ) +
  group(
    yuzu(k, "sun", 11.6),
    // Its leaf is on one side: on the other one from behind.
    `translate(0 -4.6)${dir === "up" ? " scale(-1 1)" : ""}`,
  ) +
  tile(k, "bowl", BOWL, WARE, {
    span: [-26, 0, 27, 28],
    rim: 1.5,
    inner:
      flat(`${WAVES}V34H-32Z`, WARE.glaze, 0.85) +
      line(WAVES, WARE.pool, 1.6, 0.8) +
      gloss("M-25 7Q-23 14 -17 18.6", 2.4) +
      (stage < 2 ? "" : goldLine("M-18 23.4Q0 28 18 23.4", 1.8)),
  }) +
  goldLine(NEAR, 2.4) +
  // Suds along the rim, where the water stands a little too high.
  (stage < 3
    ? ""
    : beads(
        [-24, -12, 0, 12, 24].map(
          (x) => [x, +(5.4 - (x * x) / 170).toFixed(1)] as const,
        ),
        2,
      ));

const HALO: Halo = {
  x: 100,
  y: 15.6,
  rx: 17,
  ry: 3.4,
  light: WARE.light,
  ink: INK,
};
const glory = (k: Kit, stage: number) =>
  halo(HALO, 1.8 + (stage - 1) * 0.4) +
  [-0.8, 0, 0.8]
    .slice(0, stage < 3 ? 0 : 3)
    .map((t, i) => stone(k, `hs${i}`, WARE, onHalo(HALO, t), 1.8))
    .join("");
export const headgear = (view: TailorView): TailoredLayers => ({
  head: {
    over: (k) =>
      towelEnd(k, view.dir) +
      woundCloth(k, "towel", { ...TOWEL[view.dir], turns: 3, tones: TONES }) +
      group(
        steam("M-28 -8Q-34 -12 -29 -17Q-25 -21 -30 -25", 2.6) +
          (view.stage < 2
            ? ""
            : steam("M29 -7Q24 -11 29 -16Q33 -20 30 -24", 2.6)) +
          bowl(k, view),
        SAT[view.dir],
      ),
  },
  ...(view.stage > 1 && { flame: { over: (k: Kit) => glory(k, view.stage) } }),
});
