import {
  group,
  line,
  mirrored,
  type Pt,
} from "../../../../champion-redesign/kit";
import type { RedesignView } from "../../../../champion-redesign/registry";
import { onTheWing } from "../../../carry-strap";
import { fadedOut } from "../../armhole";
import { plainCloth } from "../../bodice";
import { clothFill } from "../../fabric";
import { fold, headShade } from "../../folds";
import type { Kit } from "../../types";
import { BROWN, INK, LEMON, LOTUS, SHADE } from "./cloth";

/**
 * The gown's sleeves on an owl, whose arms are its wings: short wide caps on
 * the wing itself, so they open and beat with it, its flight feathers free
 * below the three layered edges.
 */
interface Cap {
  shape: string;
  /** Its open end, where the inner gowns show. */
  hem: string;
  /**
   * Where it lies over the gown it is one piece of cloth with: its ink line,
   * open there, the runs that line fades out along (from the line to its tip), and the middle
   * of the plain cloth the two share.
   */
  joined?: { outline: string; ends: readonly (readonly Pt[])[]; root: Pt };
}
/** The viewer's right wing as each view draws it (plush/mystowl.ts). */
const OPEN: Cap = {
    shape:
      "M112 113.4Q142 112 154.4 133.6Q157 139 157 143.6Q150 147 141 142.4Q137 130 114 122Z",
    hem: "M157 143.6Q150 147 141 142.4",
  },
  FOLDED: Cap = {
    shape:
      "M94 126Q97 117.4 108 116.8Q121 116.8 128.6 126.8Q133 134.6 138.4 140.4Q132 149 118.6 148.6Q104 148.4 96.4 141Q92.4 133 94 126Z",
    hem: "M138.4 140.4Q132 149 118.6 148.6Q104 148.4 96.4 141",
    joined: {
      outline:
        "M128.6 126.8Q133 134.6 138.4 140.4Q132 149 118.6 148.6Q104 148.4 96.4 141",
      ends: [
        [
          [129.2, 127.7],
          [128.6, 126.8],
          [126.4, 124.2],
          [123.8, 121.8],
          [120.4, 119.6],
        ],
        [
          [96.8, 141.4],
          [96.4, 141],
          [94.9, 138],
          [93.8, 134.8],
          [93.4, 131],
        ],
      ],
      root: [108, 121],
    },
  },
  CLOSED: Cap = {
    shape:
      "M98.6 115.4Q128 109.4 138.4 129.6Q142 136.6 143.4 142.6Q132 147.4 120 143.6Q108 147.6 98.6 141Z",
    hem: "M143.4 142.6Q132 147.4 120 143.6Q108 147.6 98.6 141",
    joined: {
      outline:
        "M98.6 115.4Q128 109.4 138.4 129.6Q142 136.6 143.4 142.6Q132 147.4 120 143.6Q108 147.6 98.6 141",
      ends: [
        [
          [98.8, 141.2],
          [98.6, 141],
          [98.6, 138.4],
          [98.6, 135.4],
          [98.6, 131.6],
        ],
      ],
      root: [100, 120],
    },
  };
const cap = (k: Kit, name: string, { shape, hem, joined }: Cap) =>
  k.form(
    shape,
    clothFill(k, name, BROWN, [100, 118, 142, 142]),
    fold(
      k,
      `${name}f`,
      [
        [120, 118],
        [128, 128],
        [130, 146],
      ],
      6,
      BROWN,
      { depth: 0.6 },
    ) +
      (joined ? plainCloth(k, `${name}root`, BROWN, joined.root) : "") +
      headShade(k, BROWN, SHADE) +
      line(hem, LOTUS.deep, 11) +
      line(hem, LOTUS.base, 10) +
      line(hem, LEMON.deep, 6.6) +
      line(hem, LEMON.base, 5.8),
    joined && { outline: joined.outline },
  ) + (joined?.ends.map((run) => fadedOut(run, INK)).join("") ?? "");
/** As the owl parts its wings behind over a costume (partedBack). */
const PARTED = "translate(36 0) scale(.8 1) rotate(-5 118 116)";
export const wingCaps = (dir: RedesignView) => (k: Kit) => {
  if (dir === "left") return onTheWing(cap(k, "cap", FOLDED));
  const one = (name: string) =>
    dir === "up" ? group(cap(k, name, CLOSED), PARTED) : cap(k, name, OPEN);
  return onTheWing(one("capR") + mirrored(one("capL")));
};
