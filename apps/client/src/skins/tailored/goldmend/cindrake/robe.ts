import { flat, group, line, mirrored } from "../../../../champion-redesign/kit";
import type { Kit, Piece, TailorView } from "../../types";
import { flapOverTail, WHOLE } from "../../over-tail/flap";
import { goldCollar, heartOf } from "../../vestment/mantle";
import {
  beads,
  gloss,
  goldLine,
  goldwork,
  tile,
} from "../../vestment/porcelain";
import { pleatedRobe } from "../../vestment/robe";
import { stone } from "../../vestment/stone";
import { EMBER, IVORY, tongue, WARE } from "./ware";

/**
 * The robe: a bell of porcelain over the pleated robe, dipped by its
 * shoulders in the glaze, which ran and set in thick drops.
 */
const BELL = {
  round:
    "M80 111Q100 119 120 111Q129.6 117 132.4 131Q135.6 145 135 156Q118 164.6 100 164.6Q82 164.6 65 156Q64.4 145 67.6 131Q70.4 117 80 111Z",
  left: "M84 111Q100 118 116 111Q124.6 117 127.6 130Q131.6 145 131.4 156Q117 164.4 100.6 164.4Q83 164.4 69.6 156Q68.6 145 71.6 130Q75 117 84 111Z",
};
const HEM = {
  round: "M65 156Q82 164.6 100 164.6Q118 164.6 135 156",
  left: "M69.6 156Q83 164.4 100.6 164.4Q117 164.4 131.4 156",
};
const DROPS =
  "Q139 147 134.6 139Q131 133 127 137Q124.6 150 119.6 149Q115.6 146 115.6 139Q112 132.6 108 137Q106 156 100 156Q94 156 92 137Q88 132.6 84.4 139Q84.4 146 80.4 149Q75.4 150 73 137Q69 133 65.4 139Q61 147 58 136";
const poured = (k: Kit) =>
  flat(
    `M58 100H142V136${DROPS}Z`,
    k.linear(
      "dip",
      [0, 112, 0, 156],
      [
        [0, "#c23c18"],
        [0.4, WARE.glaze],
        [0.75, "#ff8a3e"],
        [1, WARE.pool],
      ],
    ),
  ) +
  line(`M142 136${DROPS}`, WARE.pool, 1.6, 0.8) +
  // The light on each drop.
  line(
    "M76.6 138Q77 143 79 145.6M96 140Q95.6 147 98 151.6M118 139.6Q118 143 119.4 145.4",
    "#fff0d0",
    1.8,
    0.9,
  );
/** On its back: the kiln's arch, the fire in it. */
const arch = (k: Kit, stage: number) =>
  goldwork(
    k,
    "arch",
    "M85 158V140Q85 125 100 125Q115 125 115 140V158Q100 161 85 158Z",
    [86, 126, 114, 158],
  ) +
  flat(
    "M89 156V141Q89 129.4 100 129.4Q111 129.4 111 141V156Q100 158.4 89 156Z",
    "#5e160c",
  ) +
  group(tongue(k, "af"), `translate(99.4 157) scale(${0.72 + stage * 0.05})`);

export const glazedRobe =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const cut = dir === "left" ? "left" : "round";
    return (
      pleatedRobe(k, dir, IVORY, WARE.glaze) +
      tile(k, "bell", BELL[cut], WARE, {
        span: [72, 116, 130, 160],
        rim: 1.5,
        inner:
          group(
            poured(k),
            dir === "left" ? "translate(11 0) scale(.9 1)" : "",
          ) +
          gloss(
            cut === "left"
              ? "M74 146Q74 151 77 154"
              : "M69.6 146Q69.4 151 72 154",
            2,
          ) +
          goldLine(HEM[cut], 5),
      }) +
      (dir === "up" ? arch(k, stage) : "")
    );
  };
/** Over its tail: flame silk bound in gold, let down from under the kiln's arch. */
export const overTail = (stage: number) =>
  flapOverTail({
    top: 150,
    foot: 165,
    out: WHOLE,
    wide: [19.4, 21.4],
    cut: "point",
    cloth: EMBER,
    worn: (_, on, edge) =>
      line(on.level(163.4), WARE.light, 1.6, 0.9) + goldLine(edge, 3),
    hungBy: (k) => arch(k, stage),
  });
export const collar =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    goldCollar(k, dir, WARE) +
    (dir === "up"
      ? ""
      : stone(k, "heart", WARE, heartOf(dir), 4.6 + stage * 0.5));

/** Domes of ware on the shoulders from Stage II, a gold flame on each at III. */
const DOME =
  "M109 116Q124 104 139 113.6Q149 121 147 134Q139 140.4 128 136.6Q113 131 109 116Z";
const dome = (k: Kit, name: string, stage: number) =>
  (stage < 3
    ? ""
    : group(
        goldwork(
          k,
          `${name}g`,
          "M-5 2Q-9 -6 -3.6 -12Q-2 -8 0 -8Q0 -15 5 -20Q6 -13 8.4 -9Q10 -3 5 2Z",
          [-6, -16, 8, 0],
        ),
        "translate(136 114) rotate(32)",
      )) +
  tile(k, name, DOME, WARE, {
    span: [112, 108, 146, 138],
    rim: 1.4,
    inner:
      flat(
        "M100 98H152V122Q148 129 145 124Q142 119 139 123Q136.6 132 132.6 129Q130 122 126.6 122Q123 130 119 124Q116 118 109 121Z",
        WARE.glaze,
      ) + gloss("M118 113Q127 108.6 135 113.6", 2),
  }) +
  beads(
    [
      [115.6, 128.6],
      [128, 134],
      [140.6, 135.4],
    ],
    1.6,
  );
const NEAR =
  "M88 120.4Q106 116 124 120Q129 129 124.4 140Q107 146.4 90 139Q84.6 129 88 120.4Z";
export const domes =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    if (stage < 2) return "";
    if (dir !== "left")
      return dome(k, "dr", stage) + mirrored(dome(k, "dl", stage));
    return (
      tile(k, "near", NEAR, WARE, {
        span: [90, 118, 124, 142],
        rim: 1.4,
        inner:
          flat(
            "M80 110H132V127Q128 135 125 129Q121 124 118 129Q115 138 110.6 135Q108 128 104 128Q100 136 96 131Q92 126 80 129Z",
            WARE.glaze,
          ) + gloss("M96 122.6Q107 120 116 122", 2),
      }) +
      beads(
        [
          [92.6, 136],
          [107, 140.6],
          [121, 137],
        ],
        1.6,
      )
    );
  };
