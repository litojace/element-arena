import {
  alongSpine,
  flat,
  line,
  smooth,
  type Pt,
  type SpinePoint,
} from "../../champion-redesign/kit";
import type { Spine } from "../../champion-redesign/plush/materials";
import type { RestingArm } from "../../champion-redesign/plush/arm-rest";
import { clothFill, type Fabric } from "./fabric";
import { fading, fold } from "./folds";
import type { Kit } from "./types";

/**
 * A sleeve sewn to follow an arm's own spine, resting or raised: it bends at
 * the elbow, bunches on the inside of the bend, has a lit and a shaded side,
 * and ends in a cuff with a thickness that throws its shade on the paw. At
 * the shoulder it has no outline: it is sewn to the bodice along a seam.
 */
export interface SleeveCut {
  fabric: Fabric;
  /** How much wider than the arm: at the shoulder, the elbow and the hem. */
  ease: readonly [number, number, number];
  /** The cuff's cloth and how much of the sleeve it takes (0 to 1). */
  cuff?: { fabric: Fabric; share: number; line?: string };
  /** Drawn on the cloth, inside it, by where it is on the arm. */
  worn?: (spots: readonly SpinePoint[]) => string;
  /** How far the open end bows toward the paw. */
  bow?: number;
  /** How deep the elbow creases. */
  crush?: number;
}
const LIGHT: Pt = [-0.55, -0.84];
const PLACES = 11;

type Side = 1 | -1;
const beside = ({ x, y, half, dx, dy }: SpinePoint, way: number): Pt => [
  x - dy * half * way,
  y + dx * half * way,
];
/** The side of the arm that faces the light. */
const litSide = (spots: readonly SpinePoint[]): Side => {
  const { dx, dy } = spots[Math.floor(PLACES / 2)];
  return -dy * LIGHT[0] + dx * LIGHT[1] > 0 ? 1 : -1;
};
/** The side it bends toward. */
const innerSide = (spots: readonly SpinePoint[]): Side => {
  const a = spots[1],
    b = spots[PLACES - 2];
  return a.dx * b.dy - a.dy * b.dx > 0 ? 1 : -1;
};

export function sleeve(
  k: Kit,
  name: string,
  arm: Pick<RestingArm, "spine" | "wrist">,
  { fabric, ease, cuff, worn, bow = 3, crush = 0.75 }: SleeveCut,
  /** Which sides have no outline by the shoulder, and for how many places. */
  open: Partial<Record<"outer" | "inner", number>> = {},
) {
  const [root, elbow, hem] = ease;
  const spots = alongSpine(arm.spine as Spine, PLACES, [0, arm.wrist]).map(
    (spot, i) => {
      const t = i / (PLACES - 1);
      const wide =
        t < 0.5
          ? root + (elbow - root) * t * 2
          : elbow + (hem - elbow) * ((t - 0.5) * 2) ** 1.5;
      return { ...spot, half: spot.half + wide };
    },
  );
  const inner = innerSide(spots),
    outer: Side = inner === 1 ? -1 : 1,
    lit = litSide(spots),
    end = spots[PLACES - 1],
    first = spots[0];
  const edge = (way: Side) => spots.map((spot) => beside(spot, way));
  const tip: Pt = [end.x + end.dx * bow, end.y + end.dy * bow];
  const cap: Pt = [
    first.x - first.dx * first.half * 2.2,
    first.y - first.dy * first.half * 2.2,
  ];
  const p = ([x, y]: Pt) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  /** The open end's near lip: it bows toward the paw. */
  const lip = (from: Pt, to: Pt, at: Pt) => {
    const mid: Pt = [
      2 * at[0] - (from[0] + to[0]) / 2,
      2 * at[1] - (from[1] + to[1]) / 2,
    ];
    return `Q${p(mid)} ${p(to)}`;
  };
  const down = edge(outer),
    up = edge(inner).reverse();
  const shape =
    smooth(down, false) +
    lip(down[PLACES - 1], up[0], tip) +
    smooth(up, false).replace(/^M\S+ [^C]+/, "") +
    `Q${p(cap)} ${p(down[0])}Z`;
  const outline =
    smooth(down.slice(open.outer ?? 0), false) +
    lip(down[PLACES - 1], up[0], tip) +
    smooth(up.slice(0, PLACES - (open.inner ?? 0)), false).replace(
      /^M\S+ [^C]+/,
      "",
    );
  const armhole = `M${p(up[PLACES - 1])}Q${p(cap)} ${p(down[0])}`;
  // Across the middle of the arm, from the lit side to the other.
  const middle = spots[5],
    [ax, ay] = beside(middle, lit),
    [bx, by] = beside(middle, -lit);
  const span = [ax, ay, bx, by].map((v) => +v.toFixed(1)) as [
    number,
    number,
    number,
    number,
  ];
  const bends = [5, 6.4, 7.8].map((at, i) => {
    const spot = spots[Math.round(at)];
    const from = beside(spot, inner),
      to = beside({ ...spot, half: spot.half * (0.1 + i * 0.12) }, -inner);
    const bent: Pt = [
      (from[0] + to[0]) / 2 + spot.dx * 1.6,
      (from[1] + to[1]) / 2 + spot.dy * 1.6,
    ];
    return fold(k, `${name}e${i}`, [from, bent, to], inner * -3.4, fabric, {
      depth: crush,
      crease: 1.5,
    });
  });
  const shadeEdge = edge(lit === 1 ? -1 : 1);
  let cuffArt = "";
  if (cuff) {
    const start = Math.round((PLACES - 1) * (1 - cuff.share));
    const at = spots[start];
    const top: Pt = [at.x + at.dx * bow, at.y + at.dy * bow];
    const band =
      smooth(down.slice(start), false) +
      lip(down[PLACES - 1], up[0], tip) +
      smooth(up.slice(0, PLACES - start), false).replace(/^M\S+ [^C]+/, "") +
      lip(up[PLACES - 1 - start], down[start], top) +
      "Z";
    const rim = `M${p(up[PLACES - 1 - start])}${lip(up[PLACES - 1 - start], down[start], top)}`;
    const [cx, cy] = beside(end, lit),
      [ex, ey] = beside(end, -lit);
    cuffArt =
      line(rim, fabric.deep, 3.4, 0.55) +
      flat(
        band,
        clothFill(k, `${name}c`, cuff.fabric, [
          +cx.toFixed(1),
          +cy.toFixed(1),
          +ex.toFixed(1),
          +ey.toFixed(1),
        ]),
      ) +
      line(rim, cuff.line ?? cuff.fabric.light, 1.3, 0.95);
  }
  // Its shade on the paw keeps inside the paw, which is narrower.
  const paw = { ...end, half: end.half - hem - 0.8 };
  const [pawA, pawB] = [beside(paw, outer), beside(paw, inner)];
  const shade = `M${p(pawA)}${lip(pawA, pawB, [tip[0] + end.dx * 1.6, tip[1] + end.dy * 1.6])}`;
  return (
    // The shade the sleeve throws on the paw.
    line(shade, fabric.deep, 3.4, 0.4) +
    k.form(
      shape,
      clothFill(k, name, fabric, span),
      fading(
        k,
        `${name}d`,
        shadeEdge,
        (lit === 1 ? 1 : -1) * middle.half * 1.1,
        fabric.deep,
        0.62,
        true,
      ) +
        bends.join("") +
        line(armhole, fabric.deep, 2.6, 0.6) +
        (worn?.(spots) ?? "") +
        cuffArt,
      { outline },
    )
  );
}

/** A raised arm's spine, from the shoulder at (0, 0) down to the wrist. */
const RAISED: Spine = [
  [0, -3, 8.2],
  [0, 4, 8.6],
  [0, 11, 8],
  [0, 17, 9.4],
  [0, 26, 12],
];
/** That arm where the champion holds it: turned by `turn` degrees at `at`, or mirrored. */
export const raisedArm = (
  [x, y]: Pt,
  turn = 0,
  way: Side = 1,
): Pick<RestingArm, "spine" | "wrist"> => {
  const a = (turn * Math.PI) / 180;
  return {
    wrist: 0.7,
    spine: RAISED.map(([lx, ly, half]) => [
      x + way * (lx * Math.cos(a) - ly * Math.sin(a)),
      y + lx * Math.sin(a) + ly * Math.cos(a),
      half,
    ]),
  };
};
/** The other arm of a pair: the same spine mirrored, so the light stays put. */
export const otherArm = ({
  spine,
  wrist,
}: Pick<RestingArm, "spine" | "wrist">): Pick<
  RestingArm,
  "spine" | "wrist"
> => ({ wrist, spine: spine.map(([x, y, half]) => [200 - x, y, half]) });
