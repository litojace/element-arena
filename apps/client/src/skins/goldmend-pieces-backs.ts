import { GLAZE } from "./goldmend-look";
import { r1 } from "./goldmend-kit";
import {
  type Pt,
  type Place,
  INK,
  DEEP,
  IVORY,
  PALE,
  P,
  path,
  ellipse,
  clipped,
  feather,
  tiers,
  rim,
  mend,
} from "./goldmend-piece-kit";

/**
 * Goldmend pieces in place of a back of its own (owner, 14 Dec: "Có vài
 * tướng có mai phía sau lưng"): Terradon's shell, Wombolder's boulder,
 * Pangrove's scales and tail, Mossloth's moss garden (goldmend-pieces.ts).
 */
/**
 * From the front a back piece hides behind the body and the head, all but a
 * rim (lead's review of pass 1b): a fan of feathers each side, rising past
 * the shoulders from behind the body, shows the piece is there.
 */
function frontFans(k: Place["k"], grown: boolean, fills: string[]) {
  if (k.side || k.back) return "";
  let out = "";
  const n = grown ? 5 : 4,
    len = grown ? 38 : 32;
  for (const s of [-1, 1])
    for (let i = n - 1; i >= 0; i--) {
      const t = i / (n - 1);
      // Out past the shoulder, under the head: from a little up to well down.
      const a = s > 0 ? -0.45 + t * 1.0 : Math.PI + 0.45 - t * 1.0;
      out += feather(
        k.C + s * (k.W - 3),
        k.T + 8,
        a,
        len * (1 - 0.2 * t),
        12,
        fills[i % fills.length],
      );
    }
  return out;
}

/**
 * Terradon's shell remade as a golden dome sculpted of overlapping
 * feathers: a ruff of feather tips round its edge, a raised gold rim, a
 * crest of feathers standing along its top, a gold-mended crack.
 */
export function featherShell({ box: b, k, id, grown }: Place) {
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
    frontFans(k, grown, [GLAZE.gilt, GLAZE.white]) +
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
export function foldedPlate({ box: b, id, grown }: Place) {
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
export function plumage({ k, id, grown }: Place) {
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
export function fanTail({ box, k, grown }: Place) {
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
export function garden({ box: b, k, id, grown }: Place) {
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
    frontFans(k, grown, [GLAZE.white, GLAZE.gilt, IVORY]) +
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
