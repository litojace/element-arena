import type { Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { shotLayer } from "../../fx-bits/aimed";
import { inFrontOf } from "../../fx-bits/around";
import { fxFor } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { MIND } from "../../ultimate-fx/mind-maze";
import { drawnByImpact, type MoveFx } from "../move";
import { owlet } from "./owlet";

/**
 * Mind Dart: a thought of its own, a sleepy owlet that flaps its way over
 * with the dots of a thought bubble behind it. It nods off for good on
 * whoever it meets.
 */
/** How far its lid hangs as it leaves, and at the end of its way. */
const DROWSY = 0.16,
  NODDING = 0.42;
/** Its eye's radius for a shot of radius `r`, and how high it is carried. */
const eyeOf = (r: number) => (r - 1) * 0.86,
  LIFT = 6;

/** Dots of a thought bubble behind it, biggest first: [how far, how big]. */
const DOTS = [
  [2.5, 0.36],
  [3.4, 0.25],
  [4.1, 0.16],
] as const;

function dart(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    r = eyeOf(pr.ability.radius),
    a = Math.atan2(pr.vy, pr.vx),
    flown = Math.max(0, pr.ability.range - pr.remaining),
    time = fx.reduced ? 0 : now / 1000,
    beat = time * 24 + pr.id,
    // It leaves small, clear of her face.
    grown = 0.45 + 0.55 * smoothstep(0, 46, flown),
    y = pr.y - LIFT - (fx.reduced ? 0 : 1.6 * Math.sin(beat));
  fx.floorSolid
    .fillStyle(MIND.ink, 0.22)
    .fillEllipse(pr.x, pr.y + 20, r * 2.4, r * 0.7);
  const layer = shotLayer(fx, pr);
  for (const [far, big] of DOTS) {
    const shown = smoothstep(far * r, far * r + 14, flown);
    if (shown <= 0) continue;
    const at = {
      x: pr.x - Math.cos(a) * far * r,
      y:
        pr.y -
        Math.sin(a) * far * r +
        (fx.reduced ? 0 : 1.8 * Math.sin(time * 11 + pr.id - far)),
    };
    layer
      .fillStyle(MIND.ink, shown)
      .fillCircle(at.x, at.y, r * big + 1.4)
      .fillStyle(mixColour(pr.color, MIND.pale, 0.55), shown)
      .fillCircle(at.x, at.y, r * big);
  }
  owlet(
    layer,
    { x: pr.x, y },
    r * grown,
    {
      look: a,
      // The farther it goes, the heavier its lid.
      shut: DROWSY + (NODDING - DROWSY) * Math.min(1, flown / pr.ability.range),
      flat: 1,
      flap: fx.reduced ? 0.3 : Math.cos(beat),
    },
    pr.color,
    1,
  );
}

export const mindDart: MoveFx = {
  projectile: dart,
  // It falls asleep: the lid shuts, it drops to the floor and is gone. On
  // the floor, or it would hang in the air once its target is thrown back.
  impact: (scene, a, x, y, color, shot) => {
    const fx = fxFor(scene),
      r = eyeOf(a.radius);
    shot(300, (k) =>
      owlet(
        fx.stand(inFrontOf(y)),
        { x, y: y - LIFT + 14 * smoothstep(0, 0.45, k) },
        r,
        {
          look: Math.PI / 2,
          shut: Math.min(0.9, NODDING + 1.7 * k),
          flat: 1 - 0.4 * smoothstep(0.25, 1, k),
          flap: -0.9 * smoothstep(0, 0.3, k),
        },
        color,
        1 - smoothstep(0.55, 1, k),
      ),
    );
  },
  hit: drawnByImpact,
};
