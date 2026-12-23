// The shape of Snoozaku's trunk grown as long as its lane: its middle line,
// from its face to its curled tip, and how thick it is on the way.
import type { Grows } from "../../boss-lent-parts";
import { clamp, mix, smooth } from "../kit/motion";

export interface Lane {
  x: number;
  y: number;
  tx: number;
  ty: number;
  /** Half as wide as what it hits. */
  radius: number;
}
export interface Point {
  x: number;
  y: number;
}
/** A place on its middle line, on the screen, and how thick it is there. */
export interface Node extends Point {
  r: number;
  /** How far clear of its face it is: 0 is its face still, 1 all trunk. */
  out: number;
}
export const NODES = 26;
/** How long it is standing: a share of its lane. */
const STANDS = 0.66;
/** On today's body: as wide as its muzzle, over its mouth, in smooth fur. */
export const ON_TODAY: Grows = { root: 30, tip: 17, lower: 11, furry: false };
/** Its everyday trunk is as thick as this there (px): what it grows from. */
const EVERYDAY = 15;
/** Over so much of its length it turns from face to trunk (px). */
const LEAVES = 46;
/** Less of it than this is no longer than its everyday trunk, which it is then. */
export const LENDS = 0.12;
/** From here on (a share of its length) its end curls. */
const CURLS = 0.7;
/** Where it leaves the floor for its face: the last of its length (px). */
export const LIFTS = 85;

/**
 * Its middle line. `grown` 0 to 1 is how much of it is out, `fallen` 0 stands
 * and 1 lies along its lane, `sway` leans it a little (radians).
 */
export function trunkLine(
  root: { x: number; y: number },
  lane: Lane,
  grown: number,
  fallen: number,
  sway = 0,
  grows = ON_TODAY,
): Node[] {
  const dx = lane.tx - lane.x,
    dy = lane.ty - lane.y,
    long = Math.hypot(dx, dy) || 1,
    side = dx < 0 ? -1 : 1,
    step = (long * STANDS * grown) / (NODES - 1),
    full = smooth((grown - LENDS) / 0.3),
    from = { x: root.x, y: root.y + grows.lower * full };
  let { x, y } = from;
  return Array.from({ length: NODES }, (_, i) => {
    const s = i / (NODES - 1),
      curl = clamp((s - CURLS) / (1 - CURLS)),
      // Out of its face, clear of it, up, a little back, and over at the tip.
      way = mix(-0.15, 1.72, smooth(s / 0.45)) + sway * s - 3.4 * curl ** 1.4;
    if (i) {
      x += side * Math.cos(way) * step;
      y -= Math.sin(way) * step;
    }
    // Lying: down from its face to the floor, and straight out to the end.
    const along = s * long * grown,
      down = smooth(along / LIFTS),
      hook = curl ** 2 * lane.radius * 0.42,
      lies = {
        x: mix(
          from.x + (dx / long) * along,
          lane.x + (dx / long) * along,
          down,
        ),
        y: mix(
          from.y + (dy / long) * along,
          lane.y + (dy / long) * along,
          down,
        ),
      };
    return {
      x: mix(x, lies.x - (dy / long) * hook, fallen),
      y: mix(y, lies.y + (dx / long) * hook, fallen),
      r: mix(grows.root, grows.tip, s) * mix(EVERYDAY / grows.root, 1, full),
      out: smooth((s * step * (NODES - 1)) / LEAVES),
    };
  });
}
