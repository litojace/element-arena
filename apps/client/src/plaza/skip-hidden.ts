/**
 * Draw a scene without what lies wholly under something solid
 * (docs/network-performance.md, "Heat").
 *
 * While `paint` runs, the canvas is asked at each draw whether all of it
 * would land in the hidden part; then it is left out. What reaches past that
 * part is drawn whole, as ever, so what shows is the same picture, and no
 * drawing code has to know how far its things reach. A picture or a fill that
 * covers all of the hidden part (the ground, the night) is drawn in the four
 * pieces round it.
 *
 * (Clipping the scene instead was tried: round the hidden part in one clip
 * the GPU worked harder than with none; in four strips the page ran the whole
 * scene four times over.)
 */

/** A part of the canvas in its own whole pixels: right and bottom are past it. */
export interface Part {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Smoothed edges reach this far past a shape (canvas px). */
const EDGE = 2;

/** The canvas round `hidden`: above it, below it, left and right of it. */
export function piecesRound(hidden: Part, width: number, height: number) {
  const { left, top, right, bottom } = hidden;
  return [
    { left: 0, top: 0, right: width, bottom: top },
    { left: 0, top: bottom, right: width, bottom: height },
    { left: 0, top, right: left, bottom },
    { left: right, top, right: width, bottom },
  ].filter((p) => p.right > p.left && p.bottom > p.top);
}

/** Where a box, placed by `m`, lands on the canvas. */
function landing(m: DOMMatrix, x: number, y: number, w: number, h: number) {
  const midX = m.a * (x + w / 2) + m.c * (y + h / 2) + m.e,
    midY = m.b * (x + w / 2) + m.d * (y + h / 2) + m.f,
    halfW = (Math.abs(m.a * w) + Math.abs(m.c * h)) / 2,
    halfH = (Math.abs(m.b * w) + Math.abs(m.d * h)) / 2;
  return {
    left: midX - halfW,
    top: midY - halfH,
    right: midX + halfW,
    bottom: midY + halfH,
  };
}

/** How far inside `outer` the box lies; negative: it reaches past it. */
const depthIn = (outer: Part, box: Part) =>
  Math.min(
    box.left - outer.left,
    box.top - outer.top,
    outer.right - box.right,
    outer.bottom - box.bottom,
  );

type Draws =
  | "drawImage"
  | "fillRect"
  | "beginPath"
  | "moveTo"
  | "lineTo"
  | "quadraticCurveTo"
  | "bezierCurveTo"
  | "arcTo"
  | "arc"
  | "ellipse"
  | "rect"
  | "roundRect"
  | "fill"
  | "stroke";
/** Those draws, whatever each one takes. */
type Drawing = Record<Draws, (...args: never[]) => void>;
type Native = Record<Draws, (...args: unknown[]) => void>;

/** The canvas's draws, each leaving out what `hidden` would cover. */
function sparingDraws(g: CanvasRenderingContext2D, hidden: Part): Drawing {
  // (Looked up at each draw, not held: a test that counts the canvas's draws
  // replaces them on the prototype.)
  const native = Object.getPrototypeOf(g) as Native,
    // The Plaza's own way with pictures, if it has one (kept-shrinks.ts).
    drawImage = g.drawImage as Native["drawImage"],
    { width, height } = g.canvas;

  /** How deep in the hidden part all of the path lies so far. (One begun
   *  before this one started isn't known, so it is drawn.) */
  let depth = -1;
  const reaches = (x: number, y: number, w = 0, h = 0) => {
    if (depth < 0) return;
    depth = Math.min(
      depth,
      depthIn(hidden, landing(g.getTransform(), x, y, w, h)),
    );
  };
  /** Pass a step of a path on, once `note` has told how far it reaches. */
  const step =
    (name: Draws, note: (...at: number[]) => void) =>
    (...at: number[]) => {
      note(...at);
      native[name].apply(g, at);
    };
  /** How far a stroke reaches past its path (canvas px). */
  const strokeReach = () => {
    const m = g.getTransform(),
      scale = Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)),
      corner = g.lineJoin === "miter" ? Math.max(g.miterLimit, 2) : 2;
    return (g.lineWidth / 2) * scale * corner;
  };
  /** (A shape handed over as a Path2D is not one this has followed.) */
  const shape =
    (name: "fill" | "stroke", reach: () => number) =>
    (...how: unknown[]) => {
      const followed = typeof how[0] !== "object";
      if (followed && depth > EDGE && depth > EDGE + reach()) return;
      native[name].apply(g, how);
    };

  const pieces = piecesRound(hidden, width, height).map((p) => {
    const piece = new Path2D();
    piece.rect(p.left, p.top, p.right - p.left, p.bottom - p.top);
    return piece;
  });
  /** `draw` what fills a box, as far as it shows. */
  const inBox = (
    [x, y, w, h]: [number, number, number, number],
    draw: () => void,
  ) => {
    const m = g.getTransform(),
      lands = landing(m, x, y, w, h);
    if (depthIn(hidden, lands) > EDGE) return;
    const upright = (!m.b && !m.c) || (!m.a && !m.d);
    if (!upright || depthIn(lands, hidden) < EDGE) return draw();
    for (const piece of pieces) {
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clip(piece);
      g.setTransform(m);
      draw();
      g.restore();
    }
  };

  return {
    drawImage: (picture: CanvasImageSource, ...at: number[]) => {
      const size = picture as { width: number; height: number },
        [x, y, w = size.width, h = size.height] =
          at.length > 4 ? at.slice(4) : at;
      inBox([x, y, w, h], () => drawImage.call(g, picture, ...at));
    },
    fillRect: (...box: [number, number, number, number]) =>
      inBox(box, () => native.fillRect.apply(g, box)),
    beginPath: () => {
      depth = Infinity;
      native.beginPath.call(g);
    },
    moveTo: step("moveTo", (x, y) => reaches(x, y)),
    lineTo: step("lineTo", (x, y) => reaches(x, y)),
    // A curve keeps within the hull of its points.
    quadraticCurveTo: step("quadraticCurveTo", (cx, cy, x, y) => {
      reaches(cx, cy);
      reaches(x, y);
    }),
    bezierCurveTo: step("bezierCurveTo", (cx, cy, dx, dy, x, y) => {
      reaches(cx, cy);
      reaches(dx, dy);
      reaches(x, y);
    }),
    // (Its curve can begin past its points: never left out.)
    arcTo: step("arcTo", () => (depth = -1)),
    arc: step("arc", (x, y, r) => reaches(x - r, y - r, 2 * r, 2 * r)),
    ellipse: step("ellipse", (x, y, rx, ry) => {
      const r = Math.max(rx, ry);
      reaches(x - r, y - r, 2 * r, 2 * r);
    }),
    rect: step("rect", reaches),
    roundRect: step("roundRect", (x, y, w, h) => reaches(x, y, w, h)),
    fill: shape("fill", () => 0),
    stroke: shape("stroke", strokeReach),
  };
}

/** Have `paint` draw on `g` all but what lies wholly in `hidden`. */
export function drawAllBut(
  g: CanvasRenderingContext2D,
  hidden: Part,
  paint: () => void,
) {
  const own = Object.getOwnPropertyDescriptors(g),
    sparing = sparingDraws(g, hidden);
  Object.assign(g, sparing);
  try {
    paint();
  } finally {
    for (const name of Object.keys(sparing) as Draws[])
      if (own[name]) Object.defineProperty(g, name, own[name]);
      else delete (g as Partial<Drawing>)[name];
  }
}
