import { dot, group, line, mirrored } from "../../../../champion-redesign/kit";
import { harness, type BreastCut } from "../../armor/harness";
import { opening, plate, rivets, rune, steelFill } from "../../armor/steel";
import { flapOverTail } from "../../over-tail/flap";
import type { Kit, TailorView } from "../../types";
import { QUILT, STORM } from "./steel";

/** A globose breastplate with the storm in its cleft. */
const BREAST: BreastCut = {
  front:
    "M81 112Q100 121 119 112L121.4 117Q121 125 128.6 131Q131.4 139 127.6 147Q114 153.6 100 153.6Q86 153.6 72.4 147Q68.6 139 71.4 131Q79 125 78.6 117Z",
  side: "M80 113Q98 121 113 113Q115 124 113.6 134Q113 144 116 150.6Q104 154.4 92 153.6Q78 152.6 72.4 146Q69 136 73 126Q75.4 118 80 113Z",
  sideBack:
    "M109 112Q121 114 126.4 127Q130.6 138 129 147.6Q121 151.6 111 151.4Q107 132 109 112Z",
};
/** Rune light along the breastplate's edge, one side of it. */
const SEAM = "M119.6 121.4Q121 127 125.6 131.6";
/** The cleft bolt, round (0, 0). */
const BOLT = "M3.4 -13L-7 2.4H-1.6L-4 13L7 -3.4H1.4L5 -13Z";
const cleft = (k: Kit, at: string, sunk = "") =>
  group(sunk + opening(k, "cleft", STORM, BOLT, [0, 0, 14]), at);
export const plateArmor = (view: TailorView) => (k: Kit) => {
  const size = 0.92 + (view.stage - 1) * 0.06;
  return harness(k, { steel: STORM, quilt: QUILT }, view, {
    breast: BREAST,
    emblem: (k, side) =>
      side
        ? cleft(k, "translate(82 137) scale(.6 .84)")
        : rune(STORM, SEAM, 1.2) +
          mirrored(rune(STORM, SEAM, 1.2)) +
          cleft(
            k,
            `translate(100 138.4) scale(${size})`,
            dot(0, 0, 11, 13.6, STORM.deep, 0.75),
          ),
  });
};
/** The rear plate of its skirt, over the root of its tail, the storm cut in it. */
export const REAR_PLATE = flapOverTail({
  top: 145,
  foot: 163,
  wide: [17.4, 20],
  cut: "point",
  fill: (k) => steelFill(k, "rear", STORM, [82, 146, 118, 166]),
  worn: (k, on, edge) =>
    line(on.level(151), STORM.deep, 3.2) +
    line(on.level(152.4), STORM.light, 1, 0.7) +
    line(edge, STORM.deep, 5.4, 0.7) +
    line(edge, STORM.edge, 2.4, 0.75) +
    group(
      opening(k, "rearcut", STORM, BOLT, [0, 0, 14]),
      "translate(100 161) scale(.5)",
    ),
  hungBy: () =>
    rivets(
      STORM,
      [
        [86.6, 149.2],
        [113.4, 149.2],
      ],
      1.5,
    ),
});
/** They stand out past the arms, and break the line of the shoulder. */
const BROAD = "translate(110 120) scale(1.2 1.1) translate(-110 -120)";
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
/** In profile, the near one lies over the arm's root, under the jaw. */
const NEAR = [
  "M92 126Q106 121 120 128Q122 137 118.6 143Q106 146 94.6 141Q90.6 134 92 126Z",
  "M91 120Q106 114 121.6 121.6Q124 130 121 136Q106 139 93.4 134Q89.4 127 91 120Z",
  "M90 120Q106 121 122.6 119Q125.6 122 123 129Q106 132.4 92 127Q88.4 125 90 120Z",
];
export const pauldrons =
  ({ dir, stage }: TailorView) =>
  (k: Kit) => {
    if (stage < 2) return "";
    if (dir === "left")
      return NEAR.map((d, i) =>
        plate(k, `near${i}`, d, STORM, {
          span: [92, 112, 120, 140],
          rim: 1.4,
        }),
      ).join("");
    return (
      group(pauldron(k, "pr", stage), BROAD) +
      mirrored(group(pauldron(k, "pl", stage), BROAD))
    );
  };
