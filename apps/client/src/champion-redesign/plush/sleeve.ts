import { CHAMPION_OUTLINE } from "../../art-outline";
import { mixHex } from "../../champion-markings";
import {
  alongSpine,
  flat,
  line,
  mirroredPath,
  mirroredStrokes,
  path,
  swelling,
  type Pt,
  type SpinePoint,
} from "../kit";
import type { Layers, RedesignView, Sleeve } from "../registry";
import { armShape, type ArmLies, type LineStarts } from "./arm-shape";
import type { Spine } from "./materials";
import type { Kit } from "./soft";

/**
 * The sleeves of a costume (Sleeve, skins/sleeves.ts), drawn on the arm
 * itself so that they bend, rise and turn with it: from the shoulder down to
 * a cuff, the paw bare.
 *
 * A sleeve and the garment's front are one piece of clothing (the owner, 25
 * Dec: closed sleeves read as two hams laid on the shirt). So it starts in the
 * front's own color, no line crosses the shoulder or the armhole, and the line
 * inside it starts at the armpit, from nothing.
 */
export interface SleeveCut {
  /** The cloth, closed; and its line, open at the shoulder. */
  cloth: string;
  edge: string;
  /** Where that line thins to nothing at its ends, each from the line on. */
  ends?: readonly (readonly Pt[])[];
  /** Where the cloth meets the garment's front, for a garment sewn there. */
  armhole?: string;
  /**
   * Of an arm that is drawn whole, what still shows with this on: the paw. (An
   * arm with a spine draws its own: arm-rest.ts.)
   */
  paw?: string;
  /** The cuff, closed: a band round the wrist, bowed toward the paw. */
  cuff: string;
  /** Creases at the elbow. */
  folds: string;
  /** From the front's color, at the shoulder, to the shade at the hem. */
  light: readonly [number, number, number, number];
}
type Cuts = Record<Sleeve["cut"], SleeveCut>;

/** Arms folded on the belly: the shoulder comes from under the chin. */
const FOLDED: Pick<SleeveCut, "armhole" | "ends" | "paw"> = {
  armhole: "M117 139.6Q119 126 116 113.4",
  paw: "M90 137L124 137L124 172L90 172Z",
  ends: [
    [
      [116.4, 141.6],
      [117, 139.6],
      [117.8, 136.6],
      [117.6, 133],
      [116.8, 129.6],
    ],
  ],
};
const FRONT: Cuts = {
  fitted: {
    ...FOLDED,
    cloth:
      "M112.4 113.4Q134 117.6 137.2 137.6Q136.8 151.4 121 155.4L117 139.6Q119 126 116 113.4Z",
    edge: "M112.4 113.4Q134 117.6 137.2 137.6Q136.8 151.4 121 155.4L117 139.6",
    cuff: "M121.8 137.8Q125.6 146 124.8 155.2Q122 156.8 118.6 156.4Q118.6 147 115.6 139.6Q118.4 137.4 121.8 137.8Z",
    folds: "M134 141.6q-4 .6 -6 3.2M132.8 146q-2.8 .6 -4.2 2.4",
    light: [0, 118, 0, 158],
  },
  wide: {
    ...FOLDED,
    cloth:
      "M112.4 113.4Q134 117.6 137.6 138Q139.6 153 129 161.4Q122.4 163.6 118.6 158L116.6 139Q119 126 116 113.4Z",
    edge: "M112.4 113.4Q134 117.6 137.6 138Q139.6 153 129 161.4Q122.4 163.6 118.6 158L116.6 139",
    cuff: "M120.6 137.4Q121.8 148 122.8 156Q125 159 129.4 157.6Q130.8 160.6 129.6 162.6Q121.4 165 118 158.6Q116.8 148 115.2 139.2Q117.4 136.8 120.6 137.4Z",
    folds: "M134.4 141q-3 6 -3.8 13M130 143q-2.4 4 -2.6 8.6",
    light: [0, 118, 0, 164],
  },
};
/**
 * In profile the arm lies across the front: open above both its lines, its
 * cloth clear of the clasp at the collar.
 */
const ACROSS: Pick<SleeveCut, "armhole" | "ends" | "paw"> = {
  armhole:
    "M90 132Q92.4 129 94.6 126Q101.4 124 102 113.4M112.6 133Q113.4 124 111.6 113.4",
  paw: "M60 134H93V170H60Z",
  ends: [
    [
      [87.6, 135.2],
      [88.4, 134.2],
      [90, 131.6],
      [92.2, 127.6],
      [94.8, 124.4],
    ],
    [
      [112, 137],
      [112.6, 133],
      [112.8, 129],
      [111.6, 125.4],
    ],
  ],
};
const SIDE: Cuts = {
  fitted: {
    ...ACROSS,
    cloth:
      "M111.6 113.4L102 113.4Q101.4 124 94.6 126Q92 130 85.6 137L91.4 153.4Q108.6 148.6 112.2 135.4Q114 124 111.6 113.4Z",
    edge: "M88.4 134.2Q87 136 85.6 137L91.4 153.4Q108.6 148.6 112.2 135.4L112.6 133",
    cuff: "M89.4 134.6Q94.4 143 95.4 152.8Q92.4 155 88.8 154.8Q87.6 145.6 83.2 138Q85.8 135 89.4 134.6Z",
    folds: "M108.4 138q-4.4 0 -7 2.8M106.8 142.2q-3.2 .2 -5 2.2",
    light: [0, 118, 0, 158],
  },
  wide: {
    ...ACROSS,
    cloth:
      "M111.6 113.4L102 113.4Q101.4 124 94.6 126Q92 130 85.4 137L88 156Q92 162.6 99.4 160.4Q111.4 151 112.6 136Q114 124 111.6 113.4Z",
    edge: "M88.4 134.2Q87 136 85.4 137L88 156Q92 162.6 99.4 160.4Q111.4 151 112.6 136L112.6 133",
    cuff: "M89 134.8Q91.4 146 92 154Q94.6 157.6 99.2 156.4Q101 159 100.2 161.4Q91 164 87.2 156.8Q86.4 146 83.4 138Q85.6 135 89 134.8Z",
    folds: "M108.6 138q-4 6 -7.4 12.6M104 138q-3 4 -5.4 8.4",
    light: [0, 118, 0, 164],
  },
};
/**
 * On a raised arm (raised-arm.ts): from the shoulder at (0, 0) to the wrist. In
 * profile the shoulder lies on the garment's front, a vest's of another cloth
 * too, so its seam goes all the way round it.
 */
export const RAISED_ARMHOLE = {
  sewn: "M10.7 5Q11.6 -4 4.6 -8.2Q0 -10.4 -4.6 -8.2Q-11.6 -4 -10.7 5",
  /** Round the arm itself, out of a garment with no sleeve. */
  bare: "M8.6 5Q9.8 -3 4 -7Q0 -9 -4 -7Q-9.8 -3 -8.6 5",
};
const LIFTED: Pick<SleeveCut, "armhole" | "ends"> = {
  armhole: RAISED_ARMHOLE.sewn,
  ends: [1, -1].map((way) =>
    (
      [
        [10.4, 8],
        [10.7, 5],
        [10.6, 1.4],
        [9.6, -2.4],
        [7.4, -5.6],
      ] as const
    ).map(([x, y]): Pt => [x * way, y]),
  ),
};
const RAISED: Cuts = {
  fitted: {
    ...LIFTED,
    cloth:
      "M4.6 -8.2Q11.6 -4 10.6 5.6Q10 11 10.4 15H-10.4Q-10 11 -10.6 5.6Q-11.6 -4 -4.6 -8.2Q0 -10.4 4.6 -8.2Z",
    edge: "M10.7 5Q10 11 10.4 15H-10.4Q-10 11 -10.7 5",
    cuff: "M-11.2 11.4Q0 14 11.2 11.4Q12.6 14 11.6 16.8Q0 19.6 -11.6 16.8Q-12.6 14 -11.2 11.4Z",
    folds: "M8.6 6.4q-4 .4 -6 2.6",
    light: [0, -8, 0, 18],
  },
  wide: {
    ...LIFTED,
    cloth:
      "M4.6 -8.2Q11.6 -4 12 4Q12.6 10 15.6 16Q0 20 -13 15.6Q-10.8 11 -10.8 5.6Q-11.6 -4 -4.6 -8.2Q0 -10.4 4.6 -8.2Z",
    edge: "M10.7 5Q12.6 10 15.6 16Q0 20 -13 15.6Q-10.8 11 -10.7 5",
    cuff: "M-12 11.6Q0 15.6 13.6 12Q16.4 14.6 16.8 17Q0 21.6 -14 16.8Q-13.8 13.6 -12 11.6Z",
    folds: "M8 3q1 4 2.4 7.4M3 5q.4 3 1 6",
    light: [0, -8, 0, 20],
  },
};

/** The same light on the other arm. */
const across = ([x1, y1, x2, y2]: SleeveCut["light"]): SleeveCut["light"] =>
  x1 === x2 ? [x1, y1, x2, y2] : [200 - x1, y1, 200 - x2, y2];
/** How wide the seam at an armhole is: a stitch, never an outline. */
export const SEAM = 1.1;
/** The seam where a limb comes out of a garment of this cloth. */
export const stitched = (front: string, armhole: string, width = SEAM) =>
  line(armhole, mixHex(front, "#000000", 0.28), width);
/** And piping along its edge, under the outline. */
const PIPING = 5.4;
/** One sleeve, or the same for the other arm. */
export function sewn(
  k: Kit,
  { front, cloth, ink, trim, piping, seam }: Sleeve,
  { cloth: shape, edge, ends = [], armhole, ...cut }: SleeveCut,
  name: string,
  other = false,
) {
  const shade = mixHex(cloth, "#000000", 0.32);
  const turn = (d: string) => (other ? mirroredPath(d) : d);
  /** The ends of a line this wide along the edge. */
  const thinning = (width: number) =>
    turn(ends.map((end) => swelling(end, width)).join(""));
  const thins = thinning(CHAMPION_OUTLINE);
  return (
    k.form(
      turn(shape),
      k.linear(name, other ? across(cut.light) : cut.light, [
        [0.4, front],
        [0.74, mixHex(cloth, "#ffffff", 0.07)],
        [1, mixHex(cloth, "#000000", 0.14)],
      ]),
      // Clipped to the cloth: half of each shows, inside the outline.
      (seam && armhole ? stitched(front, turn(armhole), SEAM * 2) : "") +
        (piping
          ? line(turn(edge), piping, PIPING) + flat(thinning(PIPING), piping)
          : ""),
      { outline: turn(edge) },
    ) +
    (thins ? flat(thins, ink) : "") +
    (cut.folds &&
      line(other ? mirroredStrokes(cut.folds) : cut.folds, shade, 1.5, 0.7)) +
    (trim ? path(turn(cut.cuff), trim) : "")
  );
}

/**
 * An arm that is drawn whole, in its sleeve. Of the arm only the paw is left:
 * its fur would show where the cloth comes out of the garment's front.
 */
export const sleeved = (
  k: Kit,
  arm: string,
  sleeve: Sleeve,
  cut: SleeveCut,
  name: string,
  other = false,
) =>
  (cut.paw ? k.cut(arm, other ? mirroredPath(cut.paw) : cut.paw) : "") +
  sewn(k, sleeve, cut, name, other);

/** Arms folded on the belly in their sleeves, by layer. */
export const restingSleeves = (
  k: Kit,
  dir: RedesignView,
  sleeve: Sleeve,
  arms: Pick<Layers, "armL" | "armR">,
): Layers =>
  dir === "left"
    ? { armR: sleeved(k, arms.armR ?? "", sleeve, SIDE[sleeve.cut], "sleeve") }
    : {
        armL: sleeved(
          k,
          arms.armL ?? "",
          sleeve,
          FRONT[sleeve.cut],
          "sleeveL",
          true,
        ),
        armR: sleeved(k, arms.armR ?? "", sleeve, FRONT[sleeve.cut], "sleeveR"),
      };
/** A raised arm's, in its own space. */
export const raisedSleeve = (k: Kit, sleeve: Sleeve) =>
  sewn(k, sleeve, RAISED[sleeve.cut], "sleeveUp");

/** How much wider than its tentacle a sleeve is, at the shoulder and the hem. */
const SPINE_EASE: Record<Sleeve["cut"], readonly [number, number]> = {
  fitted: [2, 2.4],
  wide: [2, 6.4],
};
/** A tentacle's cuff: half its length, and how far it bows toward the tip. */
const SPINE_CUFF = { half: 2.3, bow: 3.2, over: 0.9 };
/** The spine point a sleeve on a tentacle ends at: past the first bend. */
const SPINE_WRIST = 2;

/** A band that wraps a tentacle at one place on its spine. */
function wristband({ x, y, half, dx, dy }: SpinePoint) {
  const { half: long, bow, over } = SPINE_CUFF,
    wide = half + over;
  const at = (along: number, across: number) =>
    `${(x + dx * along - dy * across).toFixed(1)} ${(y + dy * along + dx * across).toFixed(1)}`;
  return `M${at(-long, wide)}Q${at(bow - long, 0)} ${at(-long, -wide)}L${at(long, -wide)}Q${at(2 * bow + long, 0)} ${at(long, wide)}Z`;
}
/** An arm in a sleeve that is drawn whole along a spine: its part past the hem. */
export function pastHem(k: Kit, art: string, arm: Spine) {
  const u = SPINE_WRIST / (arm.length - 1),
    [{ x, y, dx, dy }] = alongSpine(arm, 1, [u, u]);
  const at = (along: number, out: number) =>
    `${(x + dx * along - dy * out).toFixed(1)} ${(y + dy * along + dx * out).toFixed(1)}`;
  return k.cut(
    art,
    `M${at(-1, 90)}L${at(90, 90)}L${at(90, -90)}L${at(-1, -90)}Z`,
  );
}
/** The arm down to a hem, `ease` wider than it at the shoulder and the hem. */
function eased(
  arm: Spine,
  hem: number,
  [snug, wide]: readonly [number, number],
) {
  const last = arm.length - 1,
    [end] = alongSpine(arm, 1, [hem, hem]);
  const spots = [
    ...arm.filter((_, i) => i < hem * last - 0.35),
    [end.x, end.y, end.half] as const,
  ];
  return spots.map(
    ([x, y, half], i) =>
      [x, y, half + snug + ((wide - snug) * i) / (spots.length - 1)] as const,
  );
}
/** How an arm lies, for its sleeve: as armShape is asked for the arm itself. */
interface SleevedArm {
  lies?: ArmLies;
  /** Where its cuff closes (0 the shoulder, 1 the paw's end). */
  cuff?: number;
  /** Where the bare arm's lines start, along the arm. */
  starts?: LineStarts;
}
/** A sleeve on an arm that has a spine, down to its cuff. */
export function spineSleeve(
  k: Kit,
  sleeve: Sleeve,
  arm: Spine,
  name: string,
  {
    lies = "behind",
    cuff = SPINE_WRIST / (arm.length - 1),
    starts,
  }: SleevedArm = {},
) {
  const spots = eased(arm, cuff, SPINE_EASE[sleeve.cut]),
    [hem] = alongSpine(spots, 1, [1, 1]),
    [rootX, rootY] = arm[0];
  // Its lines start where the bare arm's do: it is the shorter by its cuff.
  const { fill, edge, ends, armhole } = armShape(
    spots,
    lies,
    starts && [starts[0] / cuff, starts[1] / cuff],
    "hem",
  );
  return sewn(
    k,
    sleeve,
    {
      cloth: fill,
      edge,
      ends,
      armhole,
      cuff: wristband(hem),
      folds: "",
      light: [rootX, rootY, hem.x, hem.y + 4],
    },
    name,
  );
}
