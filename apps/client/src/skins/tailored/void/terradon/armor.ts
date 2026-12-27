import { group, mirrored } from "../../../../champion-redesign/kit";
import { harness, type BreastCut } from "../../armor/harness";
import { opening, plate, rivets, rune } from "../../armor/steel";
import type { Kit, Piece, TailorView } from "../../types";
import { courses, merlons, QUILT, shard, STEEL } from "./stone";

/** A breastplate built like a gatehouse, a stone of green glass for a key. */
const BREAST: BreastCut = {
  front:
    "M78 111Q100 121 122 111L129 121Q133 131 131 143L122 153L100 157L78 153L69 143Q67 131 71 121Z",
  side: "M80 112Q98 120 112 112Q115 124 113.6 137L112 151L94 156L77 152L69 142Q68 124 80 112Z",
  sideBack:
    "M109 112Q121 114 126 127Q129.6 138 127.6 147.6Q119 151 111 150.4Q107 132 109 112Z",
};
const keystone = (k: Kit) =>
  plate(k, "key", "M-11 -11H11L8 11L0 16L-8 11Z", STEEL, {
    span: [-9, -10, 9, 13],
    rim: 1.4,
  }) +
  opening(
    k,
    "glass",
    STEEL,
    "M0 -7.4L6 -3L4.4 6L0 10L-4.4 6L-6 -3Z",
    [0, 0, 10],
  );
export const armor =
  (view: TailorView): Piece =>
  (k) =>
    harness(k, { steel: STEEL, quilt: QUILT }, view, {
      breast: BREAST,
      emblem: (k, side) =>
        k.cut(
          courses(side ? [66, 122, 50, 36] : [66, 122, 68, 36], 8, 1.4),
          side ? BREAST.side : BREAST.front,
        ) +
        group(
          keystone(k),
          side ? "translate(85 136) scale(.74 1)" : "translate(100 137)",
        ),
    });

/** A bastion on each shoulder; from Stage III glass breaks out of it. */
/** `teeth`: how tall its battlements are; in profile the cheek is over them. */
const bastion = (k: Kit, name: string, stage: number, teeth = 7) =>
  (stage < 3
    ? ""
    : shard(k, `${name}g`, { x: 143, y: 117, tall: 25, half: 5.4, turn: 38 }) +
      shard(k, `${name}h`, { x: 134, y: 113, tall: 18, half: 4.6, turn: 18 })) +
  plate(
    k,
    `${name}b`,
    "M114 124Q131 118 148 128L149 142Q140 138 121 138Z",
    STEEL,
    { span: [116, 120, 148, 142], rim: 1.3 },
  ) +
  group(
    plate(
      k,
      `${name}a`,
      `${merlons([110, 119 - teeth], 38, 3, teeth)}L151 128Q130 119 108 126Z`,
      STEEL,
      {
        span: [110, 108, 150, 126],
        rim: 1.4,
        inner: courses([108, 115, 44, 14], 6.4, -1),
      },
    ),
    "rotate(9 126 118)",
  ) +
  rune(STEEL, "M125 131.6L134 131.4L141 134.6", 1.3) +
  rivets(
    STEEL,
    [
      [119, 129.6],
      [145, 135],
    ],
    1.4,
  );
export const shoulders =
  ({ dir, stage }: TailorView): Piece =>
  (k) =>
    dir === "left"
      ? group(
          bastion(k, "pn", Math.min(stage, 2), 3.6),
          "translate(107 128) scale(.84 .86) translate(-130 -120)",
        )
      : bastion(k, "pr", stage) + mirrored(bastion(k, "pl", stage));
