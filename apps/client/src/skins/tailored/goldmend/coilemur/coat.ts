import { flat, group, line } from "../../../../champion-redesign/kit";
import { backCloth, type BackCloth } from "../../back-cloth";
import { hem } from "../../folds";
import { cutWhole } from "../../over-tail/cut-whole";
import { flapOverTail } from "../../over-tail/flap";
import { fromBehindToo } from "../../pair";
import type { Kit, Piece, TailorView } from "../../types";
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
import { cloudWings } from "./cloud-wings";
import { windRose } from "./rose";
import { CLOUD, INK, STORM, WARE } from "./ware";

/**
 * A weather coat of glazed ware, open over a pleated robe of storm-gray silk;
 * two rows of gold buttons in front, a barometer behind.
 */
const COAT = {
  round:
    "M80 111Q100 118 120 111Q127 118 128 132L130.6 158Q117 165 100 165Q83 165 69.4 158L72 132Q73 118 80 111Z",
  left: "M84 111Q100 117 116 111Q123 118 126 131L133 158Q117 165 100 165Q84 165 68 158Q70 144 73 131Q77 118 84 111Z",
};
const OPENING = {
  round: "M96 112H104L112 168H88Z",
  left: "M78 112H85L88 168H70Z",
};
const HEM = {
  round: "M69.4 158Q83 165 100 165Q117 165 130.6 158",
  left: "M68 158Q84 165 100 165Q117 165 133 158",
};
const BUTTONS = {
  round: [
    [86, 146],
    [84.4, 154],
    [114, 146],
    [115.6, 154],
  ],
  left: [
    [94, 146],
    [94.6, 154],
  ],
} as const;
/** The barometer on its back: fair weather, of course. */
const dial = (k: Kit) =>
  goldwork(
    k,
    "dial",
    "M86 146A14 14 0 1 1 114 146A14 14 0 1 1 86 146Z",
    [88, 134, 112, 158],
  ) +
  flat("M89.4 146A10.6 10.6 0 1 1 110.6 146A10.6 10.6 0 1 1 89.4 146Z", INK) +
  flat("M90.8 146A9.2 9.2 0 1 1 109.2 146A9.2 9.2 0 1 1 90.8 146Z", "#ffffff") +
  line(
    "M93 143L95 143.8M95.4 139.4L96.8 141M100 138V140M104.6 139.4L103.2 141M107 143L105 143.8",
    INK,
    1.2,
  ) +
  line("M100 147L105.4 141.6", "#d8433c", 2) +
  flat("M98 147A2 2 0 1 1 102 147A2 2 0 1 1 98 147Z", INK);
/** Storm silk from under the barometer, over its tail: gold rain, a cloud's hem. */
export const overTail = (stage: TailorView["stage"]) =>
  flapOverTail({
    top: 152,
    foot: 167,
    wide: [15, 21],
    cloth: STORM,
    worn: (_, on, edge) =>
      line(
        "M88 157L87 161M94 158L93.4 162M106 158L106.6 162M112 157L113 161",
        WARE.light,
        1.8,
      ) +
      line(edge, WARE.glaze, 3.6) +
      line(on.level(165.4), WARE.glaze, 4.4) +
      line(on.level(167.4), CLOUD.light, 3),
    tuckedUnder: (k) =>
      cutWhole(
        k,
        dial(k) + cloudCape({ dir: "up", stage })(k),
        "M60 146H140V180H60Z",
      ),
  });
export const weatherCoat =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    const cut = dir === "left" ? "left" : "round";
    return (
      pleatedRobe(k, dir, STORM, WARE.light) +
      tile(k, "coat", COAT[cut], WARE, {
        span: [70, 116, 132, 160],
        rim: 1.4,
        inner:
          line(HEM[cut], WARE.glaze, 15, 0.85) +
          (dir === "up"
            ? goldLine("M100 116V166", 1.6)
            : flat(OPENING[cut], STORM.base) +
              flat(OPENING[cut], STORM.deep, 0.35) +
              goldLine(
                cut === "left"
                  ? "M78 112L70 168M85 112L88 168"
                  : "M96 112L88 168M104 112L112 168",
                2,
              )),
      }) +
      (dir === "up"
        ? (stage > 1 ? backCloth(k, "train", "up", TRAIN) : "") + dial(k)
        : beads(BUTTONS[cut], 2.2))
    );
  };

/** Its cape is a cloud: lobes of white ware, a second bank from Stage II. */
const CAPE = {
  round:
    "M70 114Q100 125 130 114Q142 117 147 128Q147 138 137.6 138.6Q133 146 124.6 141.6Q119 149 111 143.6Q105.4 150 100 144.6Q94.6 150 89 143.6Q81 149 75.4 141.6Q67 146 62.4 138.6Q53 138 53 128Q58 117 70 114Z",
  left: "M76 115Q100 125 122 114Q131 117 135 127Q136 136 127.6 138Q123 146 114.6 141.6Q108 149 100.4 143.6Q93 149 87 142.6Q78 145 74 137Q66 133 69 124Q71 118 76 115Z",
};
const BANK = {
  round:
    "M66 120H134Q149 124 153 136Q153 146 143 146Q138 154 129 149.6Q123 157 114 151.6Q107 158 100 152.6Q93 158 86 151.6Q77 157 71 149.6Q62 154 57 146Q47 146 47 136Q51 124 66 120Z",
  left: "M73 120H124Q135 123 139 134Q140 144 131 145.6Q126 154 117 149.6Q109 157 101 151.6Q93 157 86 150Q76 152 72 144Q63 140 66 130Q68 122 73 120Z",
};
/** The curls a painter gives a cloud. */
const CURLS = {
  round:
    "M62 131Q58 126 64 123.6Q70 124 68 129M138 131Q142 126 136 123.6Q130 124 132 129M83 137Q78 132 84 129Q91 129.4 88.6 135M117 137Q122 132 116 129Q109 129.4 111.4 135",
  left: "M80 133Q75 128 81 125Q88 125.4 85.6 131M112 135Q107 130 113 127Q120 127.4 117.6 133",
};
export const cloudCape =
  ({ dir, stage }: Pick<TailorView, "dir" | "stage">): Piece =>
  (k) => {
    const cut = dir === "left" ? "left" : "round";
    return (
      (stage < 2
        ? ""
        : tile(k, "bank", BANK[cut], WARE, {
            span: [56, 122, 144, 154],
            colored: true,
            rim: 1.4,
          })) +
      tile(k, "cape", CAPE[cut], WARE, {
        span: [60, 116, 142, 146],
        rim: 1.5,
        inner:
          line(CURLS[cut], WARE.pool, 1.7, 0.75) +
          gloss(
            cut === "left"
              ? "M72 128Q72 122 77 120"
              : "M57 129Q59 121.6 67 119",
          ),
      })
    );
  };
export const collar =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    goldCollar(k, dir, WARE) +
    (dir === "up"
      ? ""
      : stone(k, "heart", WARE, heartOf(dir), 4.4 + stage * 0.5));

/** Its train, from Stage II: storm silk with rain down it in gold. */
const HEMLINE = {
  up: "M137 162Q128 171 118 165Q109 174 100 167Q91 174 82 165Q72 171 63 162",
  left: "M155 162Q147 170 138 164Q130 173 120 166L113 168",
};
const TRAIN: BackCloth = {
  cloth: STORM,
  cut: {
    up: "M77 117Q100 126 123 117Q131 138 137 162Q128 171 118 165Q109 174 100 167Q91 174 82 165Q72 171 63 162Q69 138 77 117Z",
    left: "M112 118Q124 116 130 122Q146 140 155 162Q147 170 138 164Q130 173 120 166L113 168Q116 140 112 118Z",
  },
  worked: (dir) =>
    line(
      dir === "up"
        ? "M78 146L76 152M122 146L124 152M84 156L82.6 161M116 156L117.4 161M71 156L69 161M129 156L131 161"
        : "M128 136L130 142M137 150L139.6 156M126 152L128 158M144 158L146 163",
      WARE.light,
      2,
      0.95,
    ) + hem(HEMLINE[dir], STORM, WARE.glaze, CLOUD.light, 4),
};
/**
 * What is on its back: at Stage III the wind rose rising out of its wings of
 * cloud, in profile the train.
 */
const sky = (k: Kit) => group(windRose(k), "translate(100 82)") + cloudWings(k);
export const back =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    (stage < 3
      ? ""
      : dir === "left"
        ? group(sky(k), "translate(126 0) scale(.4 1) translate(-100 0)")
        : fromBehindToo(dir, sky(k))) +
    (dir === "left" ? backCloth(k, "train", "left", TRAIN) : "");
