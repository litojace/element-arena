import { flat, group, mirrored } from "../../../../champion-redesign/kit";
import { harness, tassets, type BreastCut } from "../../armor/harness";
import { opening, plate, rivets, rune } from "../../armor/steel";
import { backCloth, type BackCloth } from "../../back-cloth";
import { clothFill } from "../../fabric";
import { fold } from "../../folds";
import type { Kit, Piece, TailorView } from "../../types";
import { INK, QUILT, RAG, STEEL, TARNISH } from "./steel";

/** A breastplate with a sun on it, struck through the middle. */
const BREAST: BreastCut = {
  front:
    "M80 111Q100 121 120 111L126 120Q131 130 129.6 140Q125 150 112 152L100 158L88 152Q75 150 70.4 140Q69 130 74 120Z",
  side: "M81 112Q98 120 112 112Q114.6 124 113 136L112 150L94 156L78 151Q70 144 70.4 134Q71 121 81 112Z",
  sideBack:
    "M109 112Q121 114 126 127Q129.6 138 127.6 147.6Q119 151 111 150.4Q107 132 109 112Z",
};
const RAYS = Array.from({ length: 12 }, (_, i) => {
  const long = i % 2 ? 12.4 : 17;
  return `<path transform="rotate(${i * 30})" d="M-3 -7L0 ${-long}L3 -7Z" fill="${TARNISH.light}"/>`;
}).join("");
const sun = (k: Kit) =>
  group(
    RAYS.replaceAll("fill=", `stroke="${INK}" stroke-width="2.6" fill=`),
    "",
  ) +
  RAYS +
  plate(
    k,
    "disc",
    "M-9.4 0A9.4 9.4 0 1 1 9.4 0A9.4 9.4 0 1 1 -9.4 0Z",
    TARNISH,
    {
      span: [-7, -7, 7, 8],
      rim: 1.1,
    },
  ) +
  opening(
    k,
    "crack",
    STEEL,
    "M-1.2 -9Q1.8 -5 1.4 -1Q4 2 4.6 7Q2 3.6 .2 2.6Q-1.4 4 -3 8Q-3.4 3 -1.4 0Q-.4 -4 -1.2 -9Z",
    [0, 0, 9],
  );
export const armor = (view: TailorView) => (k: Kit) =>
  harness(k, { steel: STEEL, quilt: QUILT }, view, {
    breast: BREAST,
    emblem: (k, side) =>
      group(
        sun(k),
        side ? "translate(85 135) scale(.72 1)" : "translate(100 136)",
      ),
    back: () =>
      view.stage > 1
        ? ""
        : rune(STEEL, "M100 124V129M100 134V139M100 144V149", 1.4),
    hung: (k, dir) => sash(k, dir) + tassets(k, STEEL, dir),
  }) +
  (view.dir === "up" && view.stage > 1
    ? backCloth(k, "rag", "up", REMNANT)
    : "");
/** The front of its old white robe, a rag between the tassets. */
const sash = (k: Kit, dir: TailorView["dir"]) => {
  const d =
    dir === "left"
      ? "M76 150L94 152L95 170L89 165L86 173L80 166L75 170Z"
      : "M87 150H113L115 169L108 164L104 174L98 166L92 173L86 167Z";
  return k.form(
    d,
    clothFill(k, "sash", RAG, [86, 150, 114, 172]),
    fold(
      k,
      "sf",
      [
        [dir === "left" ? 85 : 100, 150],
        [dir === "left" ? 86 : 101, 160],
        [dir === "left" ? 86 : 102, 174],
      ],
      8,
      RAG,
    ),
  );
};
/** The back of it, from Stage II. */
export const REMNANT: BackCloth = {
  cloth: RAG,
  cut: {
    up: "M80 116Q100 125 120 116Q127 138 130 158L122 153L119 167L111 158L105 171L98 160L91 169L86 157L78 166L77 153L69 158Q73 138 80 116Z",
    left: "M106 115Q121 113 128 121Q141 138 150 158L142 155L142 167L133 160L128 170L121 162L114 167Q108 142 106 115Z",
  },
};

/** One shoulder in steel, the other in what is left of the robe. */
const pauldron = (k: Kit, name: string, stage: number) =>
  (stage < 3
    ? ""
    : plate(k, `${name}s`, "M123 112L143 92L137 116Z", STEEL, {
        span: [124, 96, 140, 114],
        rim: 1.1,
      })) +
  plate(
    k,
    `${name}b`,
    "M113 121Q130 116 145 128Q146.6 136 142 142Q128 140 120 133Q114 128 113 121Z",
    STEEL,
    { span: [114, 118, 144, 140], rim: 1.3 },
  ) +
  plate(
    k,
    `${name}a`,
    "M109 118Q119 105 134 108Q148 113 151 127Q134 119 112 124Z",
    STEEL,
    { span: [110, 106, 148, 126], rim: 1.5 },
  ) +
  rune(STEEL, "M121 127.4Q131 127 138 133.4", 1.1) +
  rivets(
    STEEL,
    [
      [118, 115.6],
      [140, 118],
    ],
    1.5,
  );
const RAGGED =
  "M110 116Q124 106 137 111Q150 120 153 136L146 132L145 143L137 136L132 145L126 135L118 138L116 128Z";
const ragged = (k: Kit) =>
  k.form(
    RAGGED,
    clothFill(k, "shrug", RAG, [112, 110, 150, 140]),
    fold(
      k,
      "rs",
      [
        [120, 112],
        [130, 122],
        [133, 144],
      ],
      8,
      RAG,
    ) +
      fold(
        k,
        "rt",
        [
          [131, 110],
          [143, 122],
          [148, 138],
        ],
        8,
        RAG,
      ),
  ) + flat("M110 116L118 111L121 119L114 122Z", INK, 0.35);
export const shoulders =
  ({ dir, stage }: TailorView): Piece =>
  (k) => {
    if (dir === "left")
      return group(
        pauldron(k, "pn", 1),
        "translate(108 125.4) scale(.8 .94) translate(-129 -119)",
      );
    // The steel is on its left arm: the viewer's right, but for behind.
    const steel = pauldron(k, "p", stage),
      rag = ragged(k);
    return dir === "down" ? steel + mirrored(rag) : mirrored(steel) + rag;
  };
