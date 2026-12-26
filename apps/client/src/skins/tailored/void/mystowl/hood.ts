import {
  flat,
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import { nicks, plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { openEye } from "./eye";
import { IRON } from "./iron";

/**
 * A judge's hood beaten out of iron: a peak over the crown, open round the
 * whole face, with the third eye set where a judge's seal would be. A crown of
 * quills cut from steel grows on it, two at Stage II and two more at III.
 */
const HOOD = {
  down: "M54 113Q46 68 74 56Q88 50 100 34Q112 50 126 56Q154 68 146 113L137.6 117Q143 86 126 76Q112 69 100 78Q88 69 74 76Q57 86 62.4 117Z",
  left: "M56 81Q59 62 79 55Q96 49 113 33Q117 48 131 58Q148 72 148 98Q148.6 113 153 123Q132 132 109 123.6Q117 105 109.4 90Q99 74 80 74Q66 75 56 81Z",
  up: "M52.6 92Q53 63 76 55.6Q90 50 100 34Q110 50 124 55.6Q147 63 147.4 92Q149 111 152 122.6Q126 135 100 135Q74 135 48 122.6Q51 111 52.6 92Z",
};
/** The visor's rim round the face: a bright band riveted on. */
const RIM = {
  down: "M54 114Q48 74 74 65Q88 60 100 69Q112 60 126 65Q152 74 146 114L137.6 117Q143 86 126 76Q112 69 100 78Q88 69 74 76Q57 86 62.4 117Z",
  left: "M56 81Q60 70 72 66.4Q104 60 116.6 86Q124 104 117.6 125.6L109 123.6Q117 105 109.4 90Q99 74 80 74Q66 75 56 81Z",
};
/** Lames over the nape, from behind and in profile: lowest first. */
const NAPE = {
  up: [
    "M49 113Q100 135 151 113L154 122Q100 145 46 122Z",
    "M51 102Q100 123 149 102L151.6 112.6Q100 134 48.4 112.6Z",
  ],
  left: [
    "M119 113Q136 119 151 113L154.6 122.6Q138 130 118 126Z",
    "M121 101Q136 108 148.6 102L151.4 112.4Q136 119 120.6 113.6Z",
  ],
};
/** A quill of steel standing on (0, 0): its shaft, its cut vane. */
const QUILL =
  "M-1.6 4L-6 -8L-4 -10L-6.8 -20L-4.4 -22L-3.6 -31L2 -40L4.8 -29L3 -26L6.4 -17L4 -14L5 -6L1.6 4Z";
const quill = (k: Kit, name: string, transform: string) =>
  group(
    plate(k, name, QUILL, IRON, { span: [-6, -30, 6, 0], rim: 1 }) +
      line("M0 2Q-.6 -18 1.4 -34", IRON.rune, 1.2),
    transform,
  );
/** Where each stands from the front, on the viewer's right, and from the side. */
const QUILLS = {
  round: [
    "translate(117 56) rotate(16) scale(.76)",
    "translate(130 62) rotate(34) scale(.66)",
  ],
  left: [
    "translate(102 47) rotate(-6) scale(.72)",
    "translate(90 52) rotate(-20) scale(.62)",
  ],
};
const quills = (k: Kit, { dir, stage }: TailorView) =>
  QUILLS[dir === "left" ? "left" : "round"]
    .slice(0, stage - 1)
    .map(
      (at, i) =>
        quill(k, `q${i}`, at) +
        (dir === "left" ? "" : mirrored(quill(k, `p${i}`, at))),
    )
    .join("");
const EYE = {
  down: "translate(100 60) scale(.98)",
  left: "translate(76 63) scale(.62 .92)",
};
const hood = (view: TailorView) => (k: Kit) => {
  const { dir } = view;
  if (dir === "up")
    return (
      quills(k, view) +
      NAPE.up
        .map((d, i) =>
          plate(k, `nape${i}`, d, IRON, {
            span: [56, 106, 140, 136],
            rim: 1.3,
          }),
        )
        .join("") +
      plate(
        k,
        "hood",
        "M52.6 92Q53 63 76 55.6Q90 50 100 34Q110 50 124 55.6Q147 63 147.4 92Q148 100 149 105Q100 126 51 105Q52 100 52.6 92Z",
        IRON,
        {
          span: [64, 50, 138, 118],
          inner:
            line("M100 36V118", IRON.deep, 3) +
            line("M101.4 40V117", IRON.light, 1.1, 0.7) +
            nicks(IRON, "M70 92l4 -4M74 95l3 -3M128 72l5 2"),
        },
      ) +
      // The scales of a judge, cut through the iron.
      rune(
        IRON,
        "M100 66V104M78 74H122M78 74L70.4 91H85.6ZM122 74L114.4 91H129.6ZM92 104H108",
        2,
      ) +
      rivets(
        IRON,
        [
          [62, 104],
          [81, 111],
          [119, 111],
          [138, 104],
        ],
        1.8,
      )
    );
  const side = dir === "left";
  const at: readonly Pt[] = side
    ? [
        [92, 68],
        [108, 77],
        [117, 95],
        [116.6, 113],
      ]
    : [
        [66, 74],
        [57, 91],
        [58, 107],
        [134, 74],
        [143, 91],
        [142, 107],
      ];
  return (
    quills(k, view) +
    plate(k, "hood", HOOD[dir], IRON, {
      span: side ? [72, 48, 142, 118] : [66, 48, 138, 112],
      inner: side
        ? line("M113 36Q112 54 130 74Q140 88 139 118", IRON.deep, 2.6) +
          line(
            "M114.6 38Q114 54 131.4 73Q141.4 88 140.4 118",
            IRON.light,
            1.1,
            0.7,
          ) +
          nicks(IRON, "M128 92l5 -3M130 96l3 -2")
        : nicks(IRON, "M124 58l5 3M128 57l3 2"),
    }) +
    (side
      ? NAPE.left
          .map((d, i) =>
            plate(k, `nape${i}`, d, IRON, {
              span: [118, 104, 150, 126],
              rim: 1.3,
            }),
          )
          .join("")
      : "") +
    plate(k, "rim", RIM[dir], IRON, {
      span: side ? [58, 66, 120, 118] : [54, 64, 146, 112],
      rim: 1.4,
    }) +
    rivets(IRON, at, 1.6) +
    openEye(k, "third", EYE[dir])
  );
};
const shade = (side: boolean) =>
  flat(
    side
      ? "M58 84Q80 74 98 80Q110 88 112 108L106 112Q108 96 98 88Q84 80 60 90Z"
      : "M62 112Q56 86 74 76Q88 69 100 78Q112 69 126 76Q144 86 138 112Q138 92 124 84Q112 78 100 86Q88 78 76 84Q62 92 62 112Z",
    IRON.deep,
    0.34,
  );
export const headgear = (view: TailorView): TailoredLayers => ({
  head: {
    ...(view.dir === "up" && { keep: "" }),
    over: (k) =>
      (view.dir === "up" ? "" : shade(view.dir === "left")) + hood(view)(k),
  },
  // Its diadem is off: the eye is open where that was.
  flame: { keep: "" },
});
