import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { PROFILE_HEAD_WIDTH } from "../creature-profile";
import { HEAD_ROW_STEP, HEAD_SHAPE, type HeadOutline } from "./head-shape";
import type { Kit } from "./modern-designs";

/**
 * Headwear that sits on the head, not in it (owner, 4 Dec: hats and bands
 * looked laid across the middle of the forehead). Everything here draws from
 * each champion's measured head outline (head-shape.ts), so a band reaches
 * the head's edges at its height in every view and curves round the skull
 * the way a ring round a ball does seen from a little above: lower in the
 * middle than where it meets the outline, from the front and from behind,
 * near level in profile.
 */

/** The view a kit is drawn in. */
export const kitView = (k: Pick<Kit, "side" | "back">): Facing =>
  k.back ? "up" : k.side < 0 ? "left" : k.side > 0 ? "right" : "down";

/** The champion's head outline in the kit's view. */
export const headOutline = (
  k: Pick<Kit, "id" | "side" | "back">,
): HeadOutline => HEAD_SHAPE[k.id][kitView(k)];

const parsed = new Map<string, [number, number][]>();
/** The outline's [left, right] edges, every HEAD_ROW_STEP units from its top. */
function rowsOf(o: HeadOutline) {
  let rows = parsed.get(o.rows);
  if (!rows) {
    rows = o.rows
      .split(" ")
      .map((p) => p.split(",").map(Number) as [number, number]);
    parsed.set(o.rows, rows);
  }
  return rows;
}

/** The head's left and right edge at height y (art units), interpolated. */
export function headSpan(
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
): [number, number] {
  const o = headOutline(k);
  const rows = rowsOf(o);
  const t = Math.max(0, (y - o.top) / HEAD_ROW_STEP);
  const i = Math.min(Math.floor(t), rows.length - 2);
  const f = Math.min(1, t - i);
  const [a0, b0] = rows[i],
    [a1, b1] = rows[i + 1];
  return [a0 + (a1 - a0) * f, b0 + (b1 - b0) * f];
}

const r1 = (v: number) => Math.round(v * 10) / 10;
/**
 * In profile the head's layers are drawn 8% wider about x = 100
 * (PROFILE_HEAD_WIDTH, in creatureLayers), headwear with them, and the
 * outline is measured after that. So a point of the finished picture is
 * drawn at this x on a head layer: without it a band's ends land 2 to 4
 * units outside the head in profile.
 */
export const layerX = (k: Pick<Kit, "side">, x: number) =>
  k.side ? 100 + (x - 100) / PROFILE_HEAD_WIDTH : x;
/** How far a band's ends rise above its middle: round the skull in front and behind, near level in profile. */
const sagOf = (k: Pick<Kit, "side">) => (k.side ? 1.5 : 3.5);
/** How far in from the outline a band ends, so its ends sit on the head's own line. */
const INSET = 0.8;

/**
 * One edge of a band round the head whose top edge, in the middle, is at y:
 * the edge `d` units below it. Its ends meet the outline at their own height.
 * Returns the end points and the quadratic's control point.
 */
function bandEdge(k: Pick<Kit, "id" | "side" | "back">, y: number, d: number) {
  const sag = sagOf(k);
  const mid = y + d,
    end = mid - sag;
  const [a, b] = headSpan(k, end);
  const x0 = layerX(k, a + INSET),
    x1 = layerX(k, b - INSET);
  const mx = (x0 + x1) / 2;
  // A quadratic through its middle (mx, mid): control = 2·middle − mean of ends.
  return { x0, x1, end, cx: mx, cy: 2 * mid - end };
}

/** The outline path of a band `h` deep round the head, its top edge's middle at y. */
export function wrapBandPath(
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
  h: number,
) {
  const t = bandEdge(k, y, 0),
    b = bandEdge(k, y, h);
  return (
    `M${r1(t.x0)} ${r1(t.end)}Q${r1(t.cx)} ${r1(t.cy)} ${r1(t.x1)} ${r1(t.end)}` +
    `L${r1(b.x1)} ${r1(b.end)}Q${r1(b.cx)} ${r1(b.cy)} ${r1(b.x0)} ${r1(b.end)}Z`
  );
}

/** A band round the head: `h` deep, its top edge's middle at y. */
export const wrapBand = (
  k: Kit,
  y: number,
  h: number,
  fill: string,
  stroke = k.ink,
  sw = 0.8,
) => k.path(wrapBandPath(k, y, h), fill, stroke, sw);

/** A curve along a band at v (0 its top edge, 1 its bottom edge), `inset` in from its ends. */
export function wrapBandLine(
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
  h: number,
  v: number,
  inset = 2,
) {
  const e = bandEdge(k, y, h * v);
  // Pull the ends in along the curve's chord; the middle stays.
  return `M${r1(e.x0 + inset)} ${r1(e.end)}Q${r1(e.cx)} ${r1(e.cy)} ${r1(e.x1 - inset)} ${r1(e.end)}`;
}

/** A point on a band's centre line, u from -1 (its left end) to 1 (its right end). */
export function onWrapBand(
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
  h: number,
  u: number,
): [number, number] {
  const e = bandEdge(k, y, h / 2);
  const t = (u + 1) / 2;
  const q = (p0: number, p1: number, p2: number) =>
    (1 - t) * (1 - t) * p0 + 2 * t * (1 - t) * p1 + t * t * p2;
  return [r1(q(e.x0, e.cx, e.x1)), r1(q(e.end, e.cy, e.end))];
}

/** The middle of a band's front: where its jewel sits (toward the face in profile). */
export function bandFront(
  k: Pick<Kit, "id" | "side" | "back">,
  y: number,
  h: number,
): [number, number] {
  return onWrapBand(k, y, h, k.side ? k.side * 0.62 : 0);
}

/** The top of the skull in the kit's view (the head part, ears and crest apart). */
export const skullTop = (k: Pick<Kit, "id" | "side" | "back">) =>
  headOutline(k).top;
/** The top of the eyes (from behind, the front's): a brim or band stays above it. */
export const browLine = (k: Pick<Kit, "id" | "side" | "back">) =>
  headOutline(k).brow;
/**
 * The head's lowest point in the kit's view (the last measured row): what
 * grows from the back (a Goldmend's wings) roots below it.
 */
export function headBottom(k: Pick<Kit, "id" | "side" | "back">) {
  const o = headOutline(k);
  const rows = rowsOf(o);
  let last = 0;
  rows.forEach(([a, b], i) => {
    if (a || b) last = i;
  });
  return o.top + last * HEAD_ROW_STEP;
}

/**
 * How far the head's round reaches from the brow line, in art units: at
 * most SKULL_ABOVE_BROW above it, at least SKULL_BELOW_BROW below it. Every
 * champion's measured head is within these but two: Duskveil's hood (its
 * head part rises 82 above the brow and stops 3.5 below it) and Shadopus's
 * crown (52 above). These bound what "the middle of the head" means for
 * them to the face and skull, not the hood or crown over it.
 */
export const SKULL_ABOVE_BROW = 44;
export const SKULL_BELOW_BROW = 33.5;

/**
 * The middle of a champion's head in art units, from the front: halfway
 * between the top and the bottom of its measured head, the round of the
 * face and skull (a hood, crest or crown rising above it apart). What sits
 * centred behind the head (a Goldmend's back halo) centres here; the front
 * view's, so it holds still as the fighter turns.
 */
const middles = new Map<CharacterId, number>();
export function headMiddle(id: CharacterId): number {
  const known = middles.get(id);
  if (known !== undefined) return known;
  const front = { id, side: 0, back: false };
  const { brow } = headOutline(front);
  const top = Math.max(skullTop(front), brow - SKULL_ABOVE_BROW);
  const bottom = Math.max(headBottom(front), brow + SKULL_BELOW_BROW);
  const middle = (top + bottom) / 2;
  middles.set(id, middle);
  return middle;
}

/**
 * Where a piece that rises behind the head (a lantern on a pole slung across
 * the back, a sword's hilt over the shoulder) shows past it (owner, 15 Dec:
 * Voltkit's star lantern sat right behind its head in profile and vanished):
 * x moved out, on side s (-1 the picture's left, 1 its right), until it is
 * `reach` past the head's measured outline at height y. A spot already
 * clear of the head stays where it is.
 */
export function clearOfHead(
  k: Pick<Kit, "id" | "side" | "back">,
  x: number,
  y: number,
  s: number,
  reach: number,
) {
  const [a, b] = headSpan(k, y);
  return s > 0 ? Math.max(x, b + reach) : Math.min(x, a - reach);
}

// ---- Hats.
//
// A hat is worn, not laid on the head (owner, 9 Dec: a sombrero sat halfway
// down the head in profile, its crown a third of the skull's width, bare
// scalp between crown and brim). Its opening is the head's own span at the
// height the hat is pulled down to, in that view; its crown rises from that
// opening and encloses all of the skull above it; its brim is a ring round
// the opening seen from a little above, the far half behind the crown and the
// near half across the forehead (the temple in profile, the back of the head
// from behind), above the brow. A small hat is the same hat pulled down less:
// it rides the crown of the head and still leaves no scalp above its brim.

/** How a hat's pieces go on a head layer: un-widened in profile (`layerX`), and marked as a worn hat. */
function hatLayer(k: Pick<Kit, "side">, through: boolean) {
  const m = 1 / PROFILE_HEAD_WIDTH;
  const turn = k.side
    ? ` transform="matrix(${+m.toFixed(5)} 0 0 1 ${+(100 - 100 * m).toFixed(3)} 0)"`
    : "";
  return {
    wrap: (svg: string) =>
      `<g data-hat="${through ? "through" : "worn"}"${turn}>${svg}</g>`,
    drape: (svg: string) => (turn ? `<g${turn}>${svg}</g>` : svg),
  };
}

export interface HatOptions {
  /** How far below the skull's top the hat is pulled down: where its opening meets the head's outline. */
  depth?: number;
  /** The brim line's own height, for a head the hat is threaded on (Duskveil's hood): overrides `depth`. */
  y?: number;
  /** The crown's height above the brim line. */
  rise: number;
  /** The crown's width at its top, as a share of its opening. */
  taper?: number;
  /** How rounded the crown's top is (units): small for a flat top, large for a dome. */
  round?: number;
  /** How far the brim reaches past the opening; 0 for a cap. */
  brim?: number;
  /** The opening's and the brim's height as a share of their width: how much from above the hat is seen. */
  tilt?: number;
  /** The head comes out through the crown (the tip of Duskveil's hood): the crown need not enclose it. */
  through?: boolean;
  /** How far outside the head's outline the opening sits. */
  fit?: number;
}
export interface Hat {
  /** The centre of the opening, and the height its ends meet the head's outline (the finished picture's units). */
  x: number;
  y: number;
  /** Half the opening's width, and how far its near edge hangs below its ends. */
  r: number;
  sag: number;
  /** The crown's height, and its top's y. */
  rise: number;
  top: number;
  /** Half the brim's width and height. */
  brimR: number;
  brimRy: number;
  /** The crown's outline: closed, its lower edge the opening's near edge. */
  crown: string;
  /** The brim's outline (closed): the whole ring; the crown goes over it. */
  brim: string;
  /** The whole ring at v (0 the opening, 1 the brim's rim), closed: an inner line or a turned-up lip. */
  brimAt: (v: number) => string;
  /** The crown's left and right edge `h` above the brim line. */
  edges: (h: number) => [number, number];
  /** A line round the crown's near side `h` above the brim line, from u0 to u1 (-1 its left end, 1 its right; either way round). */
  ring: (h: number, u0?: number, u1?: number) => string;
  /** A band round the crown, from h0 to h1 above the brim line (closed). */
  band: (h0: number, h1: number) => string;
  /** A point on the crown's ring `h` above the brim line, u from -1 to 1. */
  on: (h: number, u: number) => [number, number];
  /** The brim's near edge at v (0 the opening, 1 its rim), from u0 to u1 (either way round). */
  rim: (v?: number, u0?: number, u1?: number) => string;
  /** A point on the brim at v (0 the opening, 1 its rim); u from -1 to 1 along the near half, `far` for the far half. */
  onBrim: (v: number, u: number, far?: boolean) => [number, number];
  /**
   * Wraps the hat's pieces, drawn in the finished picture's units, for a
   * head layer (see `layerX`), and marks them as a worn hat (`data-hat`):
   * costume-fit.spec.ts checks that no scalp shows above a marked piece.
   */
  wrap: (svg: string) => string;
  /** The same for what hangs from the hat or stands on it (a veil, a bead string, a raindrop, a plume): not marked. */
  drape: (svg: string) => string;
}

/** A smooth open line through points, as a path (a tentacle, a ribbon, a plume's spine). */
export const curveThrough = (points: [number, number][]) =>
  `M${r1(points[0][0])} ${r1(points[0][1])}` + through(points);
/** A smooth line through points (quadratics through the midpoints). */
function through(points: [number, number][]) {
  if (points.length < 3)
    return points.map(([x, y]) => `L${r1(x)} ${r1(y)}`).join("");
  let d = "";
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i],
      [nx, ny] = points[i + 1];
    const last = i === points.length - 2;
    d += `Q${r1(x)} ${r1(y)} ${r1(last ? nx : (x + nx) / 2)} ${r1(last ? ny : (y + ny) / 2)}`;
  }
  return d;
}

/** How much from above a hat is seen by default: a little more from the front and behind than in profile. */
const tiltOf = (k: Pick<Kit, "side">) => (k.side ? 0.065 : 0.085);

/**
 * A hat on this champion's head in this view: its opening is the head's own
 * span at the brim line, and its crown encloses the skull above it. Every
 * path and point is in the finished picture's units: put them on a head
 * layer through `wrap`.
 */
export function hatOn(
  k: Pick<Kit, "id" | "side" | "back">,
  o: HatOptions,
): Hat {
  const o_ = headOutline(k);
  const fit = o.fit ?? 1,
    tilt = o.tilt ?? tiltOf(k),
    brimW = o.brim ?? 0,
    round = o.round ?? 4,
    taper = o.taper ?? 0.8;
  const seat = (y: number) => {
    const [a, b] = headSpan(k, y);
    return { x: (a + b) / 2, r: (b - a) / 2 + fit };
  };
  // Pulled down as far as asked, but the brim's lowest point stays above the brow.
  let y = o.y ?? o_.top + (o.depth ?? 8);
  if (o.y === undefined)
    for (; y > o_.top + 3; y -= 0.5) {
      const s = seat(y);
      if (y + (s.r + brimW) * tilt <= o_.brow - 1.5) break;
    }
  const { x, r } = seat(y);
  const sag = r * tilt;
  // Tall enough that its rounded top clears the skull.
  const rise = o.through ? o.rise : Math.max(o.rise, y - o_.top + round + 1.5);
  const half = (h: number) => r * (1 - (1 - taper) * (h / rise));
  const edges = (h: number): [number, number] => {
    const w = half(h);
    let l = x - w,
      rr = x + w;
    if (y - h >= o_.top) {
      const [a, b] = headSpan(k, y - h);
      // A hood threaded through the hat: the crown follows its shoulders,
      // and lets its narrow tip out.
      if (!o.through || b - a > r * 1.2) {
        l = Math.min(l, a - fit);
        rr = Math.max(rr, b + fit);
      }
    }
    return [l, rr];
  };
  const on = (h: number, u: number): [number, number] => {
    const [l, rr] = edges(h);
    const w = (rr - l) / 2;
    return [
      r1((l + rr) / 2 + u * w),
      r1(y - h + w * tilt * Math.sqrt(Math.max(0, 1 - u * u))),
    ];
  };
  const ring = (h: number, u0 = -1, u1 = 1) => {
    const [l, rr] = edges(h);
    const w = (rr - l) / 2;
    const [ax, ay] = on(h, u0),
      [bx, by] = on(h, u1);
    return `M${ax} ${ay}A${r1(w)} ${r1(w * tilt)} 0 0 ${u1 < u0 ? 1 : 0} ${bx} ${by}`;
  };
  const band = (h0: number, h1: number) => {
    const [l, rr] = edges(h1);
    const w = (rr - l) / 2;
    const [ax, ay] = on(h1, 1),
      [bx, by] = on(h1, -1);
    return `${ring(h0)}L${ax} ${ay}A${r1(w)} ${r1(w * tilt)} 0 0 1 ${bx} ${by}Z`;
  };
  // The crown's sides, every 2 units up to where its top rounds over.
  const H = rise - round;
  const left: [number, number][] = [],
    right: [number, number][] = [];
  for (let h = 0; ; h = Math.min(H, h + 2)) {
    const [l, rr] = edges(h);
    left.push([l, y - h]);
    right.push([rr, y - h]);
    if (h >= H) break;
  }
  const [tl, tr] = [left[left.length - 1], right[right.length - 1]];
  const lift = y - H - round / 0.75;
  const crown =
    `M${r1(left[0][0])} ${r1(left[0][1])}` +
    through(left) +
    `C${r1(tl[0])} ${r1(lift)} ${r1(tr[0])} ${r1(lift)} ${r1(tr[0])} ${r1(tr[1])}` +
    through([...right].reverse()) +
    `A${r1(r)} ${r1(sag)} 0 0 1 ${r1(x - r)} ${r1(y)}Z`;
  const brimR = r + brimW,
    brimRy = brimR * tilt;
  const brimAt = (v: number) => {
    const w = r1(r + brimW * v),
      h = r1((r + brimW * v) * tilt);
    return `M${r1(x - w)} ${r1(y)}A${w} ${h} 0 1 0 ${r1(x + w)} ${r1(y)}A${w} ${h} 0 1 0 ${r1(x - w)} ${r1(y)}Z`;
  };
  const brim = brimW ? brimAt(1) : "";
  const onBrim = (v: number, u: number, far = false): [number, number] => {
    const w = r + brimW * v;
    return [
      r1(x + u * w),
      r1(y + (far ? -1 : 1) * w * tilt * Math.sqrt(Math.max(0, 1 - u * u))),
    ];
  };
  const rim = (v = 1, u0 = -1, u1 = 1) => {
    const w = r + brimW * v;
    const [ax, ay] = onBrim(v, u0),
      [bx, by] = onBrim(v, u1);
    return `M${ax} ${ay}A${r1(w)} ${r1(w * tilt)} 0 0 ${u1 < u0 ? 1 : 0} ${bx} ${by}`;
  };
  const { wrap, drape } = hatLayer(k, !!o.through);
  return {
    x: r1(x),
    y: r1(y),
    r: r1(r),
    sag: r1(sag),
    rise,
    top: r1(y - rise),
    brimR: r1(brimR),
    brimRy: r1(brimRy),
    crown,
    brim,
    brimAt,
    edges,
    ring,
    band,
    on,
    rim,
    onBrim,
    wrap,
    drape,
  };
}

export interface ConeOptions {
  /** How far below the skull's top the cone's rim meets the head's outline. */
  depth?: number;
  /** How far above the skull's top its point stands. */
  lift?: number;
  /** How far the rim reaches past the head, at least. */
  brim?: number;
  /** The rim's height as a share of its width. */
  tilt?: number;
  fit?: number;
}
export interface Cone {
  /** The point, the rim's centre line and half its width (the finished picture's units). */
  x: number;
  top: number;
  y: number;
  w: number;
  sag: number;
  /** The cone's outline: closed, its lower edge the rim's near edge. */
  outline: string;
  /** A ring round the cone at v (0 its point, 1 its rim), from u0 to u1. */
  ring: (v: number, u0?: number, u1?: number) => string;
  /** A point on the cone at v down from its point, u from -1 to 1 across. */
  on: (v: number, u: number) => [number, number];
  /** As a hat's: `wrap` marks the cone as a worn hat, `drape` is for what hangs from it. */
  wrap: (svg: string) => string;
  drape: (svg: string) => string;
}
/**
 * A cone hat (a nón lá, a douli, a satgat) on this champion's head in this
 * view: its point stands over the skull, and its rim is as wide as it takes
 * for its straight sides to clear the skull all the way up, so no head shows
 * above the rim.
 */
export function coneOn(
  k: Pick<Kit, "id" | "side" | "back">,
  o: ConeOptions = {},
): Cone {
  const head = headOutline(k);
  const fit = o.fit ?? 1,
    tilt = o.tilt ?? tiltOf(k) * 1.6,
    top = head.top - (o.lift ?? 5);
  const fitted = (y: number) => {
    const [a, b] = headSpan(k, y);
    const x = (a + b) / 2;
    let w = (b - a) / 2 + fit + (o.brim ?? 8);
    // Wide enough that each row of the skull above the rim is inside the cone.
    for (let row = head.top + 0.5; row < y; row += 0.5) {
      const [l, r] = headSpan(k, row);
      const reach = Math.max(x - l, r - x) + fit;
      w = Math.max(w, (reach * (y - top)) / (row - top));
    }
    return { x, w };
  };
  let y = head.top + (o.depth ?? 10);
  for (; y > head.top + 3; y -= 0.5)
    if (y + fitted(y).w * tilt <= head.brow - 1.5) break;
  const { x, w } = fitted(y);
  const sag = w * tilt;
  const on = (v: number, u: number): [number, number] => [
    r1(x + u * w * v),
    r1(top + (y - top) * v + w * v * tilt * Math.sqrt(Math.max(0, 1 - u * u))),
  ];
  const ring = (v: number, u0 = -1, u1 = 1) => {
    const [ax, ay] = on(v, u0),
      [bx, by] = on(v, u1);
    return `M${ax} ${ay}A${r1(w * v)} ${r1(w * v * tilt)} 0 0 ${u1 < u0 ? 1 : 0} ${bx} ${by}`;
  };
  return {
    x: r1(x),
    top: r1(top),
    y: r1(y),
    w: r1(w),
    sag: r1(sag),
    outline: `M${r1(x - w)} ${r1(y)}L${r1(x)} ${r1(top)}L${r1(x + w)} ${r1(y)}A${r1(w)} ${r1(sag)} 0 0 1 ${r1(x - w)} ${r1(y)}Z`,
    ring,
    on,
    ...hatLayer(k, false),
  };
}

/**
 * Where a round backdrop of radius `r` (a full moon) sits behind the head,
 * so in profile the head and its ears never hide more than about a third
 * of it (lead, 14 Dec: Astrabun's moon was 70–90% behind its head and ears
 * there and read as missing): from the front at `frontY`, centred on the
 * head, rising behind it as designed; in profile at the brow's height, just past the back
 * of the head's measured outline (the back is on the right facing left, on
 * the left facing right), below the ears, its centre a third of its radius
 * beyond the edge, so it stays tucked behind the head (measured: about a
 * quarter hidden). `mark` marks it for the test
 * (tests/visual/backdrop-behind-head.spec.ts).
 */
export function backdropBehindHead(
  k: Pick<Kit, "id" | "side" | "back" | "hx">,
  frontY: number,
  r: number,
): { x: number; y: number; mark: string } {
  let x = k.hx,
    y = frontY;
  if (k.side) {
    y = headOutline(k).brow;
    const [left, right] = headSpan(k, y);
    x = k.side < 0 ? right + r / 3 : left - r / 3;
  }
  return { x, y, mark: `data-backdrop="${r1(x)} ${r1(y)} ${r1(r)}"` };
}
