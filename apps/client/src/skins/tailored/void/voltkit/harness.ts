import { dot, group, line, mirrored } from "../../../../champion-redesign/kit";
import { clothFill } from "../../fabric";
import { headShade } from "../../folds";
import { nicks, opening, plate, rivets, rune } from "../../armor/steel";
import type { Kit, TailorView } from "../../types";
import { QUILT, STORM } from "./steel";

/**
 * The harness on the body: a quilted coat, a globose breastplate with the
 * storm in its cleft, a skirt of lames and two tassets hung on straps.
 */
const COAT = {
  front:
    "M84 111Q100 116 116 111Q124.6 116 128.6 128Q133 141 130.6 156Q124 165 100 165Q76 165 69.4 156Q67 141 71.4 128Q75.4 116 84 111Z",
  side: "M86 111Q100 116 114 111Q122 116 126.4 127Q132.4 141 129.6 156Q122 165 101 165Q79 165 72.8 156Q70 141 74 128Q78 116 86 111Z",
};
const coat = (k: Kit, side: boolean) =>
  k.form(
    side ? COAT.side : COAT.front,
    clothFill(k, "quilt", QUILT, [72, 120, 128, 160]),
    line(
      "M70 124L92 166M80 116L112 166M94 112L128 160M130 124L108 166M120 116L88 166M106 112L72 160",
      QUILT.deep,
      1.6,
      0.8,
    ),
  );
const BREAST = {
  front:
    "M81 112Q100 121 119 112L121.4 117Q121 125 128.6 131Q131.4 139 127.6 147Q114 153.6 100 153.6Q86 153.6 72.4 147Q68.6 139 71.4 131Q79 125 78.6 117Z",
  side: "M80 113Q98 121 113 113Q115 124 113.6 134Q113 144 116 150.6Q104 154.4 92 153.6Q78 152.6 72.4 146Q69 136 73 126Q75.4 118 80 113Z",
  /** The backplate in profile, behind the arm. */
  sideBack:
    "M109 112Q121 114 126.4 127Q130.6 138 129 147.6Q121 151.6 111 151.4Q107 132 109 112Z",
};
/** The cleft bolt, round (0, 0). */
const BOLT = "M3.4 -13L-7 2.4H-1.6L-4 13L7 -3.4H1.4L5 -13Z";
/** One lame of the skirt, `v` its upper edge. */
const skirt = (k: Kit, name: string, v: number, half: number, x = 100) =>
  plate(
    k,
    name,
    `M${x - half} ${v}Q${x} ${v + 9} ${x + half} ${v}L${x + half + 2} ${v + 7}Q${x} ${v + 17} ${x - half - 2} ${v + 7}Z`,
    STORM,
    { span: [x - half, v, x + half * 0.9, v + 12], rim: 1.2 },
  );
/** A tasset: the plate that hangs over a thigh, ending in a point. */
const TASSET =
  "M104.6 151.4L128.4 147.4Q133.4 156 134.6 164.6L122 171.4L106.6 165Q103.6 158 104.6 151.4Z";
const tasset = (k: Kit, name: string) =>
  plate(k, name, TASSET, STORM, {
    span: [106, 150, 134, 168],
    inner:
      line("M105 158.6Q119 161 134 155", STORM.deep, 2.6) +
      line("M105 159.8Q119 162.2 134 156.2", STORM.light, 1, 0.7),
  }) +
  rivets(
    STORM,
    [
      [110, 154.6],
      [126, 152],
    ],
    1.3,
  );
const shade = (k: Kit) => headShade(k, QUILT, [112, 128]);

export const harness =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    if (dir === "left")
      return (
        coat(k, true) +
        skirt(k, "s2", 153, 28, 101) +
        skirt(k, "s1", 146.6, 28, 101) +
        plate(k, "backplate", BREAST.sideBack, STORM, {
          span: [108, 116, 130, 146],
        }) +
        plate(k, "breast", BREAST.side, STORM, {
          span: [72, 116, 116, 148],
          inner: nicks(STORM, "M94 142l5 2M92 146l4 1") + shade(k),
        }) +
        group(
          opening(k, "cleft", STORM, BOLT, [0, 0, 14]),
          "translate(82 137) scale(.6 .84)",
        ) +
        k.cut(
          group(tasset(k, "hip"), "translate(-19 1)"),
          "M60 100H150V180H60Z",
        )
      );
    if (dir === "up")
      return (
        coat(k, false) +
        skirt(k, "s2", 153, 30) +
        skirt(k, "s1", 146.6, 30) +
        plate(k, "breast", BREAST.front, STORM, {
          span: [76, 116, 124, 150],
          inner:
            line("M100 112V154", STORM.deep, 3) +
            line("M101.4 112V154", STORM.light, 1.1, 0.7) +
            shade(k),
        }) +
        rivets(STORM, [
          [80, 138],
          [120, 138],
        ]) +
        tasset(k, "t1") +
        mirrored(tasset(k, "t2"))
      );
    return (
      coat(k, false) +
      skirt(k, "s2", 153, 30) +
      skirt(k, "s1", 146.6, 30) +
      tasset(k, "t1") +
      mirrored(tasset(k, "t2")) +
      plate(k, "breast", BREAST.front, STORM, {
        span: [76, 116, 124, 150],
        inner:
          line("M82 128Q84 121 90 119.6", STORM.edge, 2.6, 0.45) +
          nicks(STORM, "M112 144l5 -2M114 147l4 -2M78 139l3 3") +
          shade(k),
      }) +
      group(
        dot(0, 0, 11, 13.6, STORM.deep, 0.75) +
          opening(k, "cleft", STORM, BOLT, [0, 0, 14]),
        `translate(100 138.4) scale(${0.92 + (stage - 1) * 0.06})`,
      ) +
      rivets(STORM, [
        [79, 145],
        [121, 145],
      ])
    );
  };

/** The gorget: a collar of two lames with the storm's light between them. */
const GORGET = {
  front:
    "M70 112.6Q100 126 130 112.6L133 121Q117 131.6 100 131.6Q83 131.6 67 121Z",
  side: "M73 112.6Q99 124.6 126 112.6L128.6 120.6Q113 130.6 99 130.6Q85 130.6 70.4 121.4Z",
};
export const gorget =
  ({ dir }: TailorView) =>
  (k: Kit) => {
    const side = dir === "left";
    return (
      plate(k, "gorget", side ? GORGET.side : GORGET.front, STORM, {
        span: [72, 112, 128, 130],
        rim: 1.4,
      }) +
      rune(
        STORM,
        side ? "M76 119.4Q99 129 124 119.4" : "M75 119.6Q100 131 125 119.6",
        1.1,
      )
    );
  };
/** Pauldrons, from Stage II: three lames and a bolt-shaped spike. */
const PAULDRON = [
  "M115 124Q131 121 142 134Q145 141 141.6 147Q133 146 126 140Q118 134 115 124Z",
  "M112 119Q128 113 141 126Q145.6 133 143.6 139.4Q133.6 140 124.6 134Q115 128 112 119Z",
  "M109.6 114.6Q124 105 139 116Q146 123 145.6 131.6Q134 134.6 122.6 129Q112.6 123.6 109.6 114.6Z",
];
const SPIKE = "M126 112L137 103L135 109L151 96L145.4 109L152 109.6L140.6 122Z";
const pauldron = (k: Kit, name: string, stage: number) =>
  PAULDRON.map((d, i) =>
    plate(k, `${name}${i}`, d, STORM, {
      span: [114, 112, 142, 140],
      rim: 1.4,
    }),
  ).join("") +
  (stage === 3
    ? plate(k, `${name}s`, SPIKE, STORM, {
        span: [130, 100, 148, 118],
        rim: 1.2,
      })
    : "") +
  rune(STORM, "M121 121.6Q130 118.4 138.6 126", 1.1) +
  rivets(STORM, [[116.6, 116.4]], 1.3);
/** In profile, the near one lies over the arm's root. */
const NEAR = [
  "M92 126Q106 121 120 128Q122 137 118.6 143Q106 146 94.6 141Q90.6 134 92 126Z",
  "M91 120Q106 114 121.6 121.6Q124 130 121 136Q106 139 93.4 134Q89.4 127 91 120Z",
  "M90.6 113.6Q106 104.6 122.6 113.6Q125.6 122 123 129Q106 132.4 92 127Q88.4 120 90.6 113.6Z",
];
export const pauldrons =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    if (stage < 2) return "";
    if (dir === "left")
      return (
        NEAR.map((d, i) =>
          plate(k, `near${i}`, d, STORM, {
            span: [92, 112, 120, 140],
            rim: 1.4,
          }),
        ).join("") + rune(STORM, "M95 121Q106 116.6 118 121.4", 1.1)
      );
    return pauldron(k, "pr", stage) + mirrored(pauldron(k, "pl", stage));
  };
