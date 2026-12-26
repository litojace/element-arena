import { line, mirrored } from "../../../champion-redesign/kit";
import { clothFill, type Fabric } from "../fabric";
import { headShade } from "../folds";
import type { Kit, TailorView } from "../types";
import { nicks, plate, rivets, rune, type Steel } from "./steel";

/**
 * The parts every harness on the 2.0 torso is built from: the quilted coat
 * under the plate, the breastplate and its back, a skirt of lames, tassets
 * and a gorget. What makes a knight its own (the breastplate's cut, what is
 * set in it) is given to them.
 */
export interface Metalwork {
  steel: Steel;
  /** The coat worn under the plate. */
  quilt: Fabric;
}
const COAT = {
  front:
    "M84 111Q100 116 116 111Q124.6 116 128.6 128Q133 141 130.6 156Q124 165 100 165Q76 165 69.4 156Q67 141 71.4 128Q75.4 116 84 111Z",
  side: "M86 111Q100 116 114 111Q122 116 126.4 127Q132.4 141 129.6 156Q122 165 101 165Q79 165 72.8 156Q70 141 74 128Q78 116 86 111Z",
};
/** The coat: it hides all fur, and shows only between two plates. */
export const quiltedCoat = (k: Kit, { quilt }: Metalwork, side: boolean) =>
  k.form(
    side ? COAT.side : COAT.front,
    clothFill(k, "quilt", quilt, [72, 120, 128, 160]),
    line(
      "M70 124L92 166M80 116L112 166M94 112L128 160M130 124L108 166M120 116L88 166M106 112L72 160",
      quilt.deep,
      1.6,
      0.8,
    ),
  );

/** How a breastplate is cut from each side. */
export interface BreastCut {
  front: string;
  side: string;
  /** The backplate in profile, behind the arm. */
  sideBack: string;
}
/** One lame of the skirt, `v` its upper edge. */
export const fauld = (
  k: Kit,
  name: string,
  s: Steel,
  v: number,
  half: number,
  x = 100,
) =>
  plate(
    k,
    name,
    `M${x - half} ${v}Q${x} ${v + 9} ${x + half} ${v}L${x + half + 2} ${v + 7}Q${x} ${v + 17} ${x - half - 2} ${v + 7}Z`,
    s,
    { span: [x - half, v, x + half * 0.9, v + 12], rim: 1.2 },
  );
/** A tasset: the plate that hangs over a thigh, ending in a point. */
const TASSET =
  "M104.6 151.4L128.4 147.4Q133.4 156 134.6 164.6L122 171.4L106.6 165Q103.6 158 104.6 151.4Z";
const tasset = (k: Kit, name: string, s: Steel) =>
  plate(k, name, TASSET, s, {
    span: [106, 150, 134, 168],
    inner:
      line("M105 158.6Q119 161 134 155", s.deep, 2.6) +
      line("M105 159.8Q119 162.2 134 156.2", s.light, 1, 0.7),
  }) +
  rivets(
    s,
    [
      [110, 154.6],
      [126, 152],
    ],
    1.3,
  );
export const tassets = (k: Kit, s: Steel, dir: TailorView["dir"]) =>
  dir === "left"
    ? k.cut(
        `<g transform="translate(-19 1)">${tasset(k, "hip", s)}</g>`,
        "M60 100H150V180H60Z",
      )
    : tasset(k, "t1", s) + mirrored(tasset(k, "t2", s));

interface HarnessParts {
  breast: BreastCut;
  /** Set in the breastplate, from the front and in profile. */
  emblem: (k: Kit, side: boolean) => string;
  /** On the backplate. */
  back?: (k: Kit) => string;
  /** Hung from the waist, over the skirt; tassets if left out. */
  hung?: (k: Kit, dir: TailorView["dir"]) => string;
}
/** The whole harness on the body, in one view. */
export const harness = (
  k: Kit,
  metalwork: Metalwork,
  { dir }: TailorView,
  { breast, emblem, back, hung }: HarnessParts,
) => {
  const s = metalwork.steel,
    shade = () => headShade(k, metalwork.quilt, [112, 128]),
    waist = hung?.(k, dir) ?? tassets(k, s, dir);
  if (dir === "left")
    return (
      quiltedCoat(k, metalwork, true) +
      fauld(k, "s2", s, 153, 28, 101) +
      fauld(k, "s1", s, 146.6, 28, 101) +
      plate(k, "backplate", breast.sideBack, s, {
        span: [108, 116, 130, 146],
      }) +
      plate(k, "breast", breast.side, s, {
        span: [72, 116, 116, 148],
        inner: nicks(s, "M94 142l5 2M92 146l4 1") + shade(),
      }) +
      emblem(k, true) +
      waist
    );
  const base =
    quiltedCoat(k, metalwork, false) +
    fauld(k, "s2", s, 153, 30) +
    fauld(k, "s1", s, 146.6, 30);
  if (dir === "up")
    return (
      base +
      plate(k, "breast", breast.front, s, {
        span: [76, 116, 124, 150],
        inner:
          line("M100 112V154", s.deep, 3) +
          line("M101.4 112V154", s.light, 1.1, 0.7) +
          shade(),
      }) +
      rivets(s, [
        [80, 138],
        [120, 138],
      ]) +
      (back?.(k) ?? "") +
      waist
    );
  return (
    base +
    waist +
    plate(k, "breast", breast.front, s, {
      span: [76, 116, 124, 150],
      inner:
        line("M82 128Q84 121 90 119.6", s.edge, 2.6, 0.45) +
        nicks(s, "M112 144l5 -2M114 147l4 -2M78 139l3 3") +
        shade(),
    }) +
    emblem(k, false) +
    rivets(s, [
      [79, 145],
      [121, 145],
    ])
  );
};

/** The gorget: a collar of steel with the knight's light in its seam. */
const GORGET = {
  front:
    "M70 112.6Q100 126 130 112.6L133 121Q117 131.6 100 131.6Q83 131.6 67 121Z",
  side: "M73 112.6Q99 124.6 126 112.6L128.6 120.6Q113 130.6 99 130.6Q85 130.6 70.4 121.4Z",
};
export const gorget =
  ({ dir }: TailorView, s: Steel) =>
  (k: Kit) => {
    const side = dir === "left";
    return (
      plate(k, "gorget", side ? GORGET.side : GORGET.front, s, {
        span: [72, 112, 128, 130],
        rim: 1.4,
      }) +
      rune(
        s,
        side ? "M76 119.4Q99 129 124 119.4" : "M75 119.6Q100 131 125 119.6",
        1.1,
      )
    );
  };
