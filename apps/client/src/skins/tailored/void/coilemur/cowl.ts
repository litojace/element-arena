import {
  flat,
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import { nicks, opening, plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailoredLayers, TailorView } from "../../types";
import { GUNMETAL, INK, insulator } from "./iron";

/**
 * The cowl of someone who works where it sparks: a welder's mask pushed up
 * over the brow, its window still bright, hinged on a round steel cap. On
 * the crown stands a glass insulator, and a crown of bolts grows round it.
 * The ears come out of it.
 */
const CAP = {
  front:
    "M55 97Q52 76 64 64Q79 50.6 100 50.6Q121 50.6 136 64Q148 76 145 97L144.4 108L137.6 99Q138 86 130 79.6Q116 73 100 73Q84 73 70 79.6Q62 86 62.4 99L55.6 108Z",
  side: "M61 82Q64 65 76 57Q88 50.4 102 50.4Q125 50.8 136 67Q143.4 78 142 94Q142.4 106 149 114Q138 121.4 124 120.4L112.6 117.4Q116 106 111 97Q103 90 99 80.6Q86 73.6 72 76.6Q65 78.4 61 82Z",
  up: "M55 95Q53 75 65 63.6Q79 50.4 100 50.4Q121 50.4 135 63.6Q147 75 145 95Q145 106 140 111Q120 119 100 119Q80 119 60 111Q55 106 55 95Z",
};
/** The mask, up: from below one sees a little of its hollow. */
const MASK = {
  front:
    "M65 71Q59 52 71 43Q84 36.4 100 36.4Q116 36.4 129 43Q141 52 135 71Q118 79.4 100 79.4Q82 79.4 65 71Z",
  side: "M57 74.6Q46.6 60 54 46.6Q68 35.6 88 40Q104 45 109 62L101.6 80Q87 70 71 71.4Q62 72.4 57 74.6Z",
};
const WINDOW = {
  front:
    "M76 48.6Q100 43.4 124 48.6Q126.6 54.6 125 60.6Q100 55.4 75 60.6Q73.4 54.6 76 48.6Z",
  side: "M57.4 49.6Q63 46 70.6 44.6Q67.4 52 70 60.4Q63.4 61.6 57 64.4Q53.4 57 57.4 49.6Z",
};
const NECK = [
  "M57 111Q100 130 143 111L147 118.6Q100 138 53 118.6Z",
  "M58 104.6Q100 123 142 104.6L144.6 113Q100 132 55.4 113Z",
];
/** A bolt of steel standing on (0, 0), `tall` high. */
const bolt = (tall: number) =>
  `M-5 2L${-6.4} ${-tall * 0.42}L-1.4 ${-tall * 0.36}L-2.4 ${-tall}L6 ${-tall * 0.5}L1.6 ${-tall * 0.52}L5 2Z`;
/** Where the bolts stand and how they lean: two at Stage II, four at III. */
const CROWN: readonly (readonly [...Pt, tall: number, lean: number])[] = [
  [83, 45, 27, -13],
  [70, 53, 21, -26],
];
const CROWN_SIDE: typeof CROWN = [
  [97, 45, 27, 4],
  [73, 43, 21, -22],
];
const crown = (k: Kit, name: string, side: boolean, stage: number) =>
  (side ? CROWN_SIDE : CROWN)
    .slice(0, stage - 1)
    .map(([x, y, tall, lean], i) =>
      group(
        plate(k, `${name}${i}`, bolt(tall), GUNMETAL, {
          span: [-6, -tall * 0.8, 6, 0],
          rim: 1.1,
        }) + rune(GUNMETAL, `M-1 -2L-2 ${-tall * 0.3}`, 0.9),
        `translate(${x} ${y}) rotate(${lean})`,
      ),
    )
    .join("");
/** What stands behind the mask: the insulator and the bolts. */
const mast = (k: Kit, dir: TailorView["dir"], stage: number) => {
  const side = dir === "left",
    skirts = stage < 2 ? 2 : 3;
  const bolts =
    crown(k, "cl", side, stage) +
    (side ? "" : mirrored(crown(k, "cr", side, stage)));
  return (
    // From behind they stand on the cap, not on the mask in front of it.
    (dir === "up" ? group(bolts, "translate(0 10)") : bolts) +
    insulator(
      k,
      "mast",
      side
        ? "translate(84 42) rotate(-6)"
        : `translate(100 ${dir === "up" ? 52 : 40})`,
      skirts,
    )
  );
};
const mask = (k: Kit, cut: "front" | "side") =>
  plate(k, "mask", MASK[cut], GUNMETAL, {
    span: cut === "side" ? [54, 42, 106, 76] : [66, 40, 134, 76],
    rim: 1.6,
    inner:
      line(
        cut === "side" ? "M80 41Q94 52 95 72" : "M72 66Q100 60 128 66",
        GUNMETAL.deep,
        2.4,
      ) +
      nicks(
        GUNMETAL,
        cut === "side" ? "M84 48l4 3M88 47l3 2" : "M114 67l5 2M118 65l3 1",
      ),
  }) +
  opening(k, "window", GUNMETAL, WINDOW[cut], [
    cut === "side" ? 60 : 100,
    54,
    cut === "side" ? 14 : 30,
  ]) +
  line(
    cut === "side" ? "M60.6 51Q59 56 60.6 60" : "M82 51.4Q79.6 54.4 81 57.4",
    "#ffffff",
    1.8,
    0.95,
  );
/** The round hinge it is pushed up on. */
const hinge = (k: Kit, x: number, y: number, narrow = 1) =>
  group(
    plate(k, "hinge", "M0 -8A8 8 0 1 1 0 8A8 8 0 1 1 0 -8Z", GUNMETAL, {
      span: [-6, -7, 6, 7],
      rim: 1.2,
    }) + line("M-3 -3L3 3", INK, 2),
    `translate(${x} ${y}) scale(${narrow} 1)`,
  );
/** The sign on the back of its head: mind the current. */
const sign = (k: Kit) =>
  plate(
    k,
    "sign",
    "M100 66Q103.4 66 105.4 69.4L124 100Q126 105.6 120 106H80Q74 105.6 76 100L94.6 69.4Q96.6 66 100 66Z",
    GUNMETAL,
    { span: [82, 70, 118, 106], rim: 1.7 },
  ) +
  opening(
    k,
    "volt",
    GUNMETAL,
    "M103 73.4L91.4 90.6H98.4L95.6 102L108.6 85.6H101.4Z",
    [100, 88, 16],
  );
const cowl =
  ({ dir }: TailorView) =>
  (k: Kit) => {
    if (dir === "left")
      return (
        plate(k, "cap", CAP.side, GUNMETAL, {
          span: [76, 52, 134, 116],
          inner:
            line("M104 52Q112 74 112 98", GUNMETAL.deep, 2.4) +
            line("M105.4 52Q113.4 74 113.4 98", GUNMETAL.light, 1, 0.7),
        }) +
        rivets(GUNMETAL, [
          [122, 113],
          [135, 111],
          [134, 90],
          [130, 74],
        ]) +
        mask(k, "side") +
        hinge(k, 104, 74)
      );
    if (dir === "up")
      return (
        NECK.map((d, i) =>
          plate(k, `neck${i}`, d, GUNMETAL, {
            span: [60, 106, 134, 128],
            rim: 1.3,
          }),
        ).join("") +
        plate(k, "cap", CAP.up, GUNMETAL, {
          span: [66, 54, 134, 118],
          inner: nicks(GUNMETAL, "M68 82l4 -4M71 86l3 -3M128 98l5 -2"),
        }) +
        rivets(GUNMETAL, [
          [64, 100],
          [68, 72],
          [132, 72],
          [136, 100],
        ]) +
        sign(k)
      );
    return (
      plate(k, "cap", CAP.front, GUNMETAL, { span: [66, 54, 134, 104] }) +
      hinge(k, 61.6, 76, 0.62) +
      mirrored(hinge(k, 61.6, 76, 0.62)) +
      mask(k, "front")
    );
  };
/** The shade the mask throws on the face under it. */
const shade = (dir: "down" | "left") =>
  flat(
    dir === "left"
      ? "M62.4 78Q80 70 100 78L106 92Q92 80 59.8 86Z"
      : "M60 92Q62 78 74 75Q100 69 126 75Q138 78 140 92Q130 80 100 80Q70 80 60 92Z",
    GUNMETAL.deep,
    0.36,
  );
export const headgear = (view: TailorView): TailoredLayers => {
  const { dir, stage } = view;
  return {
    earFar: { over: (k) => (dir === "up" ? "" : mast(k, dir, stage)) },
    head:
      dir === "up"
        ? { keep: "", over: (k) => mast(k, dir, stage) + cowl(view)(k) }
        : { over: (k) => shade(dir) + cowl(view)(k) },
    // The toy magnet on its ear is off: its tail is the coil now.
    flame: { keep: "" },
  };
};
