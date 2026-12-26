import { BATTLE_GROUND_FLAT, PLAZA_SHADOW_ALPHA } from "../ground";
import { plazaGround, plazaGroundY } from "./plaza-cosmetics";

/**
 * What a Plaza fighter casts on the ground: its shadow and, under your own
 * fighter, the gold ring that marks you (brighter, with a pulsing outer
 * ring, while a buff is on). Both lie on the champion's ground point and
 * footprint (ground.ts, `plazaGroundY`), where its Aura lies too, so the
 * three share one centre on every champion (owner, 16 Dec: the gold ring
 * sat above the shadow and the Aura of a champion whose ground lies below
 * its feet line, Shadopus by 6 px).
 */
export interface GroundMarked {
  x: number;
  y: number;
  /** Height in the air: the shadow shrinks as it rises. */
  z: number;
  character?: string | null;
  /** The Aura worn: your rings lie outside it. */
  aura?: string | null;
}

/** Radii (Plaza px, before the footprint): the shadow, your ring, the buff's. */
export const SHADOW_R = 24;
export const YOU_RING_R = 29;
export const BUFF_RING_R = 36;
/** With an Aura on, both your rings lie this much further out, clear of its
 *  edge: at 29 the gold ran over it and hid Halo's rainbow (23 Dec 2026).
 *  Without one they stay close to the feet. */
export const AURA_RING_ROOM = 4;
/** The rainbow ring round someone a rainbow gift box lit (plaza-gifts.ts). */
export const GIFT_RING_R = 30;

/** An ellipse on the fighter's ground, `r` wide before its footprint. */
export function onPlazaGround(b: GroundMarked, r: number) {
  const wide = plazaGround(b.character).wide;
  return {
    x: b.x,
    y: plazaGroundY(b),
    rx: r * wide,
    ry: r * BATTLE_GROUND_FLAT * wide,
  };
}

/** Draw the shadow, and your ring when `me` (not in a photo). */
export function drawGroundMarks(
  g: CanvasRenderingContext2D,
  b: GroundMarked,
  mine: { me: boolean; buff: number; time: number },
) {
  const lift = 1 - Math.min(0.6, b.z / 220);
  const shadow = onPlazaGround(b, SHADOW_R * lift);
  g.fillStyle = `rgba(0,0,0,${PLAZA_SHADOW_ALPHA})`;
  g.beginPath();
  g.ellipse(shadow.x, shadow.y, shadow.rx, shadow.ry, 0, 0, 7);
  g.fill();
  if (!mine.me) return;
  // Read from the Aura each frame: they change together, in one frame.
  const room = b.aura ? AURA_RING_ROOM : 0;
  const ring = onPlazaGround(b, YOU_RING_R + room);
  g.strokeStyle = mine.buff > 0 ? "#ffd84a" : "#ffd65b";
  g.lineWidth = 2.5;
  g.beginPath();
  g.ellipse(ring.x, ring.y, ring.rx, ring.ry, 0, 0, 7);
  g.stroke();
  if (mine.buff > 0) {
    const outer = onPlazaGround(b, BUFF_RING_R + room);
    g.strokeStyle = `rgba(255,216,74,${0.4 + 0.3 * Math.sin(mine.time * 10)})`;
    g.beginPath();
    g.ellipse(outer.x, outer.y, outer.rx, outer.ry, 0, 0, 7);
    g.stroke();
  }
}
