/**
 * Golden Fortress's own piece (a Legendary): a castle turret on its shell
 * (battlements, a gate, a gem, a gold band), standing on the centre scute
 * (pet-bodies.ts SHELL_CROWN, measured), narrower three-quarters and side
 * on, and a pennant on its pole that rides the ornament's bone (`accTop`,
 * the rig's "flag"): it waves.
 */
import type { PetView } from "../pet-art";
import { SHELL_CROWN } from "../pet-bodies";
import { dark, light } from "../pet-colour";
import { f, turned, type FormPaint, type FormPieces } from "../mythic/kit";

/** Turned three-quarters or side on, it narrows about its middle. */
const TURN: Record<PetView, number> = {
  front: 1,
  front3q: 0.8,
  side: 0.8,
  back3q: 0.8,
  back: 1,
};
/** The turret's foot: on the centre scute, a little into the dome. */
const turretFoot = (view: PetView): [number, number] => [
  SHELL_CROWN[view].x,
  SHELL_CROWN[view].y + 2.5,
];
/** How far its pole's top stands over its foot (the pennant turns there). */
export const TURRET_POLE_TOP = 30;

export function fortressTurret(p: FormPaint, view: PetView): FormPieces {
  const { c, line, id } = p;
  const [x, y] = turretFoot(view);
  const k = TURN[view];
  const w = 8,
    h = 13;
  const stone = `url(#${id("turret")})`;
  const merlons = [-w, -w / 3, w / 3]
    .map(
      (dx) =>
        `<rect x="${f(x + dx)}" y="${f(y - h - 4)}" width="${f((w * 2) / 3 - 1)}" height="4.2" fill="${stone}" stroke="${line}" stroke-width="1.3"/>`,
    )
    .join("");
  const turret =
    `<defs><linearGradient id="${id("turret")}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${light(c.body, 0.35)}"/><stop offset=".6" stop-color="${c.body}"/><stop offset="1" stop-color="${dark(c.body, 0.2)}"/></linearGradient></defs>` +
    merlons +
    `<path d="M${x - w} ${y} L ${x - w} ${y - h} L ${x + w} ${y - h} L ${x + w} ${y} Q ${x} ${f(y + 2.4)} ${x - w} ${y} Z" fill="${stone}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/>` +
    // A gate, a gem over it, a band of gold.
    `<path d="M${f(x - 2.6)} ${y + 1} L ${f(x - 2.6)} ${y - 4} Q ${x} ${y - 7} ${f(x + 2.6)} ${y - 4} L ${f(x + 2.6)} ${y + 1} Z" fill="${dark(c.accent, 0.35)}" stroke="${line}" stroke-width=".9"/>` +
    `<path d="M${x - w} ${y - h + 3} L ${x + w} ${y - h + 3}" stroke="${c.accent}" stroke-width="1.4"/>` +
    `<path d="M${x} ${f(y - h + 4.6)} l 2 2.4 l -2 2.4 l -2 -2.4 Z" fill="${c.trim}" stroke="${line}" stroke-width=".7"/>` +
    // Its pole.
    `<path d="M${x} ${y - h - 4} L ${x} ${y - h - 17}" stroke="${line}" stroke-width="2.4" stroke-linecap="round"/>` +
    `<path d="M${x} ${y - h - 4} L ${x} ${y - h - 17}" stroke="${light(c.accent, 0.2)}" stroke-width="1.1" stroke-linecap="round"/>`;
  // Its pennant: the part that waves.
  const top = y - h - 17;
  const pennant =
    `<path d="M${x} ${top} C ${x + 5} ${f(top - 1.6)} ${x + 9} ${f(top + 2.4)} ${x + 14} ${top + 3} L ${x} ${top + 7} Z" fill="${c.trim}" stroke="${line}" stroke-width="1.2" stroke-linejoin="round"/>` +
    `<path d="M${f(x + 1.4)} ${f(top + 2.2)} C ${x + 5} ${f(top + 1.4)} ${x + 8} ${top + 3} ${f(x + 10.4)} ${f(top + 3.4)}" fill="none" stroke="#fff" stroke-width=".7" opacity=".6"/>` +
    `<circle cx="${x}" cy="${top - 1}" r="1.5" fill="${c.accent}" stroke="${line}" stroke-width=".7"/>`;
  return {
    body: { over: turned(turret, x, k) },
    accTop: { over: turned(pennant, x, k) },
  };
}
