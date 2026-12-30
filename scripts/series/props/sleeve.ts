/**
 * The sleeve of a coat on an arm the scene bends (built-arm.ts): sewn round the
 * same two bones, a little wider all along and wider still to its end, and
 * turned back there. Across its own body it is open at the shoulder, and the
 * coat's cloth runs on into it, as the game sews one on (skins/tailored).
 * In the body's own art units.
 */
import { CHAMPION_OUTLINE } from "../../../apps/client/src/art-outline";
import { mixHex } from "../../../apps/client/src/champion-markings";
import type { Point } from "../engine/arms";
import { newCanvas } from "../engine/paint";
import { edgeOf, type Jointed } from "./arm-outline";
import type { Lies } from "./limb-fur";
import {
  add,
  curveAt,
  dot,
  drawFadingIn,
  part,
  pathOf,
  toward,
} from "./polyline";

export interface Cloth {
  base: string;
  light: string;
  deep: string;
}
export interface Sleeve {
  cloth: Cloth;
  /** The turned cuff's, if not the coat's own. */
  turned?: Cloth;
  /** How far down the forearm it ends, a share of that, and how much wider it
   *  is there: if not as one that hangs. */
  ends?: number;
  flares?: number;
}

/** How much wider than the arm it is, and at its end. */
const WIDER = 1.24,
  FLARES = 0.34;
/** It ends so far down the forearm, a share of that; its cuff is so deep, and
 *  its end bows so far toward the paw. */
const ENDS = 0.52,
  CUFF = 5,
  BOWS = 2.6;
/** Across its body the cloth comes from nothing over the first of these, and
 *  its lines over the second. */
const OPENS = { cloth: 9, line: 11 } as const;
/** The shade its end throws on the paw, and the crush inside the elbow. */
const SHADE = { wide: 3.2, dark: 0.8 } as const,
  CRUSH = {
    from: 0.3,
    folds: [-3.4, 0.4, 4.2],
    long: 0.95,
    wide: 1.3,
  } as const;

/** An edge as far as the sleeve goes, drawn wider and wider to its end. */
function hemmed(
  line: Point[],
  arm: Jointed,
  out: Point,
  { ends, flares }: { ends: number; flares: number },
) {
  const fore = toward(arm.elbow, arm.paw),
    along = (at: Point) => dot(add(at, arm.elbow, -1), fore);
  let last = line.length - 1;
  while (last > 1 && along(line[last]) > ends) last--;
  return line
    .slice(0, last + 1)
    .map((at) =>
      add(
        at,
        out,
        arm.half * flares * Math.max(0, Math.min(1, along(at) / ends)) ** 1.4,
      ),
    );
}
/** From one side of an open end to the other, bowed toward the paw. */
const lip = (from: Point, to: Point, fore: Point) => {
  const by = add(part(from, to, 0.5), fore, BOWS * 2),
    STEPS = 12;
  return Array.from({ length: STEPS + 1 }, (_, i) =>
    curveAt(from, by, to, i / STEPS),
  );
};
/** Its two edges from the shoulder down, and its cuff. */
export function cutFor(
  bare: Jointed,
  root: number,
  { ends: goes = ENDS, flares = FLARES }: Pick<Sleeve, "ends" | "flares"> = {},
) {
  const arm = { ...bare, half: bare.half * WIDER },
    upper = toward(arm.shoulder, arm.elbow),
    fore = toward(arm.elbow, arm.paw),
    turns = upper.x * fore.y - upper.y * fore.x >= 0 ? 1 : -1,
    inward = { x: -fore.y * turns, y: fore.x * turns },
    outward = { x: -inward.x, y: -inward.y },
    long = Math.hypot(arm.paw.x - arm.elbow.x, arm.paw.y - arm.elbow.y),
    end = { ends: long * goes, flares };
  const inner = hemmed(edgeOf(arm, "inner", root), arm, inward, end),
    outer = hemmed(edgeOf(arm, "outer", root), arm, outward, end),
    /** Where an edge comes to the cuff. */
    cuffAt = (edge: Point[]) => add(edge.at(-1)!, fore, -CUFF);
  return {
    ...{ arm, upper, fore, inward, inner, outer, flares },
    end: lip(inner.at(-1)!, outer.at(-1)!, fore),
    rim: lip(cuffAt(inner), cuffAt(outer), fore),
    bend: Math.acos(Math.max(-1, Math.min(1, dot(upper, fore)))),
  };
}
type Cut = ReturnType<typeof cutFor>;
/** Its forearm's part, corner by corner, from the elbow to past its end.
 *  Folded back up, that lies as near the shoulder as the cloth sewn on there,
 *  and is whole all the same; its inner side goes straight from the elbow to
 *  the cuff's corner, so that what lies at the neck still covers the rest. */
export const pastElbow = ({ arm, fore, inward, end, flares }: Cut): Point[] => {
  const SPARE = 0.5,
    wide = arm.half * (1 + flares),
    inner = add(end[0], inward, SPARE),
    outer = add(end.at(-1)!, inward, -SPARE);
  return [
    add(arm.elbow, inward, wide),
    inner,
    add(inner, fore, BOWS * 2),
    add(outer, fore, BOWS * 2),
    outer,
    add(arm.elbow, inward, -wide),
  ];
};

/** The light is from above, on the viewer's left. */
const LIGHT: Point = { x: -0.55, y: -0.84 };
/** Its cloth across the arm, from the lit edge to the other. */
export function clothOver(
  c: CanvasRenderingContext2D,
  { inner, outer }: Pick<Cut, "inner" | "outer">,
  { base, light, deep }: Cloth,
) {
  const a = inner.at(-1)!,
    b = outer.at(-1)!,
    lit = dot(toward(a, b), LIGHT) < 0,
    [from, to] = lit ? [a, b] : [b, a],
    fill = c.createLinearGradient(from.x, from.y, to.x, to.y);
  for (const [at, color] of [
    [0, mixHex(base, light, 0.4)],
    [0.24, mixHex(base, light, 0.75)],
    [0.52, base],
    [0.86, mixHex(base, deep, 0.6)],
    [1, mixHex(base, deep, 0.35)],
  ] as const)
    fill.addColorStop(at, color);
  return fill;
}
const stroke = (
  c: CanvasRenderingContext2D,
  line: readonly Point[],
  color: string,
  wide: number,
  strong = 1,
) => {
  c.save();
  c.globalAlpha *= strong;
  c.strokeStyle = color;
  c.lineWidth = wide;
  c.lineCap = c.lineJoin = "round";
  c.stroke(pathOf(line));
  c.restore();
};
/** What bunches inside a bent elbow. */
function drawCrush(
  c: CanvasRenderingContext2D,
  { arm, upper, fore, inward, bend }: Cut,
  { deep }: Cloth,
) {
  if (bend < CRUSH.from) return;
  const strong = Math.min(1, (bend - CRUSH.from) / 0.5) * 0.6,
    way = toward({ x: 0, y: 0 }, add(upper, fore));
  for (const at of CRUSH.folds) {
    const from = add(add(arm.elbow, way, at), inward, arm.half),
      to = add(
        add(arm.elbow, way, at * 1.5),
        inward,
        arm.half * (1 - CRUSH.long),
      ),
      by = add(part(from, to, 0.5), way, 1.6);
    stroke(
      c,
      Array.from({ length: 9 }, (_, i) => curveAt(from, by, to, i / 8)),
      deep,
      CRUSH.wide,
      strong,
    );
  }
}
/** Its shade on the arm that comes out of it: before the sleeve itself. */
export function drawSleevesShade(
  c: CanvasRenderingContext2D,
  arm: Jointed,
  /** Of the arm's own fur. */
  shade: string,
  within: Path2D,
  sleeve: Sleeve,
) {
  const { end, fore } = cutFor(arm, 0, sleeve);
  c.save();
  c.clip(within);
  stroke(
    c,
    end.map((at) => add(at, fore, 1)),
    shade,
    SHADE.wide * 2,
    SHADE.dark,
  );
  c.restore();
}
export function drawSleeve(
  c: CanvasRenderingContext2D,
  bare: Jointed,
  sleeve: Sleeve,
  {
    lies,
    root,
    ink,
  }: {
    lies: Lies;
    /** How far behind the shoulder's joint it begins. */
    root: number;
    ink: string;
  },
) {
  const { cloth, turned = cloth } = sleeve,
    open = lies === "across",
    cut = cutFor(bare, root, sleeve),
    { inner, outer, end, rim, arm, upper } = cut,
    shape = pathOf([...inner, ...end, ...[...outer].reverse()]);
  shape.closePath();
  const paint = (on: CanvasRenderingContext2D) => {
    on.save();
    on.clip(shape);
    on.fillStyle = clothOver(on, cut, cloth);
    on.fill(shape);
    drawCrush(on, cut, cloth);
    const cuff = pathOf([...rim, ...[...end].reverse()]);
    cuff.closePath();
    stroke(on, rim, cloth.deep, 3, 0.5);
    on.fillStyle = clothOver(on, cut, turned);
    on.fill(cuff);
    stroke(on, rim, turned.light, 1.2, 0.95);
    on.restore();
  };
  if (open)
    fadingIn(c, paint, {
      ...{ from: arm.shoulder, way: upper, over: OPENS.cloth },
      whole: pathOf(pastElbow(cut)),
    });
  else paint(c);
  const pen = { ink, wide: CHAMPION_OUTLINE },
    thins = open ? OPENS.line : 0;
  drawFadingIn(c, inner, thins, pen);
  drawFadingIn(c, outer, thins, pen);
  stroke(c, end, ink, CHAMPION_OUTLINE);
}
/** Its own: whoever asks for an arm may be drawing on within.ts's. */
let sheet: ReturnType<typeof newCanvas> | undefined;
/** All that `paint` draws, from nothing at `from` to whole `over` further on,
 *  that way; within `whole` nothing of it fades. */
function fadingIn(
  c: CanvasRenderingContext2D,
  paint: (c: CanvasRenderingContext2D) => void,
  {
    from,
    way,
    over,
    whole,
  }: { from: Point; way: Point; over: number; whole: Path2D },
) {
  const { width, height } = c.canvas;
  if (sheet?.canvas.width !== width || sheet.canvas.height !== height)
    sheet = newCanvas(width, height);
  const { c: on } = sheet,
    to = add(from, way, over),
    fades = on.createLinearGradient(from.x, from.y, to.x, to.y),
    FAR = 400;
  on.setTransform(1, 0, 0, 1, 0, 0);
  on.clearRect(0, 0, width, height);
  on.setTransform(c.getTransform());
  paint(on);
  fades.addColorStop(0, "#0000");
  fades.addColorStop(1, "#000");
  on.globalCompositeOperation = "destination-in";
  on.fillStyle = fades;
  on.fillRect(from.x - FAR, from.y - FAR, FAR * 2, FAR * 2);
  on.globalCompositeOperation = "source-over";
  on.save();
  on.clip(whole);
  paint(on);
  on.restore();
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(sheet.canvas, 0, 0);
  c.restore();
}
