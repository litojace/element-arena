/**
 * A towel laid over a wet head from the front: soft and thick, over the crown and
 * the roots of both ears, an end down each side of the face. It is pressed and
 * rubbed about, and its ends come after. In rig units about the neck, y down.
 */
import { mixHex } from "../../../../../apps/client/src/champion-markings";
import { clamp, mix } from "../../../engine/time";
import type { DrawsOn } from "../cast/roof-actors";
import { drawFold, line, type At } from "./cloth-folds";
import { penOnHead } from "./on-sheet";

/** What hands do to it: how far pressed down, 0 to 1; how far sent aside on the
 *  crown and how far its ends are out, in rig units to the picture's right. */
export interface Rubbed {
  pressed: number;
  aside: number;
  ends: number;
  /** How far the end on the picture's right is drawn out, by who holds it or by
   *  its own weight, in rig units to the right and down. */
  drawn?: At;
  /** How far its front edge is down over the face, 0 to 1: as it lands there,
   *  and as it slides off. */
  overFace?: number;
}
/** That end when nobody holds it any more: longer than the other. */
export const LONG_END: At = [0, 13];
const LIES: Rubbed = { pressed: 0, aside: 0, ends: 0 };

/** Lying there by itself, as shot 27 leaves it. */
export const HANGS_LONG: Rubbed = { ...LIES, drawn: LONG_END };

interface TowelShape {
  /** Over the crown from the end on the picture's left to the other. */
  outer: readonly At[];
  /** The one end, back along the brow, and the other. */
  right: readonly At[];
  brow: readonly At[];
  left: readonly At[];
  stripes: readonly (readonly At[])[];
  /** Its stripes across what hangs over the face. */
  front: readonly (readonly At[])[];
  folds: readonly (readonly At[])[];
}
const AT_REST: Omit<TowelShape, "front"> = {
  outer: [
    [-29, -8.5],
    [-27.8, -17],
    [-21.6, -25.6],
    [-12.5, -31.6],
    [-4, -31],
    [4.5, -33],
    [14, -30.8],
    [22, -24.8],
    [28.4, -14],
    [30.4, 0.4],
  ],
  right: [
    [30.4, 0.4],
    [26.8, 2.4],
    [23, 1.2],
    [19.2, 3],
  ],
  brow: [
    [19.2, 3],
    [19.4, -8],
    [18.4, -17],
    [13.4, -22.6],
    [7, -24.2],
    [0.6, -21.8],
    [-5, -24.4],
    [-11.4, -24],
    [-17, -17],
    [-18.6, -7],
  ],
  left: [
    [-18.6, -7],
    [-22, -8.8],
    [-25.4, -7.2],
    [-29, -8.5],
  ],
  stripes: [
    [
      [31.4, -3.8],
      [26.6, -2],
      [23, -3],
      [18, -1.4],
    ],
    [
      [31, -7.3],
      [26.4, -5.5],
      [22.8, -6.5],
      [18, -4.9],
    ],
    [
      [-18, -11.2],
      [-22, -13],
      [-25.4, -11.4],
      [-30, -12.6],
    ],
    [
      [-17, -14.6],
      [-21.6, -16.4],
      [-25, -14.8],
      [-30, -16],
    ],
  ],
  folds: [
    [
      [12.4, -28],
      [21, -21],
      [23.4, -9.4],
    ],
    [
      [22.6, -22],
      [27, -13],
      [27.2, -2.6],
    ],
    [
      [-13.4, -27.4],
      [-21, -21],
      [-22.4, -13],
    ],
    [
      [-24, -20],
      [-26, -15],
      [-26, -9.6],
    ],
    [
      [-4.6, -30.4],
      [1, -27],
      [9.6, -27.4],
    ],
    [
      [-12, -28.6],
      [-7, -26],
      [-1, -26],
    ],
  ],
};
/** What is above here lies on the crown, what is below hangs. */
const CROWN = -26,
  END = 3,
  /** Pressed, it is so much lower on the crown and wider at the sides. */
  FLATTER = 2.4,
  WIDER = 0.05,
  /** The long end: right of here, and all drawn out below the second. */
  LONG = { from: 15, rows: [-17, 0] } as const;
/** Where its front edge is, point by point, with the face all under it; and how
 *  far its two stripes are from that edge. */
const OVER_FACE: readonly At[] = [
    [19.2, 4.4],
    [16.6, 6.2],
    [13, 6.8],
    [8.6, 6],
    [4, 7],
    [-0.6, 7.6],
    [-5.4, 6.4],
    [-10, 6.6],
    [-14.4, 4],
    [-18.6, -3],
  ],
  FRONT_STRIPES = [5, 8.6] as const;
/** The towel as hands have it. */
export function towelShape({
  pressed,
  aside,
  ends,
  drawn = [0, 0],
  overFace = 0,
}: Rubbed): TowelShape {
  const at = ([x, y]: At): At => {
      const hangs = clamp((y - CROWN) / (END - CROWN)),
        [from, to] = LONG.rows,
        out = x > LONG.from ? clamp((y - from) / (to - from)) : 0;
      return [
        x * (1 + WIDER * pressed) +
          aside * (1 - hangs) +
          ends * hangs ** 1.3 +
          drawn[0] * out,
        y + FLATTER * pressed * (1 - hangs) + drawn[1] * out,
      ];
    },
    all = (points: readonly At[]) => points.map(at);
  const { outer, right, left, stripes, folds } = AT_REST,
    brow = AT_REST.brow.map(([x, y], i): At => [
      mix(x, OVER_FACE[i][0], overFace),
      mix(y, OVER_FACE[i][1], overFace),
    ]);
  return {
    ...{ outer: all(outer), right: all(right) },
    ...{ brow: all(brow), left: all(left) },
    ...{ stripes: stripes.map(all), folds: folds.map(all) },
    front: FRONT_STRIPES.map((up) =>
      all(brow.map(([x, y]): At => [x, y - up])),
    ),
  };
}

/** What it is made of, on a head or in somebody's mitts. */
export const TOWEL = {
  cloth: { base: "#fff0d6", light: "#fffdf6", deep: "#a98a7c" },
  ...{ stripe: "#4cc3c9", ink: "#46301f" },
} as const;
const { cloth: CLOTH, stripe: STRIPE, ink: INK } = TOWEL,
  /** Its line, a stripe and a fold, in rig units. */
  WIDE = { line: 0.84, stripe: 1.9, shade: 3 } as const,
  FOLD_SIZE = 0.46;
export const towelOnHead =
  (rubbed: Rubbed = LIES): DrawsOn =>
  (on) => {
    const shape = towelShape(rubbed),
      follows = (points: readonly At[]) => line(points).replace("M", "L"),
      all = new Path2D(
        `${line(shape.outer)}${follows(shape.right)}${follows(shape.brow)}${follows(shape.left)}Z`,
      );
    on.c.save();
    const c = penOnHead(on);
    c.lineCap = c.lineJoin = "round";
    const stroke = (d: Path2D, color: string, wide: number) => {
      c.strokeStyle = color;
      c.lineWidth = wide;
      c.stroke(d);
    };
    // Its shade on the brow.
    c.save();
    c.translate(0, 1.1);
    stroke(new Path2D(line(shape.brow)), "#3a1d2c44", WIDE.shade);
    c.restore();
    // (Its line first, as wide again: only what stands past the cloth shows.)
    stroke(all, INK, WIDE.line * 2);
    const { base, light, deep } = CLOTH,
      fill = c.createLinearGradient(-8, -32, 12, 0);
    fill.addColorStop(0, light);
    fill.addColorStop(0.4, base);
    fill.addColorStop(1, mixHex(base, deep, 0.42));
    c.fillStyle = fill;
    c.fill(all);
    c.clip(all);
    // It is thick: its edge turns under along the brow.
    c.globalAlpha = 0.4;
    stroke(new Path2D(line(shape.brow)), deep, 3.4);
    c.globalAlpha = 1;
    for (const it of shape.stripes)
      stroke(new Path2D(line(it)), STRIPE, WIDE.stripe);
    c.globalAlpha = rubbed.overFace ?? 0;
    for (const it of shape.front)
      stroke(new Path2D(line(it)), STRIPE, WIDE.stripe);
    c.globalAlpha = 1;
    for (const it of shape.folds) drawFold(c, it, CLOTH, FOLD_SIZE);
    c.restore();
  };
