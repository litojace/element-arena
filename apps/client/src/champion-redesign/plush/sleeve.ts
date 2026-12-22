import { mixHex } from "../../champion-markings";
import {
  line,
  mirroredPath,
  mirroredStrokes,
  path,
  ribbon,
  ribbonEdge,
} from "../kit";
import type { RedesignView, Sleeve } from "../registry";
import type { Spine } from "./materials";
import type { Kit } from "./soft";

/**
 * The sleeves of a costume (Sleeve, skins/sleeves.ts), drawn on the arm
 * itself so that they bend, rise and turn with it: from the shoulder down to
 * a cuff, the paw bare. A resting arm lies folded on the belly, over the
 * garment's front, so without them the paws would hide most of an outfit.
 * One set of cuts fits the build the soft champions share (TODAY_FIGURE).
 */
export interface SleeveCut {
  /** The cloth, closed; and its line, open at the shoulder. */
  cloth: string;
  edge: string;
  /** The cuff, closed: a band round the wrist, bowed toward the paw. */
  cuff: string;
  /** Creases at the elbow. */
  folds: string;
  /** Where the light and the shade of the cloth start and end. */
  light: readonly [number, number, number, number];
}
type Cuts = Record<Sleeve["cut"], SleeveCut>;

const FRONT: Cuts = {
  fitted: {
    cloth:
      "M116 118.6Q135 121 137.2 137.6Q136.8 151.4 121 155.4L117 139.6Q118.4 135 116 129Z",
    edge: "M121 119.6Q135 121 137.2 137.6Q136.8 151.4 121 155.4L117 139.6Q118.6 134 115.6 126Q114.8 122 117 119",
    cuff: "M121.8 137.8Q125.6 146 124.8 155.2Q122 156.8 118.6 156.4Q118.6 147 115.6 139.6Q118.4 137.4 121.8 137.8Z",
    folds: "M134 141.6q-4 .6 -6 3.2M132.8 146q-2.8 .6 -4.2 2.4",
    light: [0, 118, 0, 158],
  },
  wide: {
    cloth:
      "M116 118.6Q135 121 137.6 138Q139.6 153 129 161.4Q122.4 163.6 118.6 158L116.6 139Q118.4 135 116 129Z",
    edge: "M121 119.6Q135 121 137.6 138Q139.6 153 129 161.4Q122.4 163.6 118.6 158L116.6 139Q118.6 134 115.6 126Q114.8 122 117 119",
    cuff: "M120.6 137.4Q121.8 148 122.8 156Q125 159 129.4 157.6Q130.8 160.6 129.6 162.6Q121.4 165 118 158.6Q116.8 148 115.2 139.2Q117.4 136.8 120.6 137.4Z",
    folds: "M134.4 141q-3 6 -3.8 13M130 143q-2.4 4 -2.6 8.6",
    light: [0, 118, 0, 164],
  },
};
const SIDE: Cuts = {
  fitted: {
    cloth:
      "M107.4 120Q97 118.8 92.4 127.6Q90 133.4 85.6 137L91.4 153.4Q108.6 148.6 112.2 135.4Q114 124 107.4 120Z",
    edge: "M107.4 120Q97 118.8 92.4 127.6Q90 133.4 85.6 137L91.4 153.4Q108.6 148.6 112.2 135.4Q114 124 107.4 120",
    cuff: "M89.4 134.6Q94.4 143 95.4 152.8Q92.4 155 88.8 154.8Q87.6 145.6 83.2 138Q85.8 135 89.4 134.6Z",
    folds: "M108.4 138q-4.4 0 -7 2.8M106.8 142.2q-3.2 .2 -5 2.2",
    light: [0, 118, 0, 158],
  },
  wide: {
    cloth:
      "M107.4 120Q97 118.8 92.4 127.6Q90 133.4 85.4 137L88 156Q92 162.6 99.4 160.4Q111.4 151 112.6 136Q114 124 107.4 120Z",
    edge: "M107.4 120Q97 118.8 92.4 127.6Q90 133.4 85.4 137L88 156Q92 162.6 99.4 160.4Q111.4 151 112.6 136Q114 124 107.4 120",
    cuff: "M89 134.8Q91.4 146 92 154Q94.6 157.6 99.2 156.4Q101 159 100.2 161.4Q91 164 87.2 156.8Q86.4 146 83.4 138Q85.6 135 89 134.8Z",
    folds: "M108.6 138q-4 6 -7.4 12.6M104 138q-3 4 -5.4 8.4",
    light: [0, 118, 0, 164],
  },
};
/** On an arm that holds something out at the side (base.ts, GRIP). */
const GRIP_FRONT: Cuts = {
  fitted: {
    cloth: "M116 120Q134 120.6 142.6 135.4L144.6 140.4L123.4 147L114.4 133Z",
    edge: "M114.4 133L123.4 147L144.6 140.4L142.6 135.4Q134 120.6 116 120",
    cuff: "M120.6 143Q132 141.6 142.6 134.6Q145.8 137.6 146.2 141.4Q135.6 148.4 123.4 149.4Q121 146.6 120.6 143Z",
    folds: "M133 128q-3.4 1.4 -4.4 4M137 132.4q-2.6 1.2 -3.4 3",
    light: [0, 118, 0, 150],
  },
  wide: {
    cloth:
      "M116 120Q134 120.6 142.6 134.4L148.6 141.4Q136 150.6 121.4 152.4Q119 142 114.4 133Z",
    edge: "M114.4 133Q119 142 121.4 152.4Q136 150.6 148.6 141.4L142.6 134.4Q134 120.6 116 120",
    cuff: "M118.6 147Q133 145.4 145.6 136.6Q149.4 139.4 150 142.4Q137 152.8 121 154.4Q119 151 118.6 147Z",
    folds: "M133 128q-3.4 5 -4 11M137.4 132q-2 3.4 -2.2 7",
    light: [0, 118, 0, 154],
  },
};
const GRIP_SIDE: Cuts = {
  fitted: {
    cloth:
      "M97 121.4Q87.2 127.6 90.2 138.2Q94.4 149.6 104.4 153L112.4 134.4Q110.8 131 110.4 128Q105.4 118.4 97 121.4Z",
    edge: "M110.4 128Q105.4 118.4 97 121.4Q87.2 127.6 90.2 138.2Q94.4 149.6 104.4 153L112.4 134.4Q110.8 131 110.4 128",
    cuff: "M100.6 151.6Q107.4 144 109.6 133.4Q112.6 132.8 115 135.4Q113.4 147 106.4 155Q102.6 154.8 100.6 151.6Z",
    folds: "M92.6 137q3.8 -.6 6 1.4M95 141.8q3 -.8 4.8 .6",
    light: [0, 118, 0, 156],
  },
  wide: {
    cloth:
      "M97 121.4Q87.2 127.6 90.2 138.2Q93 150 102.4 158.4Q112 150 114.8 135.4Q110.8 131 110.4 128Q105.4 118.4 97 121.4Z",
    edge: "M110.4 128Q105.4 118.4 97 121.4Q87.2 127.6 90.2 138.2Q93 150 102.4 158.4Q112 150 114.8 135.4Q110.8 131 110.4 128",
    cuff: "M98.8 154.8Q108.6 146 111.2 132.6Q115 132.6 117.4 136Q114.6 152 103 160.4Q99.8 158.6 98.8 154.8Z",
    folds: "M93 138q5 3 7.4 9M97.6 136.4q4 2.6 6 7",
    light: [0, 118, 0, 160],
  },
};
/** On a raised arm (raised-arm.ts): from the shoulder at (0, 0) to the wrist. */
const RAISED: Cuts = {
  fitted: {
    cloth:
      "M4.6 -8.2Q11.6 -4 10.6 5.6Q10 11 10.4 15H-10.4Q-10 11 -10.6 5.6Q-11.6 -4 -4.6 -8.2Z",
    edge: "M4.6 -8.2Q11.6 -4 10.6 5.6Q10 11 10.4 15H-10.4Q-10 11 -10.6 5.6Q-11.6 -4 -4.6 -8.2",
    cuff: "M-11.2 11.4Q0 14 11.2 11.4Q12.6 14 11.6 16.8Q0 19.6 -11.6 16.8Q-12.6 14 -11.2 11.4Z",
    folds: "M8.6 2.4q-4 .4 -6 2.6M8.4 6.6q-3 .2 -4.6 1.8",
    light: [0, -8, 0, 18],
  },
  wide: {
    cloth:
      "M4.6 -8.2Q11.6 -4 12 4Q12.6 10 15.6 16Q0 20 -13 15.6Q-10.8 11 -10.8 5.6Q-11.6 -4 -4.6 -8.2Z",
    edge: "M4.6 -8.2Q11.6 -4 12 4Q12.6 10 15.6 16Q0 20 -13 15.6Q-10.8 11 -10.8 5.6Q-11.6 -4 -4.6 -8.2",
    cuff: "M-12 11.6Q0 15.6 13.6 12Q16.4 14.6 16.8 17Q0 21.6 -14 16.8Q-13.8 13.6 -12 11.6Z",
    folds: "M8 0q1 5 2.6 9.6M3 4q.4 4 1.2 7.4",
    light: [0, -8, 0, 20],
  },
};

/** One sleeve, or the same for the other arm. */
export function sewn(
  k: Kit,
  { cloth, trim, piping }: Sleeve,
  cut: SleeveCut,
  name: string,
  other = false,
) {
  const shade = mixHex(cloth, "#000000", 0.32);
  const turn = (d: string) => (other ? mirroredPath(d) : d);
  return (
    k.form(
      turn(cut.cloth),
      k.linear(name, cut.light, [
        [0, mixHex(cloth, "#ffffff", 0.16)],
        [0.45, cloth],
        [1, mixHex(cloth, "#000000", 0.14)],
      ]),
      // Clipped to the cloth: half of it shows, inside the outline.
      piping ? line(turn(cut.cloth), piping, 5.4) : "",
      { outline: turn(cut.edge) },
    ) +
    line(other ? mirroredStrokes(cut.folds) : cut.folds, shade, 1.5, 0.7) +
    (trim ? path(turn(cut.cuff), trim) : "")
  );
}

/** The sleeves of resting arms, by layer; the right one may hold something. */
export const restingSleeves = (
  k: Kit,
  dir: RedesignView,
  sleeve: Sleeve,
  holds = false,
) =>
  dir === "left"
    ? {
        armR: sewn(k, sleeve, (holds ? GRIP_SIDE : SIDE)[sleeve.cut], "sleeve"),
      }
    : {
        armL: sewn(k, sleeve, FRONT[sleeve.cut], "sleeveL", true),
        armR: sewn(
          k,
          sleeve,
          (holds ? GRIP_FRONT : FRONT)[sleeve.cut],
          "sleeveR",
        ),
      };
/** A raised arm's, in its own space. */
export const raisedSleeve = (k: Kit, sleeve: Sleeve) =>
  sewn(k, sleeve, RAISED[sleeve.cut], "sleeveUp");

/** How much wider than its tentacle a sleeve is, at the shoulder and the hem. */
const SPINE_EASE: Record<Sleeve["cut"], readonly [number, number]> = {
  fitted: [2, 2.4],
  wide: [2, 6.4],
};
/** Half as long as a cuff on a tentacle is. */
const SPINE_CUFF = 2.6;
/** A sleeve on a tentacle: it covers the first bend and leaves the curl bare. */
export function spineSleeve(k: Kit, sleeve: Sleeve, arm: Spine, name: string) {
  const [root, elbow, wrist] = arm;
  const [snug, hem] = SPINE_EASE[sleeve.cut];
  const cloth: Spine = [
    [root[0], root[1], root[2] + snug],
    [elbow[0], elbow[1], elbow[2] + (snug + hem) / 2],
    [wrist[0], wrist[1], wrist[2] + hem],
  ];
  const length = Math.hypot(wrist[0] - elbow[0], wrist[1] - elbow[1]);
  const along = (by: number) =>
    [
      wrist[0] + ((wrist[0] - elbow[0]) / length) * by,
      wrist[1] + ((wrist[1] - elbow[1]) / length) * by,
      wrist[2] + hem + 1,
    ] as const;
  return sewn(
    k,
    sleeve,
    {
      cloth: ribbon(cloth),
      edge: ribbonEdge(cloth),
      cuff: ribbon([along(-SPINE_CUFF), along(SPINE_CUFF)]),
      folds: "",
      light: [0, root[1] - 8, 0, wrist[1] + 12],
    },
    name,
  );
}
