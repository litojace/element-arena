import type { Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { PLUME, flutter, plume } from "../../fx-bits/feather";
import { shotLayer } from "../../fx-bits/aimed";
import { fxFor } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { leaf } from "../../ultimate-fx/solids";
import { drawnByImpact, type MoveFx } from "../move";
import { loose } from "./nib";

/**
 * Aura Quill: one of her own flight feathers, thrown quill first and rolling.
 * "Up to 50% more damage the farther it flies": it pales, and the threads of
 * air it draws grow longer as it goes.
 */
const LONG = 68;

function quill(g: G, pr: Projectile, now: number) {
  const fx = fxFor(g.scene),
    { radius, range } = pr.ability,
    a = Math.atan2(pr.vy, pr.vx),
    [dx, dy] = [Math.cos(a), Math.sin(a)],
    flown = Math.max(0, range - pr.remaining),
    far = Math.min(1, flown / range),
    // Out of the beak: never longer than it has come.
    long = Math.min(LONG, 20 + flown),
    roll = fx.reduced ? 1 : 0.72 + 0.28 * Math.cos(now / 38 + pr.id),
    nib = { x: pr.x + dx * (radius + 3), y: pr.y + dy * (radius + 3) },
    back = (d: number, side = 0) => ({
      x: nib.x - dx * d - dy * side,
      y: nib.y - dy * d + dx * side,
    });
  fx.floorSolid
    .fillStyle(PLUME.ink, 0.2)
    .fillEllipse(pr.x - dx * 8, pr.y + 20, 30, 7);
  const layer = shotLayer(fx, pr);
  // The air it draws, longer the farther it has come.
  const drawn = smoothstep(0, 0.8, far),
    shown = smoothstep(LONG * 0.4, LONG * 1.3, flown);
  if (shown > 0)
    for (const side of [-1, 0, 1]) {
      const d = long * (side ? 0.86 : 1.06),
        run = (side ? 26 : 16) + 44 * drawn;
      for (const [half, tone, strength] of [
        [2.2, PLUME.ink, 0.5],
        [1.1, PLUME.pale, 1],
      ])
        leaf(
          layer,
          back(d, side * 9),
          back(d + run, side * 8),
          half,
          tone,
          strength * shown,
          0,
        );
    }
  plume(
    layer,
    nib,
    back(long),
    radius * 1.4 * roll,
    mixColour(pr.color, PLUME.pale, 0.55 * far),
  );
}

export const auraQuill: MoveFx = {
  projectile: quill,
  impact: (scene, _a, x, y, color, shot) => {
    const fx = fxFor(scene),
      seed = x + y,
      lasts = 0.5;
    shot(lasts * 1000, (k) =>
      flutter(
        fx,
        { x, y: y + 11 },
        17,
        fx.lavish ? 3 : 2,
        fx.reduced ? 12 : 24,
        k * lasts,
        lasts,
        loose(color),
        seed,
      ),
    );
  },
  hit: drawnByImpact,
};
