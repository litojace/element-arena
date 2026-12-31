import type { BodyPaint, BodyView } from "../pets/pet-bodies";
import { mix } from "../pets/pet-colour";
import { deep, f, fill, lit, stroke } from "./kit";

export interface LeafCut {
  /** Its length and half width. */
  long: number;
  half: number;
  /** Degrees above level; `dir` -1 points it left. */
  up: number;
  dir: 1 | -1;
  /** How far its middle arches over, so the tip hangs. */
  arch?: number;
  veins?: boolean;
  w?: number;
}
/** A leaf from its foot at (x, y): lit above its midrib, shaded below it. */
export function leaf(p: BodyPaint, x: number, y: number, cut: LeafCut) {
  const { long: l, half: h, up, dir, arch = 0, veins = true, w = 1.6 } = cut;
  const c = p.c.accent;
  const over = `C${f(l * 0.1)} ${f(-h * 1.3 - arch)} ${f(l * 0.76)} ${f(-h * 1.45 - arch)} ${l} ${f(-h * 0.1)}`;
  const under = `C${f(l * 0.92)} ${f(h * 0.85)} ${f(l * 0.36)} ${f(h * 1.15 - arch * 0.5)} 0 0Z`;
  const rib = `Q${f(l * 0.5)} ${f(-arch * 1.15 - h * 0.1)} ${l} ${f(-h * 0.1)}`;
  const at = (t: number) => [
    2 * (1 - t) * t * l * 0.5 + t * t * l,
    2 * (1 - t) * t * (-arch * 1.15 - h * 0.1) - t * t * h * 0.1,
  ];
  const side = [0.34, 0.6]
    .map((t) => {
      const [vx, vy] = at(t);
      return `M${f(vx!)} ${f(vy!)}q${f(l * 0.05)} ${f(-h * 0.38)} ${f(l * 0.13)} ${f(-h * 0.56)}M${f(vx!)} ${f(vy!)}q${f(l * 0.07)} ${f(h * 0.2)} ${f(l * 0.15)} ${f(h * 0.3)}`;
    })
    .join("");
  return (
    `<g transform="translate(${x} ${y}) scale(${dir} 1) rotate(${-up})">` +
    fill(`M0 0${over}${under}`, lit(c, 0.3)) +
    fill(`M0 0${rib}${under}`, mix(c, deep(c), 0.25)) +
    stroke(
      `M${f(l * 0.06)} ${f(-arch * 0.12)}${rib.replace(` ${l} `, ` ${f(l * 0.9)} `)}`,
      lit(c, 0.62),
      1,
    ) +
    (veins ? stroke(side, lit(c, 0.55), 0.7, 0.8) : "") +
    stroke(`M0 0${over}${under}`, p.line, w) +
    `</g>`
  );
}
/** A stem from (x, y) up to `top`. */
export const stem = (p: BodyPaint, x: number, y: number, top: number) => {
  const d = `M${x} ${y}Q${f(x - 0.9)} ${f((y + top) / 2)} ${x} ${top}`;
  return stroke(d, p.line, 4) + stroke(d, lit(p.c.accent, 0.12), 2.4);
};
/** A leaf of the crown: its length, half width and lift (degrees). */
export type Cut = readonly [long: number, half: number, up: number];
/** Where the crown's two leaves grow, and each one's cut (left as seen, right). */
export const CROWN: Record<BodyView, { x: number; l: Cut; r: Cut }> = {
  front: { x: 50, l: [29, 9, 40], r: [29, 9, 40] },
  front3q: { x: 48.6, l: [23, 8, 40], r: [28, 9, 40] },
  side: { x: 52, l: [21, 7.6, 46], r: [28, 9, 36] },
  back3q: { x: 51.8, l: [28, 9, 40], r: [23, 8, 40] },
  back: { x: 50, l: [29, 9, 40], r: [29, 9, 40] },
};
export interface Sprig {
  /** The height its leaves part at. */
  y: number;
  leaf: (x: number, y: number, cut: Cut, dir: 1 | -1) => string;
  middle: (x: number, y: number) => string;
}
/** What grows on its head: a stem, two leaves and what is between them. */
export function sprig(p: BodyPaint, view: BodyView, { y, ...draw }: Sprig) {
  const { x, l, r } = CROWN[view];
  return `<g class="pet-sprout">${stem(p, x, 40, y - 1)}${draw.leaf(x, y, l, -1)}${draw.leaf(x, y, r, 1)}${draw.middle(x, y)}</g>`;
}
/** Its tail from behind (rootTail): it curls up toward you. */
export const rootCurl = (p: BodyPaint, x: number, y: number) =>
  `<circle cx="${x}" cy="${y}" r="5" fill="${mix(lit(p.c.body, 0.35), p.c.belly, 0.4)}" stroke="${p.line}" stroke-width="1.7"/>` +
  stroke(
    `M${f(x - 3.4)} ${f(y + 3.2)}C${f(x + 1)} ${f(y + 5)} ${f(x + 3.4)} ${f(y + 1)} ${f(x + 2)} ${f(y - 1.2)}C${f(x + 0.4)} ${f(y - 3)} ${f(x - 2.4)} ${f(y - 1.4)} ${f(x - 1)} ${f(y + 0.6)}`,
    p.line,
    1.3,
  );
/** The little root curled behind it: its tail. `dir` 1 curls to the right. */
export const rootTail = (
  p: BodyPaint,
  x: number,
  y: number,
  dir: 1 | -1 = 1,
) => {
  const s = (n: number) => f(x + dir * n);
  const d = `M${s(-5)} ${f(y - 1)}C${s(1)} ${f(y + 2.4)} ${s(8.6)} ${f(y + 1)} ${s(8.4)} ${f(y - 4.6)}C${s(8.2)} ${f(y - 8.8)} ${s(3)} ${f(y - 8.4)} ${s(3.8)} ${f(y - 5)}`;
  return (
    stroke(d, p.line, 5) +
    stroke(d, mix(lit(p.c.body, 0.35), p.c.belly, 0.4), 3)
  );
};
