import { definitions } from "../../../champion-redesign/kit";
import type { Kit, Piece } from "../types";
import { arcCurves } from "./arc";

/**
 * Moves finished art up and down by where it lies, as cloth that is pulled or
 * lifted: a hem lets down in the middle, or rises over a tail, and all that is
 * woven, printed and sewn on the cloth goes with it. Works on the SVG a piece
 * has drawn (paths, dots, clips), so no garment needs a second cut for it.
 */
/** How much lower (above 0) the place at (x, y) comes to lie. */
export type Pull = (x: number, y: number) => number;
type Point = [number, number];
type Curve = [Point, Point, Point, Point];
const f = (v: number) => +v.toFixed(2);

const SIZE: Record<string, number> = {
  M: 2,
  L: 2,
  H: 1,
  V: 1,
  C: 6,
  S: 4,
  Q: 4,
  T: 2,
  A: 7,
  Z: 0,
};
const third = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];
const halves = ([a, b, c, d]: Curve): [Curve, Curve] => {
  const ab = third(a, b, 0.5),
    bc = third(b, c, 0.5),
    cd = third(c, d, 0.5),
    abc = third(ab, bc, 0.5),
    bcd = third(bc, cd, 0.5),
    middle = third(abc, bcd, 0.5);
  return [
    [a, ab, abc, middle],
    [middle, bcd, cd, d],
  ];
};
/** Longer curves are cut in shorter ones, which follow the pull closely. */
const LONG = 4;
const shortened = (curve: Curve): Curve[] =>
  Math.hypot(curve[3][0] - curve[0][0], curve[3][1] - curve[0][1]) > LONG
    ? halves(curve).flatMap(shortened)
    : [curve];

/** A path's own steps as curves, in absolute numbers. */
function curvesOf(d: string): (Curve | "Z" | { to: Point })[] {
  const out: (Curve | "Z" | { to: Point })[] = [];
  let at: Point = [0, 0],
    start: Point = [0, 0],
    /** The last curve's second handle, for the smooth ones after it. */
    handle: { of: "C" | "Q"; at: Point } | null = null;
  for (const [, letter, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
    const upper = letter!.toUpperCase(),
      size = SIZE[upper],
      relative = letter !== upper;
    if (size === undefined)
      throw new Error(`warp: cannot follow "${letter}" in the path "${d}"`);
    const numbers = (
      rest!.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? []
    ).map(Number);
    if (!size) {
      out.push("Z");
      at = start;
      handle = null;
      continue;
    }
    for (let i = 0; i + size <= numbers.length; i += size) {
      const own = numbers.slice(i, i + size),
        [ox, oy] = relative ? at : [0, 0];
      const point = (j: number): Point => [own[j]! + ox, own[j + 1]! + oy];
      const straight = (to: Point) =>
        out.push([at, third(at, to, 1 / 3), third(at, to, 2 / 3), to]);
      const bent = (over: Point, to: Point) => {
        out.push([at, third(at, over, 2 / 3), third(to, over, 2 / 3), to]);
        handle = { of: "Q", at: over };
        at = to;
      };
      const curved = (first: Point, second: Point, to: Point) => {
        out.push([at, first, second, to]);
        handle = { of: "C", at: second };
        at = to;
      };
      const reflected = (of: "C" | "Q"): Point =>
        handle?.of === of
          ? [2 * at[0] - handle.at[0], 2 * at[1] - handle.at[1]]
          : at;
      if (upper === "C") curved(point(0), point(2), point(4));
      else if (upper === "S") curved(reflected("C"), point(0), point(2));
      else if (upper === "Q") bent(point(0), point(2));
      else if (upper === "T") bent(reflected("Q"), point(0));
      else if (upper === "A") {
        const to = point(5);
        out.push(...arcCurves(at, own, to));
        at = to;
        handle = null;
      } else {
        const to: Point =
          upper === "H"
            ? [own[0]! + ox, at[1]]
            : upper === "V"
              ? [at[0], own[0]! + oy]
              : point(0);
        if (upper === "M" && !i) {
          out.push({ to });
          start = to;
        } else straight(to);
        at = to;
        handle = null;
      }
    }
  }
  return out;
}
export const pulledPath = (d: string, pull: Pull) => {
  const moved = ([x, y]: Point) => `${f(x)} ${f(y + pull(x, y))}`;
  return curvesOf(d)
    .map((step) => {
      if (step === "Z") return "Z";
      if (!Array.isArray(step)) return `M${moved(step.to)}`;
      return shortened(step)
        .map(([, a, b, to]) => `C${moved(a)} ${moved(b)} ${moved(to)}`)
        .join("");
    })
    .join("");
};

const attribute = (tag: string, name: string) =>
  tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
const put = (tag: string, name: string, value: string | number) =>
  tag.replace(new RegExp(`(\\s${name}=")[^"]*`), `$1${value}`);
const numbersIn = (text: string) =>
  (text.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? []).map(Number);

/** Where a transform puts the point it is given. */
function placedBy(transform: string, [x, y]: Point): Point {
  let at: Point = [x, y];
  const steps = [...transform.matchAll(/(\w+)\(([^)]*)\)/g)].reverse();
  for (const [, kind, inner] of steps) {
    const [a = 0, b = 0, c = 0, d = 0, e = 0, g = 0] = numbersIn(inner!),
      [px, py] = at,
      count = numbersIn(inner!).length;
    if (kind === "translate") at = [px + a, py + b];
    else if (kind === "scale") at = [px * a, py * (count > 1 ? b : a)];
    else if (kind === "matrix") at = [a * px + c * py + e, b * px + d * py + g];
    else if (kind === "rotate") {
      const turn = (a * Math.PI) / 180,
        [dx, dy] = [px - b, py - c];
      at = [
        b + dx * Math.cos(turn) - dy * Math.sin(turn),
        c + dx * Math.sin(turn) + dy * Math.cos(turn),
      ];
    }
  }
  return at;
}
/** Turned round x = 100: still in the same art units, mirrored. */
const MIRROR = /^translate\(200 0\) scale\(-1 1\)$/;
/** A place something drawn starts at. */
const firstPlace = (art: string): Point => {
  const path = art.match(/\sd="[Mm]\s*(-?[\d.]+)[ ,]*(-?[\d.]+)/);
  if (path) return [Number(path[1]), Number(path[2])];
  const dot = art.match(/\scx="(-?[\d.]+)" cy="(-?[\d.]+)"/);
  return dot ? [Number(dot[1]), Number(dot[2])] : [0, 0];
};

/**
 * Pulls all of it. What was drawn in units of its own (a button, a motif sewn
 * on) keeps its shape and goes along whole.
 */
export function pulled(art: string, pull: Pull): string {
  // Clips used inside such a thing are in its own units as well.
  const own = new Set<string>();
  const tags = [...art.matchAll(/<[^>]+>/g)];
  /** For each open group, whether what is in it has units of its own. */
  const groups: boolean[] = [];
  for (const [tag] of tags) {
    if (tag.startsWith("</g")) groups.pop();
    else if (tag.startsWith("<g") && !tag.endsWith("/>")) {
      const turn = attribute(tag, "transform");
      groups.push(!!groups.at(-1) || (!!turn && !MIRROR.test(turn)));
    }
    if (groups.at(-1) && !attribute(tag, "transform"))
      for (const [, id] of tag.matchAll(/url\(#([^)]+)\)/g)) own.add(id!);
  }
  let out = "",
    from = 0,
    /** Whether a clip of its own units is open. */
    foreign = false;
  const open: boolean[] = [];
  for (const { 0: tag, index } of tags) {
    out += art.slice(from, index);
    from = index + tag.length;
    let made = tag;
    const inside = foreign || !!open.at(-1),
      turn = attribute(tag, "transform");
    if (tag.startsWith("<clipPath")) foreign = own.has(attribute(tag, "id")!);
    else if (tag === "</clipPath>") foreign = false;
    else if (tag === "</g>") open.pop();
    else if (!inside && turn && !MIRROR.test(turn)) {
      const [x, y] = placedBy(
        turn,
        /[1-9]/.test(turn.match(/translate\(([^)]*)\)/)?.[1] ?? "") ||
          turn.startsWith("matrix")
          ? [0, 0]
          : firstPlace(art.slice(index)),
      );
      made = put(tag, "transform", `translate(0 ${f(pull(x, y))}) ${turn}`);
    } else if (!inside && tag.startsWith("<path"))
      made = put(tag, "d", pulledPath(attribute(tag, "d")!, pull));
    else if (!inside && /^<(circle|ellipse)/.test(tag)) {
      const [x, y] = [
        Number(attribute(tag, "cx") ?? 0),
        Number(attribute(tag, "cy") ?? 0),
      ];
      made = put(tag, "cy", f(y + pull(x, y)));
    } else if (!inside && tag.startsWith("<rect")) {
      const [x, y, wide, high] = ["x", "y", "width", "height"].map((name) =>
        Number(attribute(tag, name) ?? 0),
      ) as [number, number, number, number];
      made = put(tag, "y", f(y + pull(x + wide / 2, y + high / 2)));
    }
    if (tag.startsWith("<g") && !tag.endsWith("/>"))
      open.push(!!open.at(-1) || (!!turn && !MIRROR.test(turn)));
    out += made;
  }
  return out + art.slice(from);
}

/** A piece's own drawing with its gradients and clips, pulled. */
export const pulledPiece = (k: Kit, piece: Piece, pull: Pull, name: string) => {
  const { id, own } = ownKit(k, name),
    art = piece(own);
  return id && art && pulled(own.take() + art, pull);
};
/** A kit of its own beside another, so that its clips can be pulled too. */
const ownKit = (k: Kit, name: string) => {
  const id = k.url(name).slice(5, -1);
  return {
    id,
    own: {
      ...definitions(id),
      wearer: k.wearer,
      view: k.view,
      cuffEnds: k.cuffEnds,
    } as Kit,
  };
};
