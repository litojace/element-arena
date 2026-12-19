// Fawnfare's drawing kit: the champions' SVG recipe (creature-design.ts),
// for a creature that is not a champion. The same 200-unit art box, the same
// three radial gradients (light, mid, dark), the same glossy chibi eye with
// its element ring and two catchlights, the same outline colour (the
// palette's dark) and the same line weight: every picture passes through
// `outlined` from art-outline.ts once, so its lines are drawn at 0.8.
//
// DESIGN STUDY ONLY (story mode step F, part a): nothing here is game code.
// Step b moves the chosen design into the client, sharing the champions'
// eye instead of this copy of its recipe.
import {
  CHAMPION_LINE_MAX,
  CHAMPION_OUTLINE,
  outlined,
} from "../../../apps/client/src/art-outline";
import {
  irisColour,
  irisDepthSvg,
} from "../../../apps/client/src/skins/eye-depth";
import { mixHex } from "../../../apps/client/src/champion-markings";

/** A palette in the champions' shape (creature-palette.ts). */
export interface FawnPalette {
  light: string;
  mid: string;
  dark: string;
  /** The eye ring, the bud tips, the hum's glow. */
  glow: string;
  /** Leaves. */
  leaf: string;
  leafLight: string;
  leafDark: string;
  /** Belly, muzzle, the tuning-fork mark. */
  cream: string;
  /** Hooves. */
  hoof: string;
}

/** The pupil's and the eye's ink, as every champion's (creature-design.ts). */
export const INK = "#1b1636";
export const n = (v: number) => +v.toFixed(2);

/** Gradient ids for one drawing (a prefix keeps pictures on a page apart). */
export function gradients(prefix: string, p: FawnPalette, mirror = false) {
  const cx = (v: number) => `${mirror ? 100 - v : v}%`;
  const defs = `<defs>
    <radialGradient id="${prefix}-body" cx="${cx(30)}" cy="18%" r="95%"><stop stop-color="${p.light}"/><stop offset=".42" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.dark}"/></radialGradient>
    <radialGradient id="${prefix}-face" cx="${cx(34)}" cy="22%" r="85%"><stop stop-color="${p.light}"/><stop offset=".62" stop-color="${p.mid}"/><stop offset="1" stop-color="${p.dark}"/></radialGradient>
    <radialGradient id="${prefix}-cream" cx="${cx(32)}" cy="15%"><stop stop-color="#ffffff"/><stop offset=".55" stop-color="${p.cream}"/><stop offset="1" stop-color="${p.light}"/></radialGradient>
    <linearGradient id="${prefix}-leaf" x2=".6" y2="1"><stop stop-color="${p.leafLight}"/><stop offset=".55" stop-color="${p.leaf}"/><stop offset="1" stop-color="${p.leafDark}"/></linearGradient>
    <linearGradient id="${prefix}-farleaf" x2=".6" y2="1"><stop stop-color="${p.leaf}"/><stop offset="1" stop-color="${p.leafDark}"/></linearGradient>
    <linearGradient id="${prefix}-legfade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${mixHex(p.light, p.mid, 0.6)}" stop-opacity="0"/><stop offset=".3" stop-color="${mixHex(p.light, p.mid, 0.6)}"/><stop offset="1" stop-color="${mixHex(p.light, p.mid, 0.75)}"/></linearGradient>
    <linearGradient id="${prefix}-edgefade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${p.dark}" stop-opacity="0"/><stop offset=".3" stop-color="${p.dark}"/></linearGradient>
    <radialGradient id="${prefix}-far" cx="${cx(30)}" cy="18%" r="95%"><stop stop-color="${p.mid}"/><stop offset="1" stop-color="${p.dark}"/></radialGradient>
    <radialGradient id="${prefix}-shine"><stop stop-color="#ffffff"/><stop offset=".35" stop-color="${p.glow}"/><stop offset="1" stop-color="${p.glow}" stop-opacity="0"/></radialGradient>
  </defs>`;
  return {
    defs,
    body: `url(#${prefix}-body)`,
    face: `url(#${prefix}-face)`,
    cream: `url(#${prefix}-cream)`,
    leaf: `url(#${prefix}-leaf)`,
    far: `url(#${prefix}-far)`,
    farLeaf: `url(#${prefix}-farleaf)`,
    shine: `url(#${prefix}-shine)`,
    // Strokes take flat colours: a gradient on a straight stroke has no
    // box to spread over and paints nothing.
    limb: mixHex(p.light, p.mid, 0.6),
    farLimb: mixHex(p.mid, p.dark, 0.28),
    /** A near leg's fill and outline, fading in at its top: the leg grows
     * out of the chest or the haunch with no seam (see `leg`). */
    legFade: `url(#${prefix}-legfade)`,
    edgeFade: `url(#${prefix}-edgefade)`,
    creamSolid: p.cream,
    leafSolid: p.leaf,
    farLeafSolid: mixHex(p.leaf, p.leafDark, 0.45),
  };
}
export type Fills = ReturnType<typeof gradients>;

export const path = (d: string, fill: string, extra = "") =>
  `<path d="${d}" fill="${fill}"${extra}/>`;
export const ell = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string,
  extra = "",
) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${extra}/>`;
/** An outline-free line in a colour (veins, markings). */
export const line = (d: string, color: string, width = 2.2, opacity = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${opacity}"` : ""}/>`;
/** A soft white highlight stroke, as champions carry on their heads. */
export const highlight = (x: number, y: number, w: number) =>
  `<path d="M${n(x)} ${n(y)}Q${n(x + w / 2)} ${n(y - w * 0.32)} ${n(x + w)} ${n(y - w * 0.12)}" stroke="#ffffff" stroke-width="3.5" stroke-linecap="round" opacity=".55" fill="none"/>`;
/** A shape with no outline. */
export const bare = (svg: string) => svg.replace(/\/>$/, ' stroke="none"/>');

/**
 * A limb along a polyline, as a double stroke: the outline's dark under a
 * colour of the same path, so `outlined` thins only the dark edge (as it
 * does for Sproutling's stem). `w` is the limb's own width. Joints are
 * angles unless `smooth` (three points: a curve through the middle one's
 * pull).
 */
export function limb(
  pts: [number, number][],
  w: number,
  fill: string,
  edge: string,
  smooth = false,
) {
  const d =
    `M${n(pts[0][0])} ${n(pts[0][1])}` +
    (smooth && pts.length === 3
      ? `Q${n(pts[1][0])} ${n(pts[1][1])} ${n(pts[2][0])} ${n(pts[2][1])}`
      : pts
          .slice(1)
          .map(([x, y]) => `L${n(x)} ${n(y)}`)
          .join(""));
  return `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${n(w + 4.2)}"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${n(w)}"/>`;
}

/** A leg's widths, as fractions of its own width `w`. */
export interface LegWidths {
  top: number;
  knee: number;
  ankle: number;
  foot: number;
}
/** A foreleg: a full shoulder, a soft knee, a slim cannon. */
export const FORELEG: LegWidths = {
  top: 2.1,
  knee: 1.15,
  ankle: 0.82,
  foot: 0.92,
};
/** A hind leg: a fuller thigh, the hock, a slim cannon. */
export const HINDLEG: LegWidths = {
  top: 2.4,
  knee: 1.2,
  ankle: 0.82,
  foot: 0.92,
};

/**
 * A leg, as a filled, tapered shape (never a bent stick): from `top` down
 * through `knee` to the hoof at `foot`, on one smooth curve that passes
 * through the knee, wide at the top and slim below it, with a soft bulge at
 * the joint. With `fade`, its top fades into what it grows from (a near
 * leg over the chest or the haunch: `fills.legFade`, `fills.edgeFade`) and
 * only its two sides are outlined; without, it is outlined all round and
 * its top is meant to tuck under the body. The hoof is drawn over its foot.
 */
export function leg(
  top: [number, number],
  knee: [number, number],
  foot: [number, number],
  w: number,
  widths: LegWidths,
  fill: string,
  edge: string,
  fade?: { fill: string; edge: string },
) {
  // A quadratic through the knee at t = 0.5.
  const c: [number, number] = [
    2 * knee[0] - (top[0] + foot[0]) / 2,
    2 * knee[1] - (top[1] + foot[1]) / 2,
  ];
  const at = (t: number): [number, number] => [
    (1 - t) ** 2 * top[0] + 2 * (1 - t) * t * c[0] + t * t * foot[0],
    (1 - t) ** 2 * top[1] + 2 * (1 - t) * t * c[1] + t * t * foot[1],
  ];
  const width = (t: number) =>
    t < 0.5
      ? widths.top + (widths.knee - widths.top) * (t / 0.5) ** 0.8
      : t < 0.85
        ? widths.knee + (widths.ankle - widths.knee) * ((t - 0.5) / 0.35)
        : widths.ankle + (widths.foot - widths.ankle) * ((t - 0.85) / 0.15);
  const left: string[] = [],
    right: string[] = [];
  const N = 24;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const [x, y] = at(t);
    const [x2, y2] = at(Math.min(1, t + 0.01));
    const [x1, y1] = at(Math.max(0, t - 0.01));
    const dx = x2 - x1,
      dy = y2 - y1,
      len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len,
      ny = dx / len,
      h = (w * width(t)) / 2;
    left.push(`${n(x + nx * h)} ${n(y + ny * h)}`);
    right.push(`${n(x - nx * h)} ${n(y - ny * h)}`);
  }
  const shape = `M${left.join("L")}L${[...right].reverse().join("L")}Z`;
  if (!fade) return path(shape, fill);
  return (
    path(shape, fade.fill, ' stroke="none"') +
    `<path d="M${left.join("L")}M${right.join("L")}" fill="none" stroke="${fade.edge}"/>`
  );
}

/** A leaf from (x, y), `len` long, `w` wide, pointing at angle `a` (deg). */
export function leaf(
  x: number,
  y: number,
  len: number,
  w: number,
  a: number,
  fill: string,
  vein: string,
  curl = 0,
) {
  const c = curl * w;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)})"><path d="M0 0Q${n(len * 0.42)} ${n(-w + c)} ${n(len)} ${n(c * 0.6)}Q${n(len * 0.5)} ${n(w * 0.95 + c)} 0 0Z" fill="${fill}"/><path d="M${n(len * 0.06)} 0Q${n(len * 0.5)} ${n(c * 0.5)} ${n(len * 0.86)} ${n(c * 0.55)}" fill="none" stroke="${vein}" stroke-width="1.1" stroke-linecap="round" opacity=".55"/></g>`;
}

/** How an open eye looks: its pupil, where it looks, its upper lid. */
export interface EyeLook {
  /** Two lashes on the outer top edge (a newborn's). */
  lashes?: boolean;
  /** The pupil's size against the usual (scared: small). */
  pupil?: number;
  /** Where the iris and pupil look, in eye widths and heights. */
  look?: [number, number];
  /** A flattened upper lid sloping down to the nose (determined). */
  flat?: boolean;
}

/**
 * The champions' round glossy eye (creature-design.ts styledEye, "round",
 * and "fierce" for a flattened lid). `k` is +1 when the nose is to the
 * right of the eye, -1 when to the left.
 */
export function eye(
  x: number,
  y: number,
  w: number,
  h: number,
  ring: string,
  k: number,
  o: EyeLook = {},
) {
  const iris = irisColour(ring);
  const sc = o.pupil ?? 1;
  const [lx, ly] = o.look ?? [0, 0];
  const cx = x + lx * w,
    cy = y + ly * h;
  const none = ' stroke="none"';
  const white = o.flat
    ? `<path d="M${n(x - k * w)} ${n(y)}A${n(w)} ${n(h)} 0 0 ${k === 1 ? 0 : 1} ${n(x + k * w)} ${n(y)}Q${n(x + k * w)} ${n(y - h * 0.42)} ${n(x + k * w * 0.55)} ${n(y - h * 0.52)}L${n(x - k * w * 0.5)} ${n(y - h * 0.9)}Q${n(x - k * w)} ${n(y - h * 0.82)} ${n(x - k * w)} ${n(y)}Z" fill="${INK}"/>`
    : ell(x, y, w, h, INK);
  const round =
    white +
    ell(cx, cy + h * 0.3, w * 0.74, h * 0.52, iris, none) +
    irisDepthSvg(cx, cy + h * 0.3, w * 0.74, h * 0.52, iris, 2) +
    ell(cx, cy + h * 0.22, w * 0.42 * sc, h * 0.4 * sc, INK, none);
  const top = o.flat ? 0.6 : 1;
  const glints =
    ell(
      cx - w * 0.3,
      cy - h * 0.36 * top + (o.flat ? h * 0.1 : 0),
      w * 0.4,
      h * 0.34 * top,
      "#ffffff",
      none,
    ) +
    `<circle cx="${n(cx + w * 0.38)}" cy="${n(cy + h * 0.34)}" r="${n(w * 0.17)}" fill="#fff" stroke="none"/>` +
    (o.flat
      ? ""
      : `<circle cx="${n(cx + w * 0.42)}" cy="${n(cy - h * 0.5)}" r="${n(w * 0.09)}" fill="#fff" stroke="none"/>`);
  const lash =
    o.lashes !== false
      ? [0.35, 0.75]
          .map((t) => {
            const a = Math.PI + t,
              dx = k * Math.cos(a),
              dy = Math.sin(a);
            return `M${n(x + dx * w * 0.96)} ${n(y + dy * h * (o.flat ? 0.8 : 0.96))}l${n(dx * 3.4)} ${n(dy * 3)}`;
          })
          .join("")
      : "";
  return (
    round +
    glints +
    (lash
      ? `<path d="${lash}" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" fill="none"/>`
      : "")
  );
}

/** One layer of a drawing: its rig part name and its SVG. */
export type Layer = [part: string, svg: string];

/**
 * The finished picture: the layers in order, each at the game's line weight
 * (art-outline.ts), in the champions' outline colour and width.
 */
export function picture(
  layers: Layer[],
  defs: string,
  stroke: string,
  viewBox: string,
  extra = "",
) {
  const body = layers
    .map(
      ([part, svg]) =>
        `<g class="fawn-${part}">${outlined(svg, CHAMPION_LINE_MAX)}</g>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${defs}<g stroke="${stroke}" stroke-width="${CHAMPION_OUTLINE}" stroke-linejoin="round" stroke-linecap="round">${body}</g>${extra}</svg>`;
}
