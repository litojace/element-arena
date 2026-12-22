/**
 * Named shapes in a champion's drawing that other art can find again: a
 * wing's lobe, an eye-spot, a shell's seam, a leaf scale, a bloom, a star.
 * A mark is a data attribute on the shape and changes nothing about how it
 * looks; a skin finds its champion's marked shapes and restyles them in
 * place (the Goldmends: skins/goldmend-restyle.ts), so it follows the
 * champion's own outline in every view instead of guessing it.
 */
export type MarkKind =
  /** A wing's or shell's outline: one lobe of a wing, a shell's dome. */
  | "lobe"
  /** An eye-spot on a wing (its outer ring). */
  | "spot"
  /** A seam line across a shell or a stone. */
  | "seam"
  /** One leaf scale. */
  | "scale"
  /** A flower (a group of petals). */
  | "bloom"
  /** A star or sparkle on a wing. */
  | "star"
  /** A lit tip (an antenna's bulb). */
  | "tip"
  /** A banded stroke (a ringed tail's rings). */
  | "band";

export type Pt = [number, number];

/**
 * Marks the first shape in `svg` (a path, ellipse or circle) as `kind`;
 * `at` is its centre (and size) where a restyle needs it, as the shape's own
 * numbers can't say it (a sparkle's path).
 */
export function mark(svg: string, kind: MarkKind, at?: readonly number[]) {
  const attrs = ` data-mark="${kind}"${at ? ` data-at="${at.map((v) => +v.toFixed(2)).join(" ")}"` : ""}`;
  return svg.replace(/^<(path|ellipse|circle)\b/, `<$1${attrs}`);
}

/** Wraps `svg` (several shapes, a flower's petals) in a group marked as `kind`. */
export const markGroup = (svg: string, kind: MarkKind, at: readonly number[]) =>
  `<g data-mark="${kind}" data-at="${at.map((v) => +v.toFixed(2)).join(" ")}">${svg}</g>`;

/** A marked shape found in a layer. */
export interface Marked {
  /** The whole element (a self-closing shape, or a group with its content). */
  svg: string;
  /** Its outline, for a path. */
  d?: string;
  /** Its ellipse, for an ellipse or circle. */
  ellipse?: { cx: number; cy: number; rx: number; ry: number };
  /** The numbers the mark carries (`mark`'s `at`). */
  at?: number[];
}

const SHAPE = (kind: MarkKind) =>
  new RegExp(
    `<(path|ellipse|circle)\\b[^>]*data-mark="${kind}"[^>]*/>|<g data-mark="${kind}"[^>]*>.*?</g>`,
    "g",
  );
const attr = (el: string, name: string) =>
  new RegExp(`\\s${name}="([^"]*)"`).exec(el)?.[1];

function parse(svg: string): Marked {
  const num = (name: string) => Number(attr(svg, name) ?? NaN);
  const at = attr(svg, "data-at")?.split(" ").map(Number);
  const head = svg.startsWith("<g") ? "" : svg;
  const ellipse = /^<(ellipse|circle)/.test(head)
    ? {
        cx: num("cx"),
        cy: num("cy"),
        rx: num("rx") || num("r"),
        ry: num("ry") || num("r"),
      }
    : undefined;
  return { svg, d: head ? attr(head, "d") : undefined, ellipse, at };
}

/**
 * A layer's own drawing and what follows it: a skin's pattern laid over a
 * part comes after it as a mask holding a copy of the part, whose marks are
 * not the part's.
 */
const ownArt = (layer: string): [string, string] => {
  const cut = layer.indexOf("<mask");
  return cut < 0 ? [layer, ""] : [layer.slice(0, cut), layer.slice(cut)];
};

/**
 * The layer with `art` drawn after the last shape marked `kind` (that `pick`
 * passes), at the end
 * of the group that holds it: in that shape's own coordinates, whatever
 * wraps it (a profile part's group, a tail mirrored from behind), over what
 * the group draws after it. Unchanged when nothing is marked `kind`.
 */
export function drawBesideMark(
  layer: string,
  kind: MarkKind,
  art: string,
  /** Which marked shape: the last that passes (the last of all by default). */
  pick: (m: Marked) => boolean = () => true,
): string {
  const [own, rest] = ownArt(layer);
  const last = [...own.matchAll(SHAPE(kind))]
    .filter((m) => pick(parse(m[0])))
    .pop();
  if (!last || !art) return layer;
  const tags = /<g\b[^>]*>|<\/g>/g;
  tags.lastIndex = (last.index ?? 0) + last[0].length;
  let depth = 0,
    at = own.length;
  for (let m = tags.exec(own); m; m = tags.exec(own)) {
    if (m[0] !== "</g>") {
      if (!m[0].endsWith("/>")) depth++;
    } else if (depth-- === 0) {
      at = m.index;
      break;
    }
  }
  return own.slice(0, at) + art + own.slice(at) + rest;
}

/** The shapes marked `kind` in a layer, in drawing order. */
export function findMarks(layer: string, kind: MarkKind): Marked[] {
  return [...ownArt(layer)[0].matchAll(SHAPE(kind))].map((m) => parse(m[0]));
}

/**
 * The layer with each shape marked `kind` replaced by `fn(shape)` (return
 * `shape.svg` plus more to draw over it, in the same place in the layer and
 * so in the same coordinates).
 */
export function restyleMarks(
  layer: string,
  kind: MarkKind,
  fn: (m: Marked) => string,
): string {
  const [own, rest] = ownArt(layer);
  return own.replace(SHAPE(kind), (el) => fn(parse(el))) + rest;
}
