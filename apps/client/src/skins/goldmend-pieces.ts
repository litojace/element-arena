import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import type { Kit } from "./modern-designs";
import { svgPoints } from "./svg-points";

/**
 * New Goldmend pieces that take the place of a champion's own part (owner,
 * 14 Dec: "Chữ m ko thay đổi hẳn bộ phận của tướng à?"): each is designed
 * for the set, with its own shape, never the old outline repainted. A shell
 * or a tail is placed where the old part sat in that view (the box of the
 * part's main shape, its first path); a mantle over the back by the torso
 * (the kit's cut box). Everything is drawn in the canvas's own units.
 *
 * Feathers that lie over each other are drawn as tiers of scallops cut to
 * the piece's outline: at battle size they read as plumage, where many
 * small feathers read as a mesh (first draft of pass 1b).
 */
export type GoldmendPiece =
  | "feather-shell"
  | "folded-plate"
  | "plumage"
  | "fan-tail"
  | "garden"
  | "wing-arm";

type Pt = [number, number];
interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
interface Box extends Rect {
  /** Everything the layer draws. */
  all: Rect;
  /** The main shape's first point (a tail's root, an arm's shoulder). */
  start: Pt;
}
/** What a piece is drawn from: the old part's box, the view's kit, a clip id, the stage. */
interface Place {
  box: Box;
  k: Kit;
  id: string;
  grown: boolean;
}

const INK = GLAZE.ink;
const DEEP = "#c9a24e";
const IVORY = "#f1e6c8";
const PALE = "#eef0f5";

/**
 * Where a layer's own part sits, in canvas units (the layer's own
 * scale-and-move wrapper applied): the box of its main shape (its first),
 * the box of everything the part draws, and the first shape's first point
 * (a tail's root, an arm's shoulder).
 */
function measure(drawn: string): Box | null {
  // The part's own art: a skin's pattern laid over it comes after, masked.
  const layer = drawn.split("<mask")[0];
  const m = /^<g transform="matrix\(([^)]+)\)">/.exec(layer)?.[1];
  const [a, , , d, e, f] = m
    ? m.split(/[\s,]+/).map(Number)
    : [1, 0, 0, 1, 0, 0];
  const toCanvas = (pts: Pt[]) =>
    pts.map(([x, y]): Pt => [a * x + e, d * y + f]);
  const first = /<(path|ellipse)\b[^>]*>/.exec(layer)?.[0];
  const main = first ? toCanvas(svgPoints(first)) : [];
  if (!main.length) return null;
  return {
    ...boxOf(main),
    all: boxOf(toCanvas(svgPoints(layer))),
    start: main[0],
  };
}
function boxOf(pts: Pt[]): Rect {
  const xs = pts.map((p) => p[0]),
    ys = pts.map((p) => p[1]);
  return {
    x0: Math.min(...xs),
    y0: Math.min(...ys),
    x1: Math.max(...xs),
    y1: Math.max(...ys),
  };
}

const P = (x: number, y: number) => `${r1(x)} ${r1(y)}`;
const path = (
  d: string,
  fill: string,
  stroke: string = INK,
  width = 1.1,
  extra = "",
) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"${extra}/>`;
const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${P(cx - rx, cy)}A${r1(rx)} ${r1(ry)} 0 1 0 ${P(cx + rx, cy)}A${r1(rx)} ${r1(ry)} 0 1 0 ${P(cx - rx, cy)}Z`;
const clipped = (id: string, outline: string, art: string) =>
  `<clipPath id="${id}"><path d="${outline}"/></clipPath><g clip-path="url(#${id})">${art}</g>`;

/** One feather from (x, y) along angle `a` (radians), round-tipped, a gold quill. */
function feather(
  x: number,
  y: number,
  a: number,
  len: number,
  w: number,
  fill: string,
) {
  const dx = Math.cos(a),
    dy = Math.sin(a),
    nx = -dy,
    ny = dx;
  const at = (al: number, ac: number) =>
    P(x + dx * al + nx * ac, y + dy * al + ny * ac);
  return (
    path(
      `M${at(0, -w * 0.22)}C${at(len * 0.35, -w * 0.62)} ${at(len * 0.92, -w * 0.58)} ${at(len, 0)}C${at(len * 0.92, w * 0.58)} ${at(len * 0.35, w * 0.62)} ${at(0, w * 0.22)}Z`,
      fill,
      INK,
      1,
    ) +
    `<path d="M${at(w * 0.3, 0)}L${at(len * 0.82, 0)}" fill="none" stroke="${GLAZE.giltDark}" stroke-width="0.8" stroke-linecap="round"/>`
  );
}

/**
 * Tiers of scalloped feathers over a box, the top tier last (it lies over
 * the one below), each tier's fill from `fills` in turn, its feathers'
 * edges in gold; `pointed` gives each scallop a leaf's point.
 */
function tiers(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  rows: number,
  across: number,
  fills: string[],
  pointed = false,
) {
  let out = "";
  const h = (y1 - y0) / rows;
  for (let r = rows - 1; r >= 0; r--) {
    const top = y0 + r * h - h * 0.2,
      edge = y0 + (r + 1) * h,
      n = across + 1,
      w = (x1 - x0) / across,
      left = x0 - (r % 2 ? w / 2 : w);
    let tips = "";
    for (let i = 0; i < n + 1; i++) {
      const a = left + i * w,
        b = a + w;
      tips += pointed
        ? `Q${P(a + w * 0.1, edge + h * 0.55)} ${P(a + w / 2, edge + h * 0.62)}Q${P(b - w * 0.1, edge + h * 0.55)} ${P(b, edge)}`
        : `Q${P(a, edge + h * 0.62)} ${P(a + w / 2, edge + h * 0.62)}Q${P(b, edge + h * 0.62)} ${P(b, edge)}`;
    }
    const right = left + (n + 1) * w;
    out += path(
      `M${P(left, top)}L${P(left, edge)}${tips}L${P(right, top)}Z`,
      fills[r % fills.length],
      INK,
      1,
    );
    out += `<path d="M${P(left, edge - 1.2)}${tips.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${x} ${r1(+y - 1.2)}`)}" fill="none" stroke="${GLAZE.gilt}" stroke-width="0.9" stroke-linecap="round"/>`;
  }
  return out;
}

/** A raised gold rim round an outline: ink, gold, a white glint inside. */
const rim = (d: string, grown: boolean) =>
  path(d, "none", INK, grown ? 5 : 4.4) +
  path(d, "none", GLAZE.gilt, grown ? 3.2 : 2.6) +
  path(d, "none", GLAZE.white, 0.7, ' opacity=".8"');

/** A gold-mended crack down a piece, the set's mark. */
function mend(x: number, y0: number, y1: number) {
  const h = y1 - y0;
  const d = `M${P(x, y0)}L${P(x + 3, y0 + h * 0.3)}L${P(x - 2, y0 + h * 0.55)}L${P(x + 2, y0 + h * 0.8)}`;
  return (
    path(d, "none", GLAZE.giltDark, 2.2) + path(d, "none", GLAZE.gilt, 1.1)
  );
}

/**
 * Terradon's shell remade as a golden dome sculpted of overlapping
 * feathers: a ruff of feather tips round its edge, a raised gold rim, a
 * crest of feathers standing along its top, a gold-mended crack.
 */
function featherShell({ box: b, id, grown }: Place) {
  const cx = (b.x0 + b.x1) / 2,
    cy = (b.y0 + b.y1) / 2,
    rx = ((b.x1 - b.x0) / 2) * 1.02,
    ry = ((b.y1 - b.y0) / 2) * 1.02;
  const dome = ellipse(cx, cy, rx, ry);
  let ruff = "";
  const n = grown ? 18 : 15;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    ruff += feather(
      cx + Math.cos(a) * rx * 0.8,
      cy + Math.sin(a) * ry * 0.8,
      a,
      Math.min(rx, ry) * 0.38,
      9,
      i % 2 ? GLAZE.white : GLAZE.gilt,
    );
  }
  let crest = "";
  const c = grown ? 5 : 3;
  for (let i = 0; i < c; i++) {
    const t = i / (c - 1) - 0.5;
    const len = ry * (grown ? 0.75 : 0.55) * (1 - Math.abs(t) * 0.5);
    crest += feather(
      cx + t * rx * 0.5,
      cy - ry * 0.82,
      -Math.PI / 2 + t * 1.1,
      len,
      9,
      i % 2 ? GLAZE.gilt : GLAZE.white,
    );
  }
  return (
    ruff +
    crest +
    path(dome, DEEP) +
    clipped(
      `${id}-dome`,
      dome,
      tiers(cx - rx, cx + rx, cy - ry, cy + ry, grown ? 4 : 3, 4, [
        GLAZE.white,
        IVORY,
        GLAZE.gilt,
      ]),
    ) +
    mend(cx + rx * 0.25, cy - ry * 0.7, cy + ry * 0.6) +
    rim(dome, grown)
  );
}

/**
 * Wombolder's boulder remade as an ivory-and-gold plate shaped as two
 * wings folded over its back, meeting down the spine: the feathers in
 * tiers to the primaries' points, a gold rim on each wing.
 */
function foldedPlate({ box: b, id, grown }: Place) {
  const cx = (b.x0 + b.x1) / 2,
    w = ((b.x1 - b.x0) / 2) * 1.02,
    top = b.y0,
    bot = b.y1,
    mid = (top + bot) / 2;
  const half = (s: number) => {
    const X = (v: number) => cx + s * v;
    // A folded wing: round at the shoulder, its primaries' point low and in.
    const shape = `M${P(X(1), top + 6)}C${P(X(w * 0.6), top - 4)} ${P(X(w * 1.08), top)} ${P(X(w * 1.04), mid)}C${P(X(w), bot - 4)} ${P(X(w * 0.5), bot + 2)} ${P(X(w * 0.14), bot + 6)}C${P(X(w * 0.2), mid + 8)} ${P(X(1), mid)} ${P(X(1), top + 6)}Z`;
    const x0 = Math.min(X(0), X(w * 1.1)),
      x1 = Math.max(X(0), X(w * 1.1));
    return (
      path(shape, IVORY) +
      clipped(
        `${id}-${s > 0 ? "r" : "l"}`,
        shape,
        tiers(
          x0,
          x1,
          top - 2,
          bot + 6,
          grown ? 4 : 3,
          3,
          [GLAZE.gilt, GLAZE.white, IVORY, PALE],
          true,
        ),
      ) +
      rim(shape, grown)
    );
  };
  return half(-1) + half(1) + mend(cx, top + 4, mid);
}

/**
 * Pangrove's leaf scales remade as gold feather-scales lying like plumage:
 * a mantle over its back (from the front, showing past its sides), each
 * scale with a leaf's point, a gold rim.
 */
function plumage({ k, id, grown }: Place) {
  const cy = (k.T + k.B) / 2 + 2,
    ry = (k.B - k.T) / 2 + 4,
    cx = k.C - k.side * k.W * 0.85,
    rx = k.side ? k.W * 0.95 : k.W * 1.25,
    top = cy - ry;
  // A mantle: round across the shoulders, to a point down the back.
  const shape = `M${P(cx - rx, top + ry * 0.4)}C${P(cx - rx, top - 2)} ${P(cx + rx, top - 2)} ${P(cx + rx, top + ry * 0.4)}C${P(cx + rx, cy + ry * 0.7)} ${P(cx + rx * 0.3, cy + ry)} ${P(cx, cy + ry * 1.08)}C${P(cx - rx * 0.3, cy + ry)} ${P(cx - rx, cy + ry * 0.7)} ${P(cx - rx, top + ry * 0.4)}Z`;
  return (
    path(shape, DEEP) +
    clipped(
      `${id}-mantle`,
      shape,
      tiers(
        cx - rx,
        cx + rx,
        top,
        cy + ry * 1.1,
        grown ? 5 : 4,
        4,
        [GLAZE.gilt, GLAZE.white, IVORY],
        true,
      ),
    ) +
    rim(shape, grown)
  );
}

/**
 * Pangrove's tail remade: overlapping gold feather-scales from its root,
 * growing toward the end, which opens into a fan of long feathers.
 */
function fanTail({ box, k, grown }: Place) {
  // The tail layer holds only the tail; from behind the tail is the first
  // shape of the layer it is drawn in (goldmend-backs.ts FROM_BEHIND).
  const b = k.back ? box : box.all;
  const [x0, y0] = box.start;
  const right = (b.x0 + b.x1) / 2 >= x0;
  const tip: Pt = [right ? b.x1 - 6 : b.x0 + 6, b.y0 + 8];
  const ctrl: Pt = [right ? b.x1 + 6 : b.x0 - 6, b.y1];
  const at = (t: number): Pt => {
    const m = 1 - t;
    return [
      m * m * x0 + 2 * m * t * ctrl[0] + t * t * tip[0],
      m * m * y0 + 2 * m * t * ctrl[1] + t * t * tip[1],
    ];
  };
  // The fan first: the tail's scales lie over its roots.
  let fan = "";
  const fanN = grown ? 7 : 5;
  for (let i = 0; i < fanN; i++) {
    const a = -Math.PI / 2 + (right ? 0.15 : -0.15) - 1 + (i / (fanN - 1)) * 2;
    fan += feather(
      tip[0],
      tip[1],
      a,
      grown ? 22 : 17,
      9,
      i % 2 ? GLAZE.white : IVORY,
    );
  }
  let scales = "";
  const n = 11;
  for (let i = 0; i < n; i++) {
    const t = i / n,
      [x, y] = at(t),
      [x2, y2] = at(t + 0.12);
    scales += feather(
      x,
      y,
      Math.atan2(y2 - y, x2 - x),
      12 + i * 1.2,
      9 + i * 0.6,
      i % 2 ? GLAZE.white : GLAZE.gilt,
    );
  }
  return (
    fan +
    scales +
    `<circle cx="${r1(tip[0])}" cy="${r1(tip[1])}" r="3" fill="${GLAZE.gilt}" stroke="${INK}" stroke-width="1"/>`
  );
}

/** A five-petal white blossom with a gold heart. */
function bloom(x: number, y: number, r: number) {
  let s = "";
  for (let q = 0; q < 5; q++) {
    const a = (q / 5) * Math.PI * 2 - Math.PI / 2;
    const px = x + Math.cos(a) * r * 0.58,
      py = y + Math.sin(a) * r * 0.58;
    s += `<ellipse cx="${r1(px)}" cy="${r1(py)}" rx="${r1(r * 0.52)}" ry="${r1(r * 0.36)}" transform="rotate(${r1((a * 180) / Math.PI)} ${r1(px)} ${r1(py)})" fill="${GLAZE.white}" stroke="${INK}" stroke-width="0.9"/>`;
  }
  return (
    s +
    `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.3)}" fill="${GLAZE.gilt}" stroke="${GLAZE.giltDark}" stroke-width="0.7"/>`
  );
}

/** Mossloth's moss remade as a garden of white-gold blossoms and small feathers rising from its back. */
function garden({ box: b, id, grown }: Place) {
  const cx = (b.x0 + b.x1) / 2,
    cy = (b.y0 + b.y1) / 2,
    rx = ((b.x1 - b.x0) / 2) * 0.96,
    ry = ((b.y1 - b.y0) / 2) * 0.96;
  const mound = ellipse(cx, cy, rx, ry);
  let rising = "";
  const tufts = grown ? 7 : 5;
  for (let i = 0; i < tufts; i++) {
    const t = i / (tufts - 1) - 0.5;
    rising += feather(
      cx + t * rx * 1.3,
      cy - ry * 0.25,
      -Math.PI / 2 + t * 1.2,
      ry * (grown ? 1.3 : 1) * (1 - Math.abs(t) * 0.4),
      9,
      i % 2 ? GLAZE.white : GLAZE.gilt,
    );
  }
  const r = Math.min(rx, ry) * 0.36;
  const spots: Pt[] = [
    [-0.5, -0.1],
    [0.5, -0.1],
    [0, 0.25],
    [-0.25, -0.4],
    [0.28, -0.42],
    ...(grown
      ? ([
          [-0.62, 0.3],
          [0.62, 0.3],
        ] as Pt[])
      : []),
  ];
  return (
    rising +
    path(mound, IVORY) +
    clipped(
      `${id}-moss`,
      mound,
      tiers(cx - rx, cx + rx, cy - ry, cy + ry, 3, 4, [IVORY, GLAZE.white]),
    ) +
    rim(mound, grown) +
    spots.map(([u, v]) => bloom(cx + u * rx, cy + v * ry, r)).join("")
  );
}

/** Halcyra's arm remade as a feathered angel wing-arm: long primaries off the arm, coverts over it. */
function wingArm({ box: b, grown }: Place) {
  const [sx, sy] = b.start;
  const side = (b.x0 + b.x1) / 2 < 100 ? -1 : 1;
  const len = (b.y1 - b.y0) * (grown ? 1.35 : 1.15);
  let out = "";
  const n = grown ? 7 : 6;
  for (let i = n - 1; i >= 0; i--) {
    const a = Math.PI / 2 - side * (0.15 + (i / (n - 1)) * 0.75);
    out += feather(
      sx + side * i * 1.2,
      sy + i * 2,
      a,
      len * (0.7 + 0.3 * (i / (n - 1))),
      9,
      i % 2 ? GLAZE.white : PALE,
    );
  }
  for (let i = 0; i < 3; i++)
    out += feather(
      sx + side * 2,
      sy + i * 6,
      Math.PI / 2 - side * 0.3,
      len * 0.35,
      9,
      GLAZE.white,
    );
  return out;
}

const DRAW: Record<GoldmendPiece, (p: Place) => string> = {
  "feather-shell": featherShell,
  "folded-plate": foldedPlate,
  plumage,
  "fan-tail": fanTail,
  garden,
  "wing-arm": wingArm,
};

/**
 * The Goldmend pieces that replace a layer's own part at a stage, drawn
 * where the part sat in this view (`k` the view's kit, `id` a prefix unique
 * to this drawing, for the pieces' clips). Empty when the layer is.
 */
export function goldmendPieces(
  kinds: readonly GoldmendPiece[],
  layer: string,
  k: Kit,
  id: string,
  stage: number,
): string {
  const box = measure(layer);
  if (!box) return "";
  const grown = stage >= 3;
  return kinds
    .map(
      (kind) =>
        `<g data-goldmend-piece="${kind}">${DRAW[kind]({ box, k, id: `${id}-${kind}`, grown })}</g>`,
    )
    .join("");
}
