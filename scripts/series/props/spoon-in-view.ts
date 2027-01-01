/** Cindrake's wooden spoon in the film's own hand, seen from anywhere: ink
 *  round it, flat wood, one shade, one light. In cm, its grip at (0, 0). */
import {
  IN_THE_BOWL,
  PORES,
  THREAD,
  type Ball,
  type InTheBowl,
} from "./spoon-cream";
import { LIP, type Spot } from "./spoon-form";
import {
  INK,
  spoonShapes,
  type Point,
  type Shape,
  type SpoonShapes,
} from "./spoon-shapes";
import { seenIn, type Seen, type SpoonView } from "./spoon-view";

const WOOD = {
    ...{ ink: "#4a2114", flat: "#d79f60", shade: "#b67a45" },
    ...{ light: "#f3cd98", rim: "#e9bd84", grain: "#a96f3d" },
    ...{ hollow: "#c18750", dark: "#a26837", lit: "#d79f60", edge: "#8a5429" },
  } as const,
  CREAM = {
    cream: { flat: "#fffaf0", shade: "#ecd9c4" },
    cake: { flat: "#f3c878", shade: "#dba557" },
    pore: "#c18a45",
  } as const;

const pathOf = (shape: Shape) => {
  const path = new Path2D();
  for (const piece of shape) {
    piece.forEach(([x, y], i) => path[i ? "lineTo" : "moveTo"](x, y));
    path.closePath();
  }
  return path;
};
/** `path` is what is inside the line round it. */
function inked(
  c: CanvasRenderingContext2D,
  path: Path2D,
  flat: string,
  line: number = INK,
) {
  c.lineJoin = c.lineCap = "round";
  c.lineWidth = 2 * line;
  c.strokeStyle = WOOD.ink;
  c.stroke(path);
  c.fillStyle = flat;
  c.fill(path);
}
function paintWood(c: CanvasRenderingContext2D, shapes: SpoonShapes) {
  const fill = (shape: Shape, color: string) => {
    c.fillStyle = color;
    c.fill(pathOf(shape));
  };
  const whole = pathOf(shapes.outline);
  inked(c, whole, WOOD.flat);
  c.save();
  c.clip(whole);
  fill(shapes.shade, WOOD.shade);
  if (shapes.hollow) fill(shapes.rim, WOOD.rim);
  fill(shapes.bright, WOOD.light);
  c.strokeStyle = WOOD.grain;
  c.globalAlpha = 0.6;
  c.lineWidth = 0.34;
  const { grain, hollow } = shapes;
  const lines = (which: readonly Point[][]) => {
    for (const line of which) {
      c.beginPath();
      line.forEach(([x, y]) => c.lineTo(x, y));
      c.stroke();
    }
  };
  lines(grain.outside);
  c.globalAlpha = 1;
  if (hollow) {
    const edge = pathOf([hollow.edge]);
    c.save();
    c.clip(edge);
    c.fillStyle = WOOD.hollow;
    c.fill(edge);
    fill(hollow.dark, WOOD.dark);
    fill(hollow.lit, WOOD.lit);
    c.globalAlpha = 0.45;
    lines(grain.inside);
    c.restore();
    c.lineWidth = 0.5;
    c.strokeStyle = WOOD.edge;
    c.stroke(edge);
  }
  c.restore();
}

/** Where what is in the bowl is seen, if we look into it: in its opening, and
 *  over its lip, where it may bulge out past it. */
const BULGES = 1.35,
  OVER = 9,
  MIDDLE = 30;
function overTheLip(see: (spot: Spot) => Seen): Path2D {
  const flat = (spots: readonly Spot[]): Point[] =>
    spots.map((spot) => {
      const [x, y] = see(spot);
      return [x, y];
    });
  const wider = (up: number) =>
      LIP.map(([along, across, lip]): Spot => [
        MIDDLE + (along - MIDDLE) * BULGES,
        across * BULGES,
        lip + up,
      ]),
    [low, high] = [wider(1), wider(OVER)],
    shape: Shape = [flat(LIP), flat(low), flat(high)];
  low.forEach((_, i) => {
    const j = (i + 1) % low.length,
      side = flat([low[i], low[j], high[j], high[i]]);
    shape.push(isAround(side) ? side : side.toReversed());
  });
  return pathOf(shape.map((it) => (isAround(it) ? it : it.toReversed())));
}
const isAround = (points: readonly Point[]) =>
  points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0) > 0;

/** So far toward the light, against its half, each heap's shade leaves off. */
const SHADED = { x: -0.3, y: -0.4, half: 1.02 } as const,
  /** What lies thinner than this has a thinner line. */
  THIN = 2.05,
  PORE = 0.55;
const round = (x: number, y: number, half: number) => {
  const path = new Path2D();
  path.arc(x, y, half, 0, 2 * Math.PI);
  return path;
};
const heapOf = (balls: readonly SeenBall[], more: number) => {
  const heap = new Path2D();
  for (const { x, y, half } of balls) heap.addPath(round(x, y, half + more));
  return heap;
};
interface SeenBall extends Omit<Ball, "at"> {
  x: number;
  y: number;
}
/** A heap of them, melted into one another, in one line. */
function paintHeap(
  c: CanvasRenderingContext2D,
  balls: readonly SeenBall[],
  { flat, shade }: { flat: string; shade: string },
  line: number,
) {
  const heap = heapOf(balls, -line / 2);
  inked(c, heap, flat, line);
  c.save();
  c.clip(heap);
  // (What is on top of another lies in its own light again.)
  for (const { x, y, half } of balls) {
    c.fillStyle = shade;
    c.fill(round(x, y, half));
    c.fillStyle = flat;
    c.fill(round(x + SHADED.x * half, y + SHADED.y * half, half * SHADED.half));
  }
  c.restore();
}
/** What teeth left of `heap`, with a line where they went through it. */
function bitten(
  c: CanvasRenderingContext2D,
  heap: readonly SeenBall[],
  bites: readonly SeenBall[],
  paint: () => void,
) {
  c.save();
  for (const { x, y, half } of bites) {
    const allBut = round(x, y, half);
    allBut.rect(-FAR, -FAR, 2 * FAR, 2 * FAR);
    c.clip(allBut, "evenodd");
  }
  paint();
  if (bites.length) {
    c.clip(heapOf(heap, INK / 2));
    c.lineWidth = 2 * INK;
    c.strokeStyle = WOOD.ink;
    for (const { x, y, half } of bites) c.stroke(round(x, y, half));
  }
  c.restore();
}
/** Farther than any place of it. */
const FAR = 100;
function paintBalls(
  c: CanvasRenderingContext2D,
  see: (spot: Spot) => Seen,
  balls: readonly Ball[],
) {
  const seen = balls
      .map(({ at, ...ball }) => {
        const [x, y, near] = see(at);
        return { ...ball, x, y, near: near + ball.half };
      })
      .toSorted((a, b) => a.near - b.near),
    line = balls.every(({ half }) => half < THIN) ? INK / 2 : INK,
    [cake, cream, bites] = (["cake", "cream", "bite"] as const).map((of) =>
      seen.filter((ball) => ball.of === of),
    );
  if (cake.length) {
    paintHeap(c, cake, CREAM.cake, line);
    c.fillStyle = CREAM.pore;
    for (const [x, y] of PORES.map(see)) c.fill(round(x, y, PORE));
  }
  bitten(c, cream, bites, () => paintHeap(c, cream, CREAM.cream, line));
}
/** Straight down from the rim, thicker at its end. */
function threadIn(see: (spot: Spot) => Seen): Path2D {
  const [x, y] = see(THREAD.from),
    { long, half } = THREAD,
    path = new Path2D(),
    end = y + long - half;
  path.moveTo(x + 1.6, y - 2.4);
  path.bezierCurveTo(
    x - 1,
    y - 1.6,
    x - 0.5,
    y + 1.5,
    x - 0.5,
    y + long * 0.55,
  );
  path.bezierCurveTo(x - half, end - 1, x - half, end + half, x, end + half);
  path.bezierCurveTo(
    x + half,
    end + half,
    x + half,
    end - 1,
    x + 0.5,
    y + long * 0.55,
  );
  path.bezierCurveTo(x + 0.5, y + 1.8, x + 1.4, y + 1, x + 2.6, y + 0.4);
  path.closePath();
  return path;
}

/** Looked into so far aslant, its near lip stands before what is in it. */
const ASLANT = 0.7;
function paintNearLip(c: CanvasRenderingContext2D, see: (spot: Spot) => Seen) {
  const seen = LIP.map(see),
    middle = see([MIDDLE, 0, 0])[2];
  c.beginPath();
  seen.forEach((a, i) => {
    const b = seen[(i + 1) % seen.length];
    if (a[2] < middle || b[2] < middle) return;
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
  });
  c.lineWidth = INK * 0.8;
  c.strokeStyle = WOOD.ink;
  c.stroke();
}

export function drawSpoon(
  c: CanvasRenderingContext2D,
  view: SpoonView,
  holds?: InTheBowl,
) {
  const see = seenIn(view),
    shapes = spoonShapes(view),
    cream = () => holds && paintBalls(c, see, IN_THE_BOWL[holds]);
  c.save();
  // (Behind the bowl's back: only what stands out past it is seen.)
  if (!shapes.hollow) cream();
  paintWood(c, shapes);
  if (shapes.hollow && holds) {
    if (holds === "scooped") inked(c, threadIn(see), CREAM.cream.flat);
    c.save();
    c.clip(overTheLip(see));
    cream();
    c.restore();
    if (see([0, 0, 1])[2] < ASLANT) paintNearLip(c, see);
  }
  c.restore();
}
