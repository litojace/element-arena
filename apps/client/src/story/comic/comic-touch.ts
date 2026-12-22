/**
 * Two figures who touch in a panel (ComicPanel.touch): how far apart they
 * stand comes from their own painted outlines, so any champion in any skin
 * is met where it really is, whatever its shape. The figure to the left
 * looks right; the one to the right reaches it with what it holds foremost
 * (Fawnfare's fork). The point where they meet stands on the actors'
 * shared `spot.x`.
 */
import type { ComicActor, ComicPanel } from "./comic-types";

/** A figure's body on one side, in shares of its picture's height. */
export interface Outline {
  /**
   * Its edge on each row of its picture, from the top down: how far right
   * of the picture's middle it is (under 0: left of it), or undefined on a
   * row with no body.
   */
  edge: readonly (number | undefined)[];
  /**
   * How far above the picture's foot its body ends: over 0 for a skin with
   * sparks or a ring of light on the ground under it.
   */
  foot: number;
}

/**
 * What reaches the other counts from the foremost point back this far (a
 * share of the figure's height): the prongs, not the head behind them.
 */
const FOREMOST = 0.12;
/**
 * Less than this share of a picture under its body is its own thin legs (a
 * bird's), which already stand on the ground.
 */
const LEGS = 0.1;
/** How opaque a pixel is to be part of the figure (0–255). */
const SOLID = 128;
/** The rows a figure is measured on: finer than an outline's own line. */
const ROWS = 200;
/**
 * A body is solid this many rows to each side, and all one piece: a spark,
 * a ring of light with its gems and a whisker are not, so nobody is met at
 * one.
 */
const THICK = 5;

/** Where rows of `a` and `b` meet in the panel: `b`'s row for `a`'s. */
const rowOf = (outline: Outline, up: number) =>
  Math.floor((1 - up) * outline.edge.length);

/**
 * How far right of its place `right` stands to touch `left` `deep` into it
 * (all in shares of the panel's height), and where the two meet, right of
 * `left`'s middle. Undefined if what it reaches with passes `left` by.
 */
export function touching(
  left: { outline: Outline; height: number; bottom: number },
  right: { outline: Outline; height: number; bottom: number },
  deep: number,
) {
  const reach = right.outline.edge;
  const foremost = Math.min(...reach.map((e) => e ?? Infinity));
  let closest: { gap: number; at: number } | undefined;
  reach.forEach((e, row) => {
    if (e === undefined || e > foremost + FOREMOST) return;
    const up = right.bottom + (1 - (row + 0.5) / reach.length) * right.height;
    const met =
      left.outline.edge[rowOf(left.outline, (up - left.bottom) / left.height)];
    if (met === undefined) return;
    const at = met * left.height;
    const gap = e * right.height - at;
    if (!closest || gap < closest.gap) closest = { gap, at };
  });
  return closest && { aside: -closest.gap - deep, at: closest.at };
}

/** 1 for each pixel with only solid ones round it (THICK to each side). */
function coreOf({ width, height, data }: Picture) {
  // How many solid pixels lie above and left of each, itself included.
  const sum = new Int32Array((width + 1) * (height + 1));
  const at = (x: number, y: number) => y * (width + 1) + x;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      sum[at(x + 1, y + 1)] =
        (data[(y * width + x) * 4 + 3] >= SOLID ? 1 : 0) +
        sum[at(x, y + 1)] +
        sum[at(x + 1, y)] -
        sum[at(x, y)];
  const core = new Uint8Array(width * height);
  const across = THICK * 2 + 1;
  for (let y = THICK; y < height - THICK; y++)
    for (let x = THICK; x < width - THICK; x++) {
      const [l, t, r, b] = [x - THICK, y - THICK, x + THICK + 1, y + THICK + 1];
      const solid =
        sum[at(r, b)] - sum[at(l, b)] - sum[at(r, t)] + sum[at(l, t)];
      if (solid === across * across) core[y * width + x] = 1;
    }
  return core;
}

/** The largest piece of a core: the pixels of the body itself. */
function largestPiece(core: Uint8Array, width: number) {
  const seen = new Uint8Array(core.length);
  let largest: number[] = [];
  for (let start = 0; start < core.length; start++) {
    if (!core[start] || seen[start]) continue;
    const piece = [start];
    seen[start] = 1;
    // A core never reaches the picture's edge: no step leaves its row.
    for (let i = 0; i < piece.length; i++)
      for (const step of [-1, 1, -width, width]) {
        const next = piece[i] + step;
        if (!core[next] || seen[next]) continue;
        seen[next] = 1;
        piece.push(next);
      }
    if (piece.length > largest.length) largest = piece;
  }
  return largest;
}

type Picture = Pick<ImageData, "width" | "height" | "data">;
/** The outline of a painted picture on its right or left side. */
export function outlineOf(picture: Picture, side: "left" | "right"): Outline {
  const { width, height } = picture;
  const foremost = new Map<number, number>();
  let last = -1;
  for (const pixel of largestPiece(coreOf(picture), width)) {
    const y = Math.floor(pixel / width),
      x = pixel % width,
      out = side === "left" ? x - THICK : x + THICK + 1,
      so = foremost.get(y) ?? out;
    foremost.set(y, side === "left" ? Math.min(so, out) : Math.max(so, out));
    last = Math.max(last, y);
  }
  const edge = Array.from({ length: height }, (_, y) => {
    const x = foremost.get(y);
    return x === undefined ? undefined : (x - width / 2) / height;
  });
  return { edge, foot: Math.max(0, 1 - (last + 1 + THICK) / height) };
}

/** A painted picture's pixels, at the size it is measured. */
function pixelsOf(canvas: HTMLCanvasElement): Picture {
  const small = document.createElement("canvas");
  small.height = ROWS;
  small.width = Math.round((canvas.width / canvas.height) * ROWS);
  const g = small.getContext("2d", { willReadFrequently: true });
  if (!g) throw new Error("comic-touch: no 2D context to measure a figure");
  g.drawImage(canvas, 0, 0, small.width, small.height);
  return g.getImageData(0, 0, small.width, small.height);
}

/**
 * A figure whose picture reaches below its body, stood on its feet, as
 * tall from them as its data says; its shadow stays on the ground.
 */
function onItsFeet(actor: ComicActor, foot: number): ComicActor {
  if (foot < LEGS) return actor;
  const { spot } = actor;
  const height = spot.height / (1 - foot);
  return {
    ...actor,
    spot: { ...spot, height, bottom: spot.bottom - foot * height },
    ground: { bottom: spot.bottom, height: spot.height },
  };
}

/**
 * The panel's actors, the two who touch moved together so that they meet
 * on their `spot.x`; `picture` gives an actor's painted picture.
 */
export function settleTouch(
  panel: ComicPanel,
  picture: (a: ComicActor) => HTMLCanvasElement | undefined,
): ComicActor[] {
  const { touch, actors } = panel;
  if (!touch) return actors;
  const seen = (who: ComicActor["who"], side: "left" | "right") => {
    const actor = actors.find((a) => a.who === who);
    const canvas = actor && picture(actor);
    if (!actor || !canvas) return undefined;
    const outline = outlineOf(pixelsOf(canvas), side);
    const stood = onItsFeet(actor, outline.foot);
    return {
      actor: stood,
      outline,
      height: stood.spot.height / 100,
      bottom: stood.spot.bottom / 100,
    };
  };
  const on = seen(touch.on, "right"),
    from = seen(touch.from, "left");
  // Its cast didn't paint: the stage has said so, and nothing is shown.
  if (!on || !from) return actors;
  const met = touching(on, from, touch.deep / 100);
  if (!met)
    throw new Error(
      `comic-touch: ${touch.from} passes ${touch.on} by (heights ${from.height}, ${on.height})`,
    );
  const stands = (of: typeof on, right: number): ComicActor => ({
    ...of.actor,
    spot: { ...of.actor.spot, aside: right / of.height },
  });
  const moved = new Map([
    [touch.on, stands(on, -met.at)],
    [touch.from, stands(from, met.aside - met.at)],
  ]);
  return actors.map((a) => moved.get(a.who) ?? a);
}
