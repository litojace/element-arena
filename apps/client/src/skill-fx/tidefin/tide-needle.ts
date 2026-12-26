import type { Projectile } from "@arena/shared";
import { smoothstep } from "../../animation/fade-curves";
import { aimedLayer, shotLayer } from "../../fx-bits/aimed";
import { landmark } from "../../fx-bits/landmarks";
import { WATER, bead, waterRope } from "../../fx-bits/water";
import { fxFor } from "../../fx-engine";
import type { G } from "../../fx-kits";
import type { MoveFx } from "../move";
import { foamOn, splash } from "./splat";

/**
 * Tide Needle: a squirt of real water off the tip of the fin-blade. A heavy
 * round head pulls a neck out behind it, and the tail pinches off into beads
 * that drop. Fired four times a second, so it is one small body and two
 * beads, no light.
 */
const LONG = 50;
/** How much fatter than what it hits: it has to read on a phone. */
const FAT = 1.25;
/** How thick the squirt is at `t` (0 its tail, 1 its nose), of its fattest. */
const thick = (t: number) =>
  t < 0.78
    ? smoothstep(0.1, 0.78, t) +
      0.34 * Math.sin(Math.PI * t * 2.6) ** 2 * (1 - t)
    : Math.sqrt(Math.max(0, 1 - ((t - 0.78) / 0.22) ** 2));
const STEPS = 16;

function squirt(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    { radius, range } = pr.ability,
    a = Math.atan2(pr.vy, pr.vx),
    [dx, dy] = [Math.cos(a), Math.sin(a)],
    // It grows out of the blade, and is never longer than it has flown.
    flown = Math.max(0, range - pr.remaining),
    long = Math.min(LONG, 14 + flown),
    time = fx.reduced ? 0 : now / 1000,
    nose = radius * FAT,
    layer = shotLayer(fx, pr),
    line = Array.from({ length: STEPS + 1 }, (_, i) => {
      // Closer together at the round nose.
      const along = 1 - (1 - i / STEPS) ** 1.5,
        back = nose - (1 - along) * long,
        sway = 1.7 * (1 - along) * Math.sin(time * 34 + along * 7 + pr.id);
      return {
        x: pr.x + dx * back - dy * sway,
        y: pr.y + dy * back + dx * sway,
        w: radius * FAT * thick(along),
      };
    });
  fx.floorSolid
    .fillStyle(WATER.ink, 0.2)
    .fillEllipse(pr.x - dx * 6, pr.y + 20, 20, 7);
  waterRope(layer, line, pr.color);
  // Its round head is full of light.
  const [hx, hy] = [pr.x + dx * (nose - radius), pr.y + dy * (nose - radius)];
  layer
    .fillStyle(WATER.foam, 1)
    .fillCircle(hx - 0.8, hy - 1, radius * 0.72)
    .fillStyle(WATER.white, 1)
    .fillCircle(hx - 1.6, hy - 2, radius * 0.4);
  if (fx.reduced || flown < LONG) return;
  for (let i = 0; i < 2; i++) {
    const k = (time * 4.4 + i / 2 + pr.id * 0.37) % 1,
      back = nose - long - 34 * k;
    bead(
      layer,
      pr.x + dx * back,
      pr.y + dy * back + 15 * k * k,
      3.1 * smoothstep(0, 0.2, k) * (1 - 0.35 * k),
      pr.color,
      1 - smoothstep(0.65, 1, k),
    );
  }
}

/** Drops shaken off the blade as it squirts: [turn from the aim, how far]. */
const SHAKEN = [
  [-0.9, 13],
  [0.75, 15],
] as const;
const cast: MoveFx["cast"] = (scene, _a, x, y, angle, color, shot, at) => {
  const fx = fxFor(scene);
  shot(170, (k) => {
    const blade = landmark(at, "tidefin", "blade"),
      me = at?.() ?? { x, y },
      ahead =
        blade &&
        (blade.x - me.x) * Math.cos(angle) + (blade.y - me.y) * Math.sin(angle),
      // Turned away, the blade is behind him: the squirt still leaves in front.
      from =
        blade && ahead! > 0
          ? blade
          : { x: me.x + Math.cos(angle) * 24, y: me.y + Math.sin(angle) * 24 };
    for (const [turn, far] of SHAKEN)
      bead(
        aimedLayer(fx, me, angle),
        from.x + Math.cos(angle + turn) * far * k,
        from.y + Math.sin(angle + turn) * far * k + 14 * k * k,
        2.5 * smoothstep(-0.2, 0.15, k),
        color,
        1 - smoothstep(0.6, 1, k),
      );
  });
};

export const tideNeedle: MoveFx = {
  projectile: squirt,
  cast,
  impact: (scene, _a, x, y, color, shot) =>
    splash(scene, x, y, 14, color, shot),
  // The drops are the impact's; the foam goes with whoever it hit.
  hit: foamOn(14),
};
