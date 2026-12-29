import {
  flat,
  group,
  inTheAir,
  line,
  mirrored,
} from "../../../../champion-redesign/kit";
import { backCloth, type BackCloth } from "../../back-cloth";
import { hem } from "../../folds";
import { flapOverTail } from "../../over-tail/flap";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailoredLayer, TailorView } from "../../types";
import { goldCollar, heartOf } from "../../vestment/mantle";
import { goldLine, goldwork, tile } from "../../vestment/porcelain";
import { pleatedRobe } from "../../vestment/robe";
import { stone } from "../../vestment/stone";
import { hue, leaded, lozenge, thrownLight } from "./glass";
import { kaleidoscope } from "./kaleidoscope";
import { INK, TWILIGHT, VEIL, WARE } from "./ware";

/**
 * A coat as stiff as a window: white ware and colored glass in gold leads,
 * its hem cut to points, over a pleated robe.
 */
const COAT = {
  round:
    "M80 111Q100 118 120 111Q128 117 130.6 131L135 152L123.4 160L111.7 152L100 163L88.3 152L76.6 160L65 152L69.4 131Q72 117 80 111Z",
  left: "M84 111Q100 117 116 111Q123 117 126 130L132 152L121 160L110 152L100 162L89.6 152L79.6 159L69.6 152Q70 143 73 130Q77 117 84 111Z",
};
/** Its panes run the other way from behind: the same window goes round. */
const PANES = leaded([68, 121], 5, 5, 8, 11);
const EDGE = {
  round: "M135 152L123.4 160L111.7 152L100 163L88.3 152L76.6 160L65 152",
  left: "M132 152L121 160L110 152L100 162L89.6 152L79.6 159L69.6 152",
};
/** The light round a body: bright on the viewer's left, deep on the right. */
const rounded = (k: Kit) =>
  flat(
    "M50 104H150V166H50Z",
    k.linear(
      "round",
      [68, 0, 134, 0],
      [
        [0, "#ffffff", 0.3],
        [0.4, "#ffffff", 0],
        [0.7, WARE.pool, 0],
        [1, WARE.pool, 0.45],
      ],
    ),
  );
export const glassCoat =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const cut = dir === "left" ? "left" : "round";
    return (
      pleatedRobe(k, dir, VEIL, WARE.glaze) +
      tile(k, "coat", COAT[cut], WARE, {
        span: [72, 116, 130, 158],
        rim: 1.3,
        inner:
          (dir === "up" ? mirrored(PANES) : PANES) +
          rounded(k) +
          goldLine(EDGE[cut], 2.4),
      }) +
      (dir === "up" && stage > 1 ? backCloth(k, "train", "up", TRAIN) : "")
    );
  };
/** Over its tail: twilight silk, three panes of the window's light on it. */
export const OVER_TAIL = flapOverTail({
  top: 150,
  foot: 161,
  wide: [15.4, 20],
  cut: "point",
  cloth: TWILIGHT,
  worn: (_, _on, edge) =>
    goldLine(edge, 3) +
    lozenge([100, 160], 4, 4.8, hue(4)) +
    lozenge([90, 157], 2.8, 3.6, hue(0)) +
    lozenge([110, 157], 2.8, 3.6, hue(2)),
});
/** The shoulders: a pane of white ware on each, a second one from II. */
const PANE = "M108 118Q121 107 135 112L149 128L143 134Q129 121 110 125Z";
const LOWER = "M112 121Q130 116 142 126L151 142L142 143Q130 134 116 133Z";
const shoulderPane = (k: Kit, name: string, stage: number) =>
  (stage < 2
    ? ""
    : tile(k, `${name}w`, LOWER, WARE, {
        span: [112, 118, 146, 142],
        rim: 1.4,
        colored: true,
        inner:
          lozenge([124, 127], 4, 4.4, hue(0)) +
          lozenge([136, 133], 4, 4.4, hue(5)),
      })) +
  tile(k, name, PANE, WARE, {
    span: [110, 108, 146, 130],
    rim: 1.4,
    inner:
      lozenge([121, 116.6], 4.4, 4.6, hue(2)) +
      lozenge([133, 120.6], 4.4, 4.6, hue(4)),
  });
export const shoulders =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? group(
          shoulderPane(k, "bn", 1),
          "translate(108 124) scale(.8 1) translate(-129 -119)",
        )
      : shoulderPane(k, "br", stage) + mirrored(shoulderPane(k, "bl", stage));
export const collar =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    goldCollar(k, dir, WARE) +
    (dir === "up"
      ? ""
      : stone(k, "heart", WARE, heartOf(dir), 4.4 + stage * 0.5));

/**
 * Its train, from Stage II: twilight silk, the window's light on it. It falls
 * straight down the back, so from the front the body hides it.
 */
const HEM = {
  up: "M136 162L127 169L118 162L109 172L100 164L91 172L82 162L73 169L64 162",
  left: "M155 162L146 170L137 163L128 173L119 165L113 168",
};
const LIGHT = {
  up: [
    [100, 140, 4],
    [86, 148, 0],
    [114, 148, 2],
    [74, 156, 5],
    [126, 156, 1],
    [100, 157, 3],
  ],
  left: [
    [126, 138, 4],
    [135, 150, 0],
    [124, 156, 2],
    [146, 160, 5],
  ],
} as const;
const TRAIN: BackCloth = {
  cloth: TWILIGHT,
  cut: {
    up: "M77 117Q100 126 123 117Q131 138 136 162L127 169L118 162L109 172L100 164L91 172L82 162L73 169L64 162Q69 138 77 117Z",
    left: "M112 118Q124 116 130 122Q146 140 155 162L146 170L137 163L128 173L119 165L113 168Q116 140 112 118Z",
  },
  worked: (dir) =>
    thrownLight(LIGHT[dir], 4.6) +
    hem(HEM[dir], TWILIGHT, "#ffffff", WARE.light, 4.4),
};
/** Stage III: the kaleidoscope, standing behind it. */
const wheel = (k: Kit, dir: TailorView["dir"]) =>
  group(
    kaleidoscope(k),
    dir === "left"
      ? "translate(134 72) rotate(7) scale(.42 1.06)"
      : "translate(100 66) scale(1.12)",
  );
/** What is on its back: the wheel, and in profile the train. */
export const back =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    (stage < 3 ? "" : fromBehindToo(dir, wheel(k, dir))) +
    (dir === "left" ? backCloth(k, "train", "left", TRAIN) : "");

/** Its ring of shards, each turned to colored glass in gold. */
export const shards = ({ dir, stage }: TailorView): TailoredLayer => ({
  keep: "",
  over: (k) => {
    const count = 2 + stage * 2;
    return fromBehindToo(
      dir,
      inTheAir(
        line(
          "M54 115A46 46 0 1 1 146 115A46 46 0 1 1 54 115Z",
          "#eab03a",
          1.6,
          0.6,
        ) +
          Array.from({ length: count }, (_, i) =>
            group(
              line("M0 -11L7 0L0 11L-7 0Z", INK, 3) +
                goldwork(k, `sh${i}`, "M0 -11L7 0L0 11L-7 0Z", [-6, -9, 6, 9]) +
                lozenge([0, 0], 4.4, 7.4, hue(i)),
              `translate(100 115) rotate(${(i * 360) / count + 20}) translate(0 -46)`,
            ),
          ).join(""),
      ),
    );
  },
});
