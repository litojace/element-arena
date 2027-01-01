import type { PetColors } from "../../../../packages/shared/src/pets";
import { hex, mix, toHex } from "../pets/pet-colour";
import type { BodyPaint } from "../pets/pet-bodies";

/**
 * What the three pets share in 2.0, so they read as one family beside the
 * champions: one light from the upper left, one shade with an edge, a soft
 * sheen in place of gloss, the same eye, cheek, paw and foot.
 * Lines are drawn at the usual widths (outline 2) and thinned by `petLayers`.
 */
export const f = (n: number) => +n.toFixed(2);
type Pt = readonly [number, number];

/* ---------------------------------------------------------------- colour */

/** A deeper tone of the same hue: `by` 1 keeps it, 0 is black. Never gray. */
const deepen = (c: string, by: number, power: number) => {
  const at = (v: number) => 255 * (v / 255) ** power * by;
  const [r, g, b] = hex(c);
  return toHex(at(r), at(g), at(b));
};
/** Toward the light by `t`: brighter in its own hue first, then creamy. */
export const lit = (c: string, t = 0.5) =>
  mix(deepen(c, 1, 1 - 0.95 * t), "#fffbe8", t * 0.32);
export const deep = (c: string) => deepen(c, 0.88, 1.35);
/** The line of a pet whose coat is `c`. */
export const inkOf = (c: string) => mix(deepen(c, 0.52, 1.3), "#1b1030", 0.16);

export const url = (p: BodyPaint, name: string) => `url(#${p.id(name)})`;

/* ------------------------------------------------------------- gradients */

const stops = (s: readonly (readonly [number, string, number?])[]) =>
  s
    .map(
      ([o, c, a]) =>
        `<stop offset="${o}" stop-color="${c}"${a === undefined ? "" : ` stop-opacity="${a}"`}/>`,
    )
    .join("");
/** A round form lit from the upper left. */
const ball = (id: string, c: string) =>
  `<radialGradient id="${id}" cx=".34" cy=".2" r=".95">${stops([
    [0, lit(c, 0.52)],
    [0.32, lit(c, 0.2)],
    [0.68, c],
    [1, mix(c, deep(c), 0.75)],
  ])}</radialGradient>`;
/** A limb: in the body's shade at its root, lit lower down. */
const limb = (id: string, c: string) =>
  `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops([
    [0, mix(c, deep(c), 0.6)],
    [0.45, c],
    [0.8, lit(c, 0.2)],
    [1, c],
  ])}</linearGradient>`;

/** coat, limb, far, tint (a second colour), trim (what it wears), belly, sheen, cheek, eyeball. */
export const familyDefs = (
  c: PetColors,
  id: (n: string) => string,
  tint: string,
) =>
  ball(id("n-coat"), c.body) +
  ball(id("n-tint"), tint) +
  ball(id("n-trim"), c.trim) +
  limb(id("n-limb"), c.body) +
  limb(id("n-far"), mix(c.body, deep(c.body), 0.7)) +
  `<radialGradient id="${id("n-belly")}" cx=".45" cy=".3" r=".75">${stops([
    [0, lit(c.belly, 0.45)],
    [0.7, c.belly],
    [1, mix(c.belly, c.body, 0.3)],
  ])}</radialGradient>` +
  `<radialGradient id="${id("n-sheen")}">${stops([
    [0, "#fff", 0.6],
    [0.5, "#fff", 0.3],
    [1, "#fff", 0],
  ])}</radialGradient>` +
  `<radialGradient id="${id("n-cheek")}">${stops([
    [0, c.cheek, 0.9],
    [0.5, c.cheek, 0.6],
    [1, c.cheek, 0],
  ])}</radialGradient>`;

/* ----------------------------------------------------------------- forms */

export const stroke = (d: string, color: string, w: number, op = 1) =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${op === 1 ? "" : ` opacity="${op}"`}/>`;
export const fill = (d: string, color: string, op = 1) =>
  `<path d="${d}" fill="${color}"${op === 1 ? "" : ` opacity="${op}"`}/>`;
export const oval = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  color: string,
  op = 1,
  turn = 0,
) =>
  `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${color}"${op === 1 ? "" : ` opacity="${op}"`}${turn ? ` transform="rotate(${turn} ${f(x)} ${f(y)})"` : ""}/>`;
/**
 * A part: its shape, what lies on it cut to that shape, its line. `edge` is
 * the line where it is left open (a limb that melts into the body).
 */
export function form(
  p: BodyPaint,
  name: string,
  d: string,
  paint: string,
  inner = "",
  { edge = d, w = 2 }: { edge?: string; w?: number } = {},
) {
  const clip = p.id(`n-${name}`);
  return (
    (inner ? `<clipPath id="${clip}"><path d="${d}"/></clipPath>` : "") +
    fill(d, paint) +
    (inner ? `<g clip-path="url(#${clip})">${inner}</g>` : "") +
    stroke(edge, p.line, w)
  );
}
/** The shade away from the light: all outside this oval, up and left of the form. */
export const shade = (
  [x, y, rx, ry]: readonly [number, number, number, number],
  color: string,
  op = 0.32,
) =>
  `<path fill-rule="evenodd" d="M-60 -60H160V160H-60Z M${f(x - rx)} ${y} a${rx} ${ry} 0 1 0 ${f(rx * 2)} 0 a${rx} ${ry} 0 1 0 ${f(-rx * 2)} 0Z" fill="${color}" opacity="${op}"/>`;
export const sheen = (
  p: BodyPaint,
  x: number,
  y: number,
  rx: number,
  ry: number,
  turn = -18,
) => oval(x, y, rx, ry, url(p, "n-sheen"), 1, turn);
/** A closed shape through `pts` with soft corners of radius `r`. */
export function soft(pts: readonly Pt[], r: number) {
  const n = pts.length;
  const toward = (a: Pt, b: Pt): Pt => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const t = Math.min(r / len, 0.5);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  return (
    pts
      .map((q, i) => {
        const [ax, ay] = toward(q, pts[(i + n - 1) % n]!);
        const [bx, by] = toward(q, pts[(i + 1) % n]!);
        return `${i ? "L" : "M"}${f(ax)} ${f(ay)}Q${f(q[0])} ${f(q[1])} ${f(bx)} ${f(by)}`;
      })
      .join("") + "Z"
  );
}
/** Points turned over about x. */
export const flip = (pts: readonly Pt[], about = 50): Pt[] =>
  pts.map(([x, y]): Pt => [2 * about - x, y]);

/* ------------------------------------------------------------------ face */

/**
 * The family's eye: dark, its color glowing up from below, one light from the
 * upper left. `lid` (0 to 1) lowers a relaxed lid of the coat over it.
 */
export function eye(
  p: BodyPaint,
  x: number,
  y: number,
  rx: number,
  ry: number,
  { glow = 0.9, lid = 0, coat = "" } = {},
) {
  const top = y - ry + 2 * ry * lid;
  // Where the lid's edge meets the eye's.
  const half = lid ? rx * Math.sqrt(1 - ((top - y) / ry) ** 2) : 0;
  const hy = lid ? Math.max(y - ry * 0.36, top + ry * 0.42) : y - ry * 0.36;
  return (
    oval(x, y, rx, ry, p.ink) +
    oval(x, y + ry * 0.36, rx * 0.76, ry * 0.52, p.iris, glow) +
    oval(x, y + ry * 0.08, rx * 0.46, ry * 0.46, p.ink, 0.85) +
    oval(x - rx * 0.28, hy, rx * 0.36, ry * 0.32, "#fff") +
    oval(x + rx * 0.36, y + ry * 0.42, rx * 0.17, ry * 0.15, "#fff", 0.9) +
    (lid
      ? fill(
          `M${f(x - half - 0.3)} ${f(top)}A${f(rx + 0.3)} ${f(ry + 0.3)} 0 0 1 ${f(x + half + 0.3)} ${f(top)}Q${x} ${f(top - ry * 0.46)} ${f(x - half - 0.3)} ${f(top)}Z`,
          coat,
        ) +
        stroke(
          `M${f(x - half)} ${f(top)}Q${x} ${f(top - ry * 0.46)} ${f(x + half)} ${f(top)}`,
          p.ink,
          0.9,
        )
      : "")
  );
}
export const eyes = (...e: string[]) => `<g class="pet-eyes">${e.join("")}</g>`;
export const cheek = (p: BodyPaint, x: number, y: number, s = 1) =>
  oval(x, y, 4.9 * s, 3.3 * s, url(p, "n-cheek"), 0.85);

/* ----------------------------------------------------------------- limbs */

/** A soft little foot, two creases: its sole at `ground`. */
export function foot(
  p: BodyPaint,
  x: number,
  ground: number,
  half: number,
  tall: number,
  { far = false, crease = 0 } = {},
) {
  const y = ground - tall;
  const d = `M${f(x - half * 0.5)} ${f(y + 0.4)}Q${f(x - half)} ${f(y + tall * 0.35)} ${f(x - half)} ${f(y + tall * 0.62)}Q${f(x - half)} ${ground} ${x} ${ground}Q${f(x + half)} ${ground} ${f(x + half)} ${f(y + tall * 0.62)}Q${f(x + half)} ${f(y + tall * 0.35)} ${f(x + half * 0.5)} ${f(y + 0.4)}Q${x} ${f(y - 1)} ${f(x - half * 0.5)} ${f(y + 0.4)}Z`;
  const c = x + crease;
  return (
    form(p, "foot", d, url(p, far ? "n-far" : "n-limb"), "", { w: 1.7 }) +
    stroke(
      `M${f(c - half * 0.3)} ${f(ground - 2.5)}v1.7M${f(c + half * 0.3)} ${f(ground - 2.5)}v1.7`,
      p.line,
      0.9,
      0.65,
    )
  );
}
/** A mitt's middle and its turn (degrees). */
export type MittAt = readonly [x: number, y: number, turn: number];
/** Where a mitt's arm meets the body: the joint it turns on. */
export const shoulder = ([x, y, turn]: MittAt): [number, number] => {
  const a = (turn * Math.PI) / 180;
  return [f(x + 4.4 * Math.sin(a)), f(y - 4.4 * Math.cos(a))];
};
/** A soft mitt at the end of a short arm, its line open at the shoulder. */
export function mitt(
  p: BodyPaint,
  x: number,
  y: number,
  turn: number,
  { far = false, long = 5.4 } = {},
) {
  const side = `C-3.9 -1 -4.4 2.4 -3.5 ${f(long * 0.62)}C-2.8 ${f(long + 1.2)} 2.8 ${f(long + 1.2)} 3.5 ${f(long * 0.62)}C4.4 2.4 3.9 -1 2.6 -4.4`;
  return (
    `<g transform="translate(${x} ${y}) rotate(${turn})">` +
    fill(
      `M-2.6 -4.4${side}Q0 -6.4 -2.6 -4.4Z`,
      url(p, far ? "n-far" : "n-limb"),
    ) +
    stroke(`M-2.6 -4.4${side}`, p.line, 1.7) +
    stroke(
      `M-1.2 ${f(long * 0.5)}v1.6M1.2 ${f(long * 0.5)}v1.6`,
      p.line,
      0.8,
      0.6,
    ) +
    `</g>`
  );
}
