/**
 * What the Ascendant Storm Twins' attacks cover and who they reach: pure
 * questions about places, signs and reach, asked by their rules
 * (raid-ascendant-storm-twins.ts), the Spire and the tests.
 */
import {
  CHARACTERS,
  FIGHTER_IDS,
  RULES,
  type Fighter,
} from "../../../packages/shared/src/index.js";
import {
  ASCENDANT_STORM_TWINS as A,
  RAID_TELEGRAPH_FLOOR,
  STORM_TWINS as S,
  stormBeamPoints,
  stormSegmentDistance,
  type RaidAttack,
  type RaidWarning,
  type StormMirror,
} from "../../../packages/shared/src/raid.js";
import { RAID_REACTION, RAID_SLOWEST_SPEED } from "./raid-ai.js";

type Point = { x: number; y: number };

/** The slowest champion's basic attack interval (s): Mirror Charge fits it. */
export const SLOWEST_BASIC = Math.max(
  ...FIGHTER_IDS.map((id) => CHARACTERS[id].basic.interval ?? 0.5),
);

/**
 * Is a disc (centre, radius) within `margin` of a phone's touch controls
 * (ASCENDANT_STORM_TWINS.phoneControls)? A point is a disc of radius 0.
 */
export function twinsUnderControls(
  x: number,
  y: number,
  radius = 0,
  margin: number = A.controlMargin,
) {
  return A.phoneControls.some(([x0, y0, x1, y1]) => {
    const dx = Math.max(x0 - x, 0, x - x1),
      dy = Math.max(y0 - y, 0, y - y1);
    return (dx === 0 && dy === 0) || Math.hypot(dx, dy) < radius + margin;
  });
}
/** Is a twin's body (its whole hit circle) clear of the controls? */
export const twinClear = (p: Point) => !twinsUnderControls(p.x, p.y, S.radius);

/** Warnings with a place on the floor a raider stands outside of. */
export const TWIN_SPATIAL = new Set<RaidAttack>([
  "twin-rush",
  "link-beam",
  "static-field",
  "mirror-charge",
]);

/**
 * Would a raider standing at (x, y) be inside this warning's hit (`pad`:
 * the raider's radius plus any margin)? The landing's own tests: a rush
 * lane, a Link Beam (bent through its post; jumping also answers it), a
 * static field's circle, a Mirror Charge's overload ring. (A Short Circuit
 * is stood on, not avoided; claps are jumped; chains are spread from.)
 */
export function twinShapeHits(
  w: RaidWarning,
  x: number,
  y: number,
  posts: readonly Point[] = A.posts,
  pad: number = RULES.radius,
) {
  const p = { x, y };
  if (w.kind === "twin-rush")
    return stormSegmentDistance(p, w, { x: w.tx, y: w.ty }) < w.radius + pad;
  if (w.kind === "link-beam") {
    const pts = stormBeamPoints(w, { x: w.tx, y: w.ty }, w.beamPost, posts);
    return pts
      .slice(1)
      .some((q, i) => stormSegmentDistance(p, pts[i], q) < w.radius + pad);
  }
  if (
    w.kind === "static-field" ||
    // (Asked only where it can be left: alone, chainAlone.)
    w.kind === "chain-lightning" ||
    (w.kind === "mirror-charge" && w.overload)
  )
    return Math.hypot(x - w.x, y - w.y) < w.radius + pad;
  return false;
}

/** Is a raider at `p` standing on this Short Circuit (the landing's test)? */
export const onShort = (w: RaidWarning, p: Point) =>
  stormSegmentDistance(p, w, { x: w.tx, y: w.ty }) <= w.radius + RULES.radius;

/**
 * The share of a Short Circuit's shock each of `on` raiders standing on it
 * takes when `alive` of the party are up (0 on it: the arc each takes instead).
 */
export function shortShare(on: number, alive: number, partySize = alive) {
  if (on <= 0) return A.short.arc;
  if (partySize === 1) return A.short.alone;
  return Math.max(
    A.short.minShare,
    Math.min(A.short.maxShare, (A.short.perRaider * alive) / on),
  );
}

/** A raider's reach on a twin: its basic attack's range, short of the edge. */
export const twinReach = (p: Fighter) =>
  Math.max(60, CHARACTERS[p.character].basic.range * 0.8) + S.radius - 20;
/**
 * Seconds a raider at distance `d` from a drifting twin needs to land
 * `hits` on it: a reaction, the walk into reach at the slowest speed less
 * the twin's drift, the hits at the slowest basic attack, and a spare.
 */
export function mirrorNeed(d: number, reach: number, hits: number) {
  return (
    RAID_REACTION +
    Math.max(0, d - reach) / (RAID_SLOWEST_SPEED - A.mirror.chase) +
    hits * SLOWEST_BASIC +
    A.mirror.spare
  );
}
/** An overload ring's telegraph: at least walking out from its centre after a reaction. */
export const overloadDelay = () =>
  Math.max(
    A.mirror.delay,
    RAID_TELEGRAPH_FLOOR,
    RAID_REACTION +
      (A.mirror.radius + RULES.radius + 6) / RAID_SLOWEST_SPEED +
      0.1,
  );
/** A raider's Mirror Charge sign right now (alone, it flips at flipAt). */
export function mirrorSignOf(m: StormMirror, id: string, now: number) {
  const s = m.signs.find((x) => x.playerId === id)?.sign;
  if (s === undefined) return undefined;
  return m.flipAt !== undefined && now >= m.flipAt ? (-s as 1 | -1) : s;
}
