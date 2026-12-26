import type Phaser from "phaser";
import type { Ability } from "@arena/shared";
import {
  alongLegs,
  dashPath,
  legsOf,
  nearestAlong,
  type DashLeg,
} from "../battle/dash-path";
import type { Follow } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";
import { followRun } from "./run";

/**
 * Charges in flight (Burrow Rush, Landslide), so the contact (playImpact) can
 * stop the trail where the fighter actually stopped. Cosmetic bookkeeping only.
 */
export interface Charge {
  id: string;
  /** The way it goes, corner by corner: along a wall that bends it. */
  path: Pt[];
  /** Its straight stretches: one at least, though a wall lets it go nowhere. */
  legs: DashLeg[];
  /** How far along it goes: its range, less once it has hit. */
  stop: number;
  hit: boolean;
  /** Where whoever it hit stood. */
  met?: Pt;
  born: number;
}
/** By the scene they run in, and gone with it. */
const running = new WeakMap<Phaser.Scene, Charge[]>();
function chargesIn(scene: Phaser.Scene) {
  const charges = running.get(scene) ?? [];
  running.set(scene, charges);
  return charges;
}

export function startCharge(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
): Charge {
  const from = { x, y },
    path = dashPath(from, angle, a),
    legs = legsOf(path);
  const charge: Charge = {
    id: a.id,
    path,
    legs: legs.length ? legs : [{ from, angle, length: 0 }],
    stop: a.range || 300,
    hit: false,
    born: Date.now(),
  };
  const charges = chargesIn(scene);
  charges.push(charge);
  if (charges.length > 16) charges.shift();
  return charge;
}

/**
 * How far along `charge` its fighter is drawn, so its earth never runs ahead
 * of them nor stops short, and how long ago it came to its end (0 while it
 * runs). Called with each frame's time in seconds since the cast.
 */
export function chargeRun(charge: Charge, a: Ability, follow?: Follow) {
  const { legs } = charge,
    run = followRun(a, legs[0].from, legs[0].angle, follow);
  let head = 0;
  return (t: number) => {
    const { end, after } = run(t, charge.hit),
      { along } = nearestAlong(legs, end);
    head = Math.max(head, Math.min(charge.stop, along));
    return { head, after };
  };
}

/** Where a charge has got to by now, going at `speed`. */
const headOf = (c: Charge, speed: number) =>
  alongLegs(c.legs, Math.min(c.stop, ((Date.now() - c.born) / 1000) * speed)) ??
  c.legs[0].from;

/**
 * One hit at (x, y): stops the charge that got there, and says which way it
 * was going. Two may run at once: it is the one nearest the hit by now.
 */
export function stopCharge(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
): number | undefined {
  const now = Date.now(),
    charges = chargesIn(scene);
  for (let i = charges.length - 1; i >= 0; i--)
    if (now - charges[i].born > 4000) charges.splice(i, 1);
  let best: { charge: Charge; along: number; off: number } | undefined;
  for (const c of charges) {
    if (c.id !== a.id || c.hit) continue;
    const { along, off: across } = nearestAlong(c.legs, { x, y }),
      head = headOf(c, a.speed || 1000),
      off = Math.hypot(x - head.x, y - head.y);
    if (across >= 120 || along <= -40 || along >= (a.range || 0) + 80) continue;
    if (!best || off < best.off) best = { charge: c, along, off };
  }
  if (!best) return undefined;
  const { charge, along } = best;
  charge.hit = true;
  charge.met = { x, y };
  charge.stop = Math.max(0, Math.min(charge.stop, along - 34));
  return alongLegs(charge.legs, charge.stop)?.angle;
}
