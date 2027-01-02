import { edgeOn, roundShape } from "../../props/edge-on";
import {
  dot,
  group,
  line,
  mirrored,
  smooth,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { clothFill } from "../../fabric";
import { lit } from "../../glow";
import type { Kit, TailoredLayers } from "../../types";
import { CARNELIAN, GILT, GOLD } from "../metal";
import { BLUE, INK, STRIPED } from "./cloth";

/**
 * The striped headcloth: smooth over the brow, spread wide behind the cheeks,
 * two pleated ends down the chest, and gathered in one tail at the back.
 */
const cloth = (k: Kit, name: string, d: string, stripes: string, shade = "") =>
  k.form(
    d,
    clothFill(k, name, STRIPED, [62, 58, 146, 116]),
    line(stripes, BLUE, 4) +
      line(stripes, "#8fb0ff", 0.9, 0.6) +
      (shade ? line(shade, STRIPED.deep, 9, 0.45) : ""),
  );
/** Level rows, so that the two sides match. */
const rows = (from: number, to: number, step: number, slope = 0) => {
  let d = "";
  for (let y = from; y <= to; y += step)
    d += `M20 ${y - slope}L100 ${y}L180 ${y - slope}`;
  return d;
};
const WING =
  "M100 60Q142 56 149 78Q153 98 162 113Q164 119 157 122Q146 127 132 124L100 122Z";
const LAPPET =
  "M118 116L137 118Q138.6 128 137 139.6Q129.4 142.6 121.6 140.6Q121 128 118 116Z";
const BROW: Record<RedesignView, readonly Pt[]> = {
  down: [
    [54, 82],
    [66, 74],
    [82, 70],
    [100, 68.6],
    [118, 70],
    [134, 74],
    [146, 82],
  ],
  left: [
    [61, 70.4],
    [72, 68],
    [88, 69],
    [102, 74.4],
    [110.6, 86],
    [112.4, 101],
    [109, 117],
  ],
  up: [],
};
const DOME =
  "M54 83Q53 62 74 55.4Q87 50.6 100 50.6Q113 50.6 126 55.4Q147 62 146 83Q100 56 54 83Z";
const SIDE =
  "M60 71.6Q76 54 98 52Q126 52 134 74Q137.6 92 146 108Q149 117 141 122Q126 127 108 122L109 117Q114 100 110.6 86Q104 72 88 69Q72 66 60 71.6Z";
const BACK =
  "M56 82Q53 62 74 55.4Q87 50.6 100 50.6Q113 50.6 126 55.4Q147 62 144 82Q147 99 156 111Q158 117 151 121Q132 127 122 131Q100 137 78 131Q68 127 49 121Q42 117 44 111Q53 99 56 82Z";
const FAN =
  "M100 48V80M86 48L84 80M114 48L116 80M73 52L69 84M127 52L131 84M60 60L55 88M140 60L145 88";
const band = (dir: "down" | "left") => {
  const d = smooth(BROW[dir], false);
  return (
    line(d, INK, 9.6) +
    line(d, GOLD.deep, 6.8) +
    `<g transform="translate(0 -.7)">${line(d, GILT.base, 5)}</g>` +
    `<g transform="translate(0 -2.2)">${line(d, GOLD.lit, 1.2, 0.95)}</g>`
  );
};
/** Its disc, with the foot of its rays. */
const SUN_RIM = roundShape(10.4);
/** The sun on the brow: a red stone, short rays of gold all round it. */
const sun = ([x, y]: Pt, across = 1) => {
  const ray = (i: number, color: string, wide: number) =>
    `<path d="M0 -7.4V-11.6" stroke="${color}" stroke-width="${wide}" stroke-linecap="round" transform="rotate(${i * 36})"/>`;
  const rays = (color: string, wide: number) =>
    Array.from({ length: 10 }, (_, i) => ray(i, color, wide)).join("");
  return group(
    rays(INK, 5.6) +
      dot(0, 0, 9.4, 9.4, INK) +
      rays(GOLD.base, 3) +
      dot(0, 0, 7.8, 7.8, GOLD.base) +
      lit(
        dot(0, 0, 5.4, 5.4, CARNELIAN) +
          dot(-1.6, -1.8, 1.8, 1.5, "#ffffff", 0.9),
        "#ff7a3c",
        "pulse",
      ),
    `translate(${x} ${y}) scale(${across} 1)`,
  );
};
/** The tail at the back, wound round with a cord. */
const tail = (k: Kit) =>
  cloth(
    k,
    "clothtail",
    "M92 124H108L110.4 146Q100 150 89.6 146Z",
    rows(133, 146, 5.4),
  ) +
  line("M90 126.6Q100 129.6 110 126.6", INK, 7) +
  line("M90 126.4Q100 129.4 110 126.4", GOLD.base, 4.4) +
  line("M90 125.2Q100 128.2 110 125.2", GOLD.lit, 1.1);
export const headcloth = ({ dir }: { dir: RedesignView }): TailoredLayers => {
  if (dir === "up")
    return {
      head: {
        over: (k) => cloth(k, "clothback", BACK, rows(64, 128, 8, 7)) + tail(k),
      },
    };
  if (dir === "left")
    return {
      head: {
        under: (k) =>
          cloth(
            k,
            "lappet",
            "M95 114L117 116Q118 128 116 139.6Q107 142.6 98 140Q98 128 95 114Z",
            rows(124, 138, 5.4),
          ),
        over: (k) =>
          cloth(
            k,
            "clothside",
            SIDE,
            "M78 50L82 72M94 48L98 74M112 48L106 82M128 56L108 92M142 76L110 103M150 94L108 113M154 108L110 122",
          ) +
          band("left") +
          edgeOn(
            { at: [61.4, 66], turn: 30 },
            {
              shape: SUN_RIM,
              wall: GOLD.deep,
              face: sun([0, 0]),
              deep: 2.6,
              wide: 0.5,
            },
          ),
      },
    };
  return {
    head: {
      under: (k) => {
        const wing = cloth(k, "clothwing", WING, rows(84, 122, 8, 5)),
          lappet = cloth(k, "lappet", LAPPET, rows(125, 138, 5.4));
        return lappet + mirrored(lappet) + wing + mirrored(wing);
      },
      over: (k) =>
        cloth(k, "clothdome", DOME, FAN) + band("down") + sun([100, 63.6]),
    },
  };
};
