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
 * It is a limb, not a ribbon: no bend is tighter than so many times its half
 * width, or its inner side would cross itself.
 */
const BENDS = 1.3;
/** From its head's middle: how far its face is ahead, and its cheeks to the side (px). */
const FACE = 40,
  CHEEK = 46;
/** How much of its body's `lower` it needs when its face is seen in profile. */
const IN_PROFILE = 0.75;
/** Lying, it steers for its lane's middle so far ahead (px). */
const AHEAD = 60;

const turned = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));
/** The same direction, by the turn nearest to `other`. */
const nearest = (angle: number, other: number) => other + turned(angle - other);

/**
 * The directions of a limb's steps, one after another: it leaves along `first`
 * and turns where `wants` says, never tighter than it can bend.
 */
function limb(
  from: Point,
  first: number,
  step: number,
  thick: readonly number[],
  wants: (at: Point, s: number) => number,
) {
  let way = first,
    { x, y } = from;
  return Array.from({ length: NODES - 1 }, (_, i) => {
    const most = step / (BENDS * thick[i]);
    if (i) way += clamp(wants({ x, y }, i / (NODES - 1)) - way, -most, most);
    x += Math.cos(way) * step;
    y += Math.sin(way) * step;
    return way;
  });
}
/** Standing: out beside its cheek, up, a little back, and over at the tip. */
function stands(
  from: Point,
  faces: number,
  side: number,
  step: number,
  thick: readonly number[],
  sway: number,
) {
  // Its middle rises so far out that its inner side clears the cheek, and the
  // far eye's lashes past it.
  const out = CHEEK + thick[0] + 13 - side * FACE * Math.cos(faces),
    level = side > 0 ? 0 : Math.PI,
    bend = BENDS * thick[0],
    first =
      level +
      turned(
        Math.atan2(0.7 * Math.sin(faces), Math.cos(faces) + 0.9 * side) - level,
      );
  return limb(from, first, step, thick, ({ x }, s) => {
    const curl = clamp((s - CURLS) / (1 - CURLS)),
      up = side * (x - from.x) > out - bend ? 1.72 : 0;
    return level - side * (up + sway * s - 3.4 * curl ** 1.4);
  });
}
/** Lying: down to the middle of its lane, and straight out along it. */
function lies(
  from: Point,
  faces: number,
  lane: Lane,
  length: number,
  thick: readonly number[],
) {
  const along = Math.atan2(lane.ty - lane.y, lane.tx - lane.x),
    [ux, uy] = [Math.cos(along), Math.sin(along)];
  return limb(from, faces, length / (NODES - 1), thick, (at, s) => {
    const off = (at.y - lane.y) * ux - (at.x - lane.x) * uy,
      curl = clamp((s - CURLS) / (1 - CURLS));
    return nearest(along, faces) - Math.atan2(off, AHEAD) + 0.5 * curl ** 2;
  });
}
/** Where a limb of these directions gets to. */
function walk(from: Point, ways: readonly number[], step: number) {
  const places = [{ x: from.x, y: from.y }];
  for (const way of ways) {
    const { x, y } = places[places.length - 1];
    places.push({ x: x + Math.cos(way) * step, y: y + Math.sin(way) * step });
  }
  return places;
}

/**
 * Its middle line. `grown` 0 to 1 is how much of it is out, `fallen` 0 stands
 * and 1 lies along its lane, `sway` leans it a little (radians).
 */
export function trunkLine(
  root: Point & { faces?: number },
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
    full = smooth((grown - LENDS) / 0.3),
    faces = root.faces ?? Math.atan2(dy, dx),
    // In profile its eye is behind it, not over it: it needs to be less low.
    lower = grows.lower * mix(1, IN_PROFILE, Math.abs(Math.cos(faces))),
    from = { x: root.x, y: root.y + lower * full },
    thick = Array.from(
      { length: NODES },
      (_, i) =>
        mix(grows.root, grows.tip, i / (NODES - 1)) *
        mix(EVERYDAY / grows.root, 1, full),
    ),
    last = NODES - 1,
    tall = long * STANDS * grown,
    up = stands(from, faces, side, tall / last, thick, sway);
  // Lying, its tip gets as far along its lane as it has grown: to its very end.
  const reach = ({ x, y }: Point) =>
      ((x - lane.x) * dx + (y - lane.y) * dy) / long,
    goal = mix(reach(from), long, grown);
  let length = Math.max(1, goal - reach(from)),
    down = lies(from, faces, lane, length, thick);
  for (let i = 0; i < 3; i++) {
    const tip = walk(from, down, length / last)[last];
    length = Math.max(1, length + goal - reach(tip));
    down = lies(from, faces, lane, length, thick);
  }
  // It falls by turning, not by sliding: what lies between two limbs that
  // bend gently bends gently too.
  const round = nearest(down[0], up[0]) - down[0],
    ways = up.map((way, i) => mix(way, down[i] + round, fallen)),
    step = mix(tall, length, fallen) / last;
  return walk(from, ways, step).map((place, i) => ({
    ...place,
    r: thick[i],
    out: smooth((i * step) / LEAVES),
  }));
}
