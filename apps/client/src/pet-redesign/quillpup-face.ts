import type { BodyPaint } from "../pets/pet-bodies";
import { mix } from "../pets/pet-colour";
import { eye, f, fill, oval, stroke, url } from "./kit";

/** What Quillpup's face is made of, in both directions. */

/** A glossy button of an eye with a tuft of a brow raised on its outer side. */
export const button = (
  p: BodyPaint,
  x: number,
  y: number,
  rx: number,
  ry: number,
  out: 1 | -1,
) =>
  eye(p, x, y, rx, ry, { glow: 0.5 }) +
  `<path class="pet-brow" d="M${f(x - out * rx * 0.6)} ${f(y - ry * 1.36)}Q${f(x + out * rx * 0.3)} ${f(y - ry * 1.84)} ${f(x + out * rx * 1.05)} ${f(y - ry * 1.36)}" fill="none" stroke="${p.line}" stroke-width="1.6" stroke-linecap="round"/>`;
/** A small wet nose and the mouth under it. */
export const snout = (p: BodyPaint, x: number, y: number, s = 1) =>
  fill(
    `M${f(x - 2.7 * s)} ${f(y - 0.4 * s)}Q${f(x - 2.7 * s)} ${f(y - 1.8 * s)} ${x} ${f(y - 1.8 * s)}Q${f(x + 2.7 * s)} ${f(y - 1.8 * s)} ${f(x + 2.7 * s)} ${f(y - 0.4 * s)}Q${f(x + 1.8 * s)} ${f(y + 1.8 * s)} ${x} ${f(y + 1.8 * s)}Q${f(x - 1.8 * s)} ${f(y + 1.8 * s)} ${f(x - 2.7 * s)} ${f(y - 0.4 * s)}Z`,
    mix(p.line, "#1a1210", 0.5),
  ) + oval(x - 0.8 * s, y - 0.9 * s, 1 * s, 0.5 * s, "#fff", 0.85);
/** Its mouth, and the one small round tooth that got away. */
export const tooth = (p: BodyPaint, x: number, y: number) =>
  `<path d="M${f(x + 0.9)} ${f(y + 1.5)}h1.9v1.1q-.95 1.3 -1.9 0Z" fill="#fff" stroke="${p.line}" stroke-width=".5" stroke-linejoin="round"/>` +
  stroke(
    `M${x} ${f(y - 0.6)}v1.3M${f(x - 3.4)} ${f(y + 0.4)}Q${f(x - 1.7)} ${f(y + 2.6)} ${x} ${f(y + 0.7)}Q${f(x + 1.7)} ${f(y + 2.6)} ${f(x + 3.4)} ${f(y + 0.4)}`,
    p.ink,
    1.2,
  );
/** A round ear; from behind, its back. `k` narrows it as it turns away. */
export const ear = (
  p: BodyPaint,
  x: number,
  y: number,
  turn: number,
  k = 1,
  far = false,
  inside = true,
) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k} 1)">` +
  `<path d="M0 -7.4C5 -7.4 6.8 -2.4 6 2.4C5.4 5.6 -5.4 5.6 -6 2.4C-6.8 -2.4 -5 -7.4 0 -7.4Z" fill="${url(p, far ? "n-far" : "n-coat")}" stroke="${p.line}" stroke-width="1.7"/>` +
  (inside
    ? fill(
        "M0 -4.6C3 -4.6 4.2 -1.6 3.7 1.7C3 3.4 -3 3.4 -3.7 1.7C-4.2 -1.6 -3 -4.6 0 -4.6Z",
        mix(p.c.cheek, p.c.body, 0.28),
      )
    : "") +
  `</g>`;
