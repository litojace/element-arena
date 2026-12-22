import type Phaser from "phaser";
import type { Ability } from "@arena/shared";

/**
 * Charges in flight (Burrow Rush, Landslide), so the contact (playImpact) can
 * stop the trail where the fighter actually stopped. Cosmetic bookkeeping only.
 */
export interface Charge {
  scene: Phaser.Scene;
  id: string;
  x: number;
  y: number;
  angle: number;
  /** How far along it goes: its range, less once it has hit. */
  stop: number;
  hit: boolean;
  born: number;
}
const charges: Charge[] = [];

export function startCharge(
  scene: Phaser.Scene,
  a: Ability,
  x: number,
  y: number,
  angle: number,
): Charge {
  const charge = {
    scene,
    id: a.id,
    x,
    y,
    angle,
    stop: a.range || 300,
    hit: false,
    born: Date.now(),
  };
  charges.push(charge);
  if (charges.length > 16) charges.shift();
  return charge;
}

/** Where a charge has got to by now, going at `speed`. */
const headOf = (c: Charge, speed: number) => {
  const d = Math.min(c.stop, ((Date.now() - c.born) / 1000) * speed);
  return { x: c.x + Math.cos(c.angle) * d, y: c.y + Math.sin(c.angle) * d };
};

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
  const now = Date.now();
  for (let i = charges.length - 1; i >= 0; i--)
    if (now - charges[i].born > 4000) charges.splice(i, 1);
  let best: { charge: Charge; along: number; off: number } | undefined;
  for (const c of charges) {
    if (c.scene !== scene || c.id !== a.id || c.hit) continue;
    const dx = x - c.x,
      dy = y - c.y,
      along = dx * Math.cos(c.angle) + dy * Math.sin(c.angle),
      across = Math.abs(-dx * Math.sin(c.angle) + dy * Math.cos(c.angle)),
      head = headOf(c, a.speed || 1000),
      off = Math.hypot(x - head.x, y - head.y);
    if (across >= 120 || along <= -40 || along >= (a.range || 0) + 80) continue;
    if (!best || off < best.off) best = { charge: c, along, off };
  }
  if (!best) return undefined;
  const { charge, along } = best;
  charge.hit = true;
  charge.stop = Math.max(0, Math.min(charge.stop, along - 34));
  return charge.angle;
}
