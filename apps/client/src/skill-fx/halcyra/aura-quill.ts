import type { Projectile } from "@arena/shared";
import { mixColour } from "../../animation/colour-cycle";
import { smoothstep } from "../../animation/fade-curves";
import { PLUME, flutter, plume } from "../../fx-bits/feather";
import { fxFor } from "../../fx-engine";
import type { G } from "../../fx-kits";
import { drawnByImpact, type MoveFx } from "../move";
import { loose } from "./nib";

/**
 * Aura Quill: one of her own flight feathers, thrown quill first and rolling.
 * "Up to 50% more damage the farther it flies": it pales and draws two
 * threads of air behind it as it goes.
 */
const LONG = 44;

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
    .fillEllipse(pr.x - dx * 8, pr.y + 20, 24, 6);
  // The air it draws, longer the farther it has come.
  const drawn = smoothstep(0.12, 0.8, far);
  if (drawn > 0)
    for (const side of [-1, 1]) {
      const from = back(long * 0.9, side * 4.5),
        mid = back(long + 14 + 20 * drawn, side * 5),
        to = back(long + 22 + 46 * drawn, side * 4);
      fx.solid
        .lineStyle(2, PLUME.pale, 0.75 * drawn)
        .lineBetween(from.x, from.y, mid.x, mid.y)
        .lineStyle(1.2, PLUME.pale, 0.4 * drawn)
        .lineBetween(mid.x, mid.y, to.x, to.y);
    }
  plume(
    fx.solid,
    nib,
    back(long),
    radius * 0.82 * roll,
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
        { x, y: y + 5 },
        14,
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
