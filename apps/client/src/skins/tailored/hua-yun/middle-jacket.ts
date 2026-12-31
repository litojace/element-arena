import { dot, line, type Pt } from "../../../champion-redesign/kit";
import type { RedesignView } from "../../../champion-redesign/registry";
import { bodice } from "../bodice";
import { drape, sewn, type Drape } from "../drape";
import { clothFill, type Fabric } from "../fabric";
import { standCollar } from "../five-panel";
import { fading, fold, seam } from "../folds";
import type { Kit } from "../types";

/**
 * A jacket that closes down the middle (duijin): a low stand collar, two equal
 * fronts and knotted buttons (pankou), a cord sewn flat on each side and a
 * knot in a loop where they meet. Several of the collection wear one, each cut
 * in its own cloth and length.
 */
export type Side = "front" | "side";
export const sideOf = (dir: RedesignView): Side =>
  dir === "left" ? "side" : "front";

/** To the hip, a little wide: what most of them wear. */
export const HIP: { cut: Record<Side, string>; on: Record<Side, Drape> } = {
  cut: {
    front:
      "M88 108Q79 112 75 120.6Q70.8 131 69.4 143L66.6 157.6Q83 164.4 100 164.4Q117 164.4 133.4 157.6L130.6 143Q129.2 131 125 120.6Q121 112 112 108Z",
    side: "M90 108Q81 112 77.4 121.6Q74 132 73 143L70 157.8Q85 164.6 101 164.6Q117.4 164.6 132.6 157.6L129.6 143Q128 130 122.6 120.6Q118.6 112 112 108Z",
  },
  on: {
    front: drape([
      [108, 82, 118, 4],
      [121, 74.8, 125.2, 5],
      [143, 69.4, 130.6, 6],
      [158, 66.6, 133.4, 6.6],
    ]),
    side: drape([
      [108, 84, 116, 4],
      [121.6, 77.4, 123, 5],
      [143, 73, 129.6, 6],
      [158, 70, 132.6, 6.6],
    ]),
  },
};
/** To the waist, over a skirt. */
export const WAIST: typeof HIP = {
  cut: {
    front:
      "M88 108Q79 112 75 120.6Q71.6 131 70.4 140L68.6 148Q84 154.8 100 154.8Q116 154.8 131.4 148L129.6 140Q128.4 131 125 120.6Q121 112 112 108Z",
    side: "M90 108Q81 112 77.4 121.6Q74.6 131 73.6 140L71.6 148Q86 154.8 101 154.8Q116 154.8 130.6 148L128.8 140Q127.4 130 122.6 120.6Q118.6 112 112 108Z",
  },
  on: {
    front: drape([
      [108, 82, 118, 4],
      [121, 74.8, 125.2, 5],
      [140, 70.4, 129.6, 6],
      [148, 68.6, 131.4, 6.6],
    ]),
    side: drape([
      [108, 84, 116, 4],
      [121.6, 77.4, 123, 5],
      [140, 73.6, 128.8, 6],
      [148, 71.6, 130.6, 6.6],
    ]),
  },
};
/** To the feet, in one length. */
export const LONG: typeof HIP = {
  cut: {
    front:
      "M84 106Q77 111 74.4 119.6Q71.4 133 71.4 148L68 167Q84 172 100 172Q116 172 132 167L128.6 148Q128.6 133 125.6 119.6Q123 111 116 106Z",
    side: "M87 106Q80.4 111 77.6 119.6Q74 133 74 148L70.4 167Q86 172 101.4 172Q117 172 132.4 167L128.6 148Q128.4 133 122.6 119.6Q120 111 113 106Z",
  },
  on: {
    front: drape([
      [108, 80, 120, 5],
      [119.6, 74.4, 125.6, 6],
      [148, 71.4, 128.6, 6],
      [167, 68, 132, 5],
    ]),
    side: drape([
      [108, 84, 116, 5],
      [119.6, 77.6, 122.6, 6],
      [148, 74, 128.6, 6],
      [167, 70.4, 132.4, 5],
    ]),
  },
};
/** Where the two fronts meet: down the middle, which profile turns away. */
export const MIDDLE: Record<Side, number> = { front: 0, side: -0.52 };

/** One knotted button, the cord's ends turned in, round (0, 0). */
export const knotted = (cord: string, { deep }: Fabric) =>
  line("M-6 .9H6", deep, 3.4, 0.55) +
  line("M-6 0H6", deep, 3.6) +
  line("M-5.8 -.2H5.8", cord, 2.1) +
  dot(0, 0, 2.9, 2.9, deep) +
  dot(0, -0.2, 2, 2, cord) +
  dot(-0.6, -0.8, 0.7, 0.6, "#ffffff", 0.85);

export interface MiddleJacket {
  cloth: Fabric;
  collar?: Fabric;
  /** The shirt whose collar stands a little past the jacket's. */
  under: Fabric;
  ink: string;
  shade?: readonly [number, number];
  cut?: typeof HIP;
  /** Its foot at the sides, on its drape. */
  foot?: number;
  /** The buttons' cord, and how far down each is. */
  cord: string;
  buttonsAt: readonly number[];
  /** In place of all that: how it closes, if not down the middle. */
  closing?: (on: Drape) => string;
  /** Printed, sewn or edged on the cloth, under the closing. */
  worn?: (k: Kit, on: Drape, dir: RedesignView) => string;
  /** Tied or hung over the whole of it. */
  over?: (k: Kit, on: Drape, dir: RedesignView) => string;
}
const FOLDS: Record<Side, readonly (readonly [u: number, wide: number])[]> = {
  front: [
    [-0.66, -6],
    [0.62, 7],
    [0.3, 4],
  ],
  side: [
    [0.5, 7],
    [0.08, 5],
  ],
};
export const middleJacket =
  (made: MiddleJacket) => (k: Kit, dir: RedesignView) => {
    const {
      cloth,
      collar = cloth,
      under,
      ink,
      shade = [112, 134],
      cut = HIP,
      foot = 157,
      cord,
      buttonsAt,
    } = made;
    const side = sideOf(dir),
      on = cut.on[side],
      u = MIDDLE[side];
    const folds = FOLDS[side]
      .map(([at, wide], i) =>
        fold(k, `j${i}`, on.down(at, 128, foot + 7), wide, cloth, {
          depth: 0.6,
        }),
      )
      .join("");
    const closing = made.closing
      ? made.closing(on)
      : dir === "up"
        ? seam(on.down(0, 110, foot + 6), cloth, 1.1)
        : seam(on.down(u, 112, foot + 6), cloth, 1.5) +
          buttonsAt
            .map((v) => sewn(knotted(cord, cloth), on.spot(u, v)))
            .join("");
    const sewnOn =
      (made.worn?.(k, on, dir) ?? "") +
      fading(
        k,
        "jfar",
        on.down(0.99, 114, foot + 6),
        12,
        cloth.deep,
        0.5,
        true,
      ) +
      closing;
    return (
      bodice(
        k,
        cut.cut[side],
        clothFill(k, "jacket", cloth, [70, 120, 131, 148]),
        folds,
        { fabric: cloth, ink, shade, sewnOn, seam: side === "front" },
      ) +
      standCollar(k, collar, under, side === "side") +
      (made.over?.(k, on, dir) ?? "")
    );
  };

/** Points along a level of the cloth, for what runs along it. */
export const levelOf = (on: Drape, v: number, count = 13): Pt[] =>
  on.along(v, -1, 1, count);
