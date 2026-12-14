/**
 * Moon Tide's own piece (a Legendary): a staff standing on its centre
 * scute (pet-bodies.ts SHELL_CROWN, measured), a crescent moon at its top
 * with a small star hanging from it. The moon rides the ornament's bone
 * (`accTop`, the rig's "rock"): it rocks like a boat on the tide. It
 * drops Lantern Keeper's lantern (an Epic).
 */
import type { PetView } from "../pet-art";
import { SHELL_CROWN } from "../pet-bodies";
import { dark, light } from "../pet-colour";
import {
  f,
  star4,
  turned,
  type FormPaint,
  type FormPieces,
} from "../mythic/kit";

/** Turned three-quarters or side on, it narrows about its pole. */
const TURN: Record<PetView, number> = {
  front: 1,
  front3q: 0.85,
  side: 0.8,
  back3q: 0.85,
  back: 1,
};
/** How far its pole's top stands over the scute's top (the moon turns there). */
export const STAFF_TOP = 10;
/** Its moon and star, drawn this much larger than their lines (they read at fight size). */
const MOON_GROW = 1.5;
/** Its foot: on the centre scute, a little into the dome (as the turret's). */
const foot = (view: PetView): [number, number] => [
  SHELL_CROWN[view].x,
  SHELL_CROWN[view].y + 2.5,
];

export function moonStaff(p: FormPaint, view: PetView): FormPieces {
  const { c, line } = p;
  const [x, y] = foot(view);
  const top = y - 2.5 - STAFF_TOP;
  const k = TURN[view];
  const pole =
    // A real staff: a thick shaft, its ink edge, a light along it.
    `<path d="M${x} ${y} L ${x} ${top}" stroke="${line}" stroke-width="4.8" stroke-linecap="round"/>` +
    `<path d="M${x} ${y} L ${x} ${top}" stroke="${light(c.accent, 0.35)}" stroke-width="2.8" stroke-linecap="round"/>` +
    `<path d="M${f(x - 0.5)} ${f(y - 2)} L ${f(x - 0.5)} ${f(top + 1)}" stroke="#fff" stroke-width=".7" stroke-linecap="round" opacity=".6"/>` +
    // A collar where it stands, and one under the moon.
    `<ellipse cx="${x}" cy="${f(y - 1)}" rx="3.4" ry="1.6" fill="${c.accent}" stroke="${line}" stroke-width="1"/>` +
    `<ellipse cx="${x}" cy="${f(top + 2)}" rx="2.2" ry="1.1" fill="${c.accent}" stroke="${line}" stroke-width=".9"/>`;
  // The crescent, opening up and to its right, its tips over the pole.
  const mx = x,
    my = top - 6.5;
  const moon =
    `<path d="M${f(mx - 6.4)} ${f(my - 2)} A 7.2 7.2 0 1 0 ${f(mx + 5.6)} ${f(my + 3.6)} A 5.6 5.6 0 1 1 ${f(mx - 6.4)} ${f(my - 2)} Z" fill="${light(c.trim, 0.55)}" stroke="${dark(c.accent, 0.1)}" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M${f(mx - 4.6)} ${f(my + 2.4)} Q ${f(mx - 3)} ${f(my + 5.6)} ${f(mx + 0.6)} ${f(my + 5.8)}" fill="none" stroke="#fff" stroke-width=".9" stroke-linecap="round" opacity=".7"/>` +
    // A small star on a thread from its lower tip.
    `<path d="M${f(mx + 5.2)} ${f(my + 3.8)} L ${f(mx + 5.2)} ${f(my + 8.4)}" stroke="${dark(c.trim, 0.3)}" stroke-width=".6"/>` +
    star4(f(mx + 5.2), f(my + 10.6), 3, "#fff6c2");
  const grown = `<g transform="translate(${x} ${top}) scale(${MOON_GROW}) translate(${-x} ${-top})">${moon}</g>`;
  return {
    body: { over: turned(pole, x, k) },
    accTop: { over: turned(grown, x, k) },
  };
}
