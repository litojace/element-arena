import type { Projectile } from "@arena/shared";
import type { Fx } from "../fx-engine";
import type { G } from "../fx-kits";
import type { Pt } from "../ultimate-fx/solids";
import { inBackOf } from "./around";

/**
 * Which layer a move goes on where it leaves its caster. Aimed away from the
 * camera, what they hold out or throw is on their far side: their head is
 * drawn over it, never the other way round.
 */
/** How far up the screen an aim points (its sine) before that is so. */
const AWAY = -0.1;
/** px flown after which a shot and its tail have left whoever threw it. */
const CLEARS = 110;

/** Whether what a caster holds out toward `way` is on their far side. */
export const aimedAway = (way: number) => Math.sin(way) < AWAY;

/** For what a fighter whose middle is at `caster` holds out toward `way`. */
export const aimedLayer = (fx: Fx, caster: Pt, way: number): G =>
  aimedAway(way) ? fx.stand(inBackOf(caster.y)) : fx.solid;

/** For a shot in flight: behind its caster until it is clear of them. */
export function shotLayer(fx: Fx, pr: Projectile): G {
  const flown = pr.ability.range - pr.remaining;
  if (flown > CLEARS) return fx.solid;
  const way = Math.atan2(pr.vy, pr.vx);
  return aimedLayer(
    fx,
    { x: pr.x - Math.cos(way) * flown, y: pr.y - Math.sin(way) * flown },
    way,
  );
}
