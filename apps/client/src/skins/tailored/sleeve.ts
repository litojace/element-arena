import {
  alongSpine,
  edged,
  flat,
  line,
  smooth,
  type Pt,
  type SpinePoint,
} from "../../champion-redesign/kit";
import type { Spine } from "../../champion-redesign/plush/materials";
import type { RestingArm } from "../../champion-redesign/plush/arm-rest";
import { clothFill, type Fabric } from "./fabric";
import {
  along,
  armhole,
  comesOut,
  outOfBodice,
  showsShoulder,
  type Sewn,
  type Sides,
} from "./armhole";
import { shoulderCloth } from "./bodice";
import { fading, fold, headShade } from "./folds";
import type { Kit, TailoredLayer } from "./types";

/**
 * A sleeve sewn to follow an arm's own spine, resting or raised: it bends at
 * the elbow, bunches on the inside of the bend, has a lit and a shaded side,
 * and ends in a cuff with a thickness that throws its shade on the paw. How
 * it is sewn to the bodice is its armhole's job (armhole.ts).
 */
export interface SleeveCut {
  fabric: Fabric;
  /** The champion's outline, for the lines that run out into the cloth. */
  ink: string;
  /** How much wider than the arm: at the shoulder, the elbow and the hem. */
  ease: readonly [number, number, number];
  /** The cuff's cloth and how much of the sleeve it takes (0 to 1). */
  cuff?: {
    fabric: Fabric;
    share: number;
    line?: string;
    /** On the cuff itself, by where it ends. */
    worn?: (end: SpinePoint) => string;
  };
  /** Drawn on the cloth, inside it, by where it is on the arm. */
  worn?: (spots: readonly SpinePoint[]) => string;
  /** How far the open end bows toward the paw. */
  bow?: number;
  /** How deep the elbow creases. */
  crush?: number;
}
/** The middle of the body, which an arm's outer side faces away from. */
const BODY_MIDDLE = 100;
const LIGHT: Pt = [-0.55, -0.84];
const PLACES = 11;
/** How far an open end bows toward the paw, unless its cut says so. */
const BOW = 3;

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

function sleeve(
  k: Kit,
  name: string,
  arm: Pick<RestingArm, "spine" | "wrist">,
  { fabric, ink, ease, cuff, worn, bow = BOW, crush = 0.75 }: SleeveCut,
  sewn: Sewn,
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
    // A raised arm is straight: its outer side is the one away from the body.
    outer: Side = showsShoulder(sewn)
      ? spots[0].x < BODY_MIDDLE
        ? 1
        : -1
      : inner === 1
        ? -1
        : 1,
    lit = litSide(spots),
    end = spots[PLACES - 1];
  const edge = (way: Side) => spots.map((spot) => beside(spot, way));
  const tip: Pt = [end.x + end.dx * bow, end.y + end.dy * bow];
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
    lower = edge(outer === 1 ? -1 : 1),
    up = [...lower].reverse();
  const { cut, inked, ends } = armhole({ upper: down, lower }, sewn, ink);
  /** Down the upper side, over the open end and up the lower one. */
  const round = ({ upper, lower }: Sides) =>
    smooth(upper, false) +
    lip(down[PLACES - 1], up[0], tip) +
    along([...lower].reverse());
  const shape = `${round(cut)}Z`;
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
      along(up.slice(0, PLACES - start)) +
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
      line(rim, cuff.line ?? cuff.fabric.light, 1.3, 0.95) +
      (cuff.worn?.(end) ?? "");
  }
  // Its shade on the paw keeps inside the paw, which is narrower.
  const paw = { ...end, half: end.half - hem - 0.8 };
  const [pawA, pawB] = [beside(paw, outer), beside(paw, outer === 1 ? -1 : 1)];
  const shade = `M${p(pawA)}${lip(pawA, pawB, [tip[0] + end.dx * 1.6, tip[1] + end.dy * 1.6])}`;
  const cloth = k.form(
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
      (sewn !== "across" ? shoulderCloth(k, fabric) : "") +
      headShade(k, fabric) +
      (worn?.(spots) ?? "") +
      cuffArt,
    { outline: "" },
  );
  /** A place along the arm, 0 its root. */
  const placeAt = (t: number): Pt => {
    const { x, y } = spots[Math.round(t * (PLACES - 1))];
    return [x, y];
  };
  return (
    // The shade the sleeve throws on the paw.
    line(shade, fabric.deep, 3.4, 0.4) +
    (comesOut(sewn) ? outOfBodice(k, name, cloth, sewn, placeAt) : cloth) +
    edged(round(inked)) +
    ends
  );
}

/** All that lies past the middle of the forearm: the paw and its wrist. */
export const pawOf = (arm: Pick<RestingArm, "spine" | "wrist">) => {
  const [{ x, y, dx, dy }] = alongSpine(arm.spine as Spine, 1, [
    arm.wrist * 0.8,
    arm.wrist * 0.8,
  ]);
  const far = 90;
  const at = (on: number, out: number) =>
    `${(x + dx * on - dy * out).toFixed(1)} ${(y + dy * on + dx * out).toFixed(1)}`;
  return `M${at(0, far)}L${at(far, far)}L${at(far, -far)}L${at(0, -far)}Z`;
};
/** Where the lip of its sleeve is, in the middle of the arm. */
const lipOf = (
  arm: Pick<RestingArm, "spine" | "wrist">,
  { bow = BOW }: SleeveCut,
): Pt => {
  const [{ x, y, dx, dy }] = alongSpine(arm.spine as Spine, 1, [
    arm.wrist,
    arm.wrist,
  ]);
  return [x + dx * bow, y + dy * bow];
};
/** An arm in its sleeve, for a costume's layers. */
export const sleeved = (
  name: string,
  arm: Pick<RestingArm, "spine" | "wrist">,
  cut: SleeveCut,
  sewn: Sewn,
): TailoredLayer => ({
  keep: pawOf(arm),
  over: (k) => sleeve(k, name, arm, cut, sewn),
  cuffEnds: lipOf(arm, cut),
});

/** A raised arm's spine, from the shoulder at (0, 0) down to the wrist. */
const RAISED: Spine = [
  [0, -3, 8.2],
  [0, 4, 8.6],
  [0, 11, 8],
  [0, 17, 9.4],
  [0, 26, 12],
];
/** The same `longer`: its forearm takes all of that, its elbow half. */
const stretched = (longer: number): Spine =>
  RAISED.map(([x, y, half], i) => [
    x,
    y + (i < 2 ? 0 : i === 2 ? longer / 2 : longer),
    half,
  ]);
/** The `reach` of a sleeve that covers its arm's shoulder and no more. */
export const ON_SHOULDER = 4;
/**
 * That arm where the champion holds it: turned by `turn` degrees at `at`, or
 * mirrored. `reach`: how much further back its sleeve begins, to lie on the
 * cloth it is sewn to (less than 0: further down the arm, clear of bare fur).
 * `size`: how large its body draws it, and `longer`: how much longer than the
 * shared build's (plush/raised-arm.ts).
 */
export const raisedArm = (
  [x, y]: Pt,
  turn = 0,
  way: Side = 1,
  reach = 0,
  size = 1,
  longer = 0,
): Pick<RestingArm, "spine" | "wrist"> => {
  const a = (turn * Math.PI) / 180,
    [[, root, wide], , ...rest] = stretched(longer),
    from = root - reach;
  const spine: Spine = [
    [0, from, wide],
    [0, (from + rest[0][1]) / 2, 8.6],
    ...rest,
  ];
  return {
    wrist: 0.7,
    spine: spine.map(([lx, ly, half]) => [
      x + way * size * (lx * Math.cos(a) - ly * Math.sin(a)),
      y + size * (lx * Math.sin(a) + ly * Math.cos(a)),
      half * size,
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
