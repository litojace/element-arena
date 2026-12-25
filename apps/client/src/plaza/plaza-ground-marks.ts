import { BATTLE_GROUND_FLAT, PLAZA_SHADOW_ALPHA } from "../ground";
import { plazaGround, plazaGroundY } from "./plaza-cosmetics";

/**
 * What a Plaza fighter casts on the ground: its one shadow (its picture and
 * its rig carry none) and, under your own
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
  /** Height in the air: the shadow shrinks and lightens as it rises. */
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

/** Where a pose holds the body from its ground point (Plaza px): the shadow
 *  goes with it. */
export interface OffGround {
  /** Sideways, a sway. */
  aside: number;
  /** Up, a hop. */
  hop: number;
}
const STANDING: OffGround = { aside: 0, hop: 0 };
/**
 * The shadow from its middle to its edge: as dark under the soles as the two
 * it replaces were together, the ground's own darkness round them, then soft
 * to nothing, so it reads as the body's and not as a disc.
 */
const SHADE = [
  [0, 0.46],
  [0.35, 0.44],
  [0.6, PLAZA_SHADOW_ALPHA],
  [0.82, 0.1],
  [1, 0],
] as const;
const shades = new WeakMap<CanvasRenderingContext2D, CanvasGradient>();
/** SHADE over a circle of radius 1, made once for each canvas. */
function shadeOf(g: CanvasRenderingContext2D) {
  let shade = shades.get(g);
  if (!shade) {
    shade = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [at, alpha] of SHADE)
      shade.addColorStop(at, `rgba(0,0,0,${alpha})`);
    shades.set(g, shade);
  }
  return shade;
}
/** The shadow at `height` above the ground: its size and strength (1: as
 *  standing). It has shrunk all it does by 66 px. */
export function shadowAt(height: number) {
  const gone = Math.min(0.6, Math.max(0, height) / 110);
  return { size: 1 - gone, strength: 1 - gone / 2 };
}

/** Draw the shadow, and your ring when `me` (not in a photo). */
export function drawGroundMarks(
  g: CanvasRenderingContext2D,
  b: GroundMarked,
  mine: { me: boolean; buff: number; time: number },
  body: OffGround = STANDING,
) {
  const { size, strength } = shadowAt(b.z + body.hop);
  const shadow = onPlazaGround(b, SHADOW_R * size);
  g.save();
  g.globalAlpha *= strength;
  g.translate(shadow.x + body.aside, shadow.y);
  g.scale(shadow.rx, shadow.ry);
  g.fillStyle = shadeOf(g);
  g.beginPath();
  g.ellipse(0, 0, 1, 1, 0, 0, 7);
  g.fill();
  g.restore();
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
