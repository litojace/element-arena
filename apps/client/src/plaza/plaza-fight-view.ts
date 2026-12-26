/**
 * The close-up while a hooked fish fights (plaza-fishing.ts, phase "fight"):
 * the Plaza's pond, seen from the end of its jetty.
 *
 * The far bank, the water that mirrors it and the near things are painted
 * once by a script and shipped as pictures (docs/fishing-scene.md); what
 * moves is drawn over them. Each part is a module in ./fight: the painted
 * scene (backdrop.ts), what lives on the pond (life.ts), the fish (fish.ts)
 * and the water it stirs (splash.ts), the rod and line (rod.ts), the gauge
 * (gauge.ts). This one says in what order, and keeps the time.
 *
 * It stands in for the Plaza's drawing while it is up (one scene to paint,
 * not two). Low graphics keeps the painted scene, the fish, the line, the
 * rod and the gauge, and drops the shimmer, glints, creatures and spray.
 */
import { PLAZA_FISH_RARITY } from "../../../../packages/shared/src/plaza";
import { smoothstep } from "../animation/fade-curves";
import { createBackdrop } from "./fight/backdrop";
import { drawOut, drawUnder, fishAt } from "./fight/fish";
import { drawGauge, type FightRoom } from "./fight/gauge";
import { drawLife } from "./fight/life";
import { drawLine, drawRod } from "./fight/rod";
import type { Scene } from "./fight/scene";
import { createSplash } from "./fight/splash";
import { FISH_TIER_COLOR } from "./fish-tier-color";
import type { FightView } from "./plaza-fishing";

/** A frame's scene, before how far in it has come. */
export interface FightFrame extends Scene {
  /** The gauge's place, over Leave. */
  room: FightRoom;
  /** 0..1: how far in it has come (it zooms and fades in over the world). */
  k: number;
}

export function createFightView() {
  const backdrop = createBackdrop(),
    splash = createSplash();
  let last = 0;
  return {
    /** Put the scene together ahead of a fight (as fishing starts). */
    prepare: backdrop.prepare,
    draw(g: CanvasRenderingContext2D, v: FightView, frame: FightFrame) {
      const { w, h, time, low, calm, k, room } = frame,
        dt = Math.min(0.05, Math.max(0, time - last)),
        // The body's colour is the table's (art); the signals beside it
        // take the tier's, as in the Shop.
        body = PLAZA_FISH_RARITY[v.rarity].color,
        tier = FISH_TIER_COLOR[v.rarity];
      last = time;
      g.save();
      if (k < 1) {
        g.globalAlpha = k;
        const z = 1.15 - 0.15 * k;
        g.translate(w / 2, h / 2);
        g.scale(z, z);
        g.translate(-w / 2, -h / 2);
      }
      if (!calm) {
        // A slow sway (you stand on a jetty), a jolt while it thrashes.
        g.translate(Math.sin(time * 0.7) * 1.5, Math.sin(time * 0.53) * 1.2);
        if (v.thrash && !low)
          g.translate(Math.sin(time * 61) * 2, Math.cos(time * 47) * 1.6);
      }
      backdrop.draw(g, frame);
      drawLife(g, frame);
      backdrop.reeds(g, frame);
      vignette(g, w, h);
      const f = fishAt(v, frame, time);
      splash.behind(g, v, f, frame, time, dt);
      if (v.thrash) drawOut(g, f, body, time, calm);
      else drawUnder(g, f, body, time, frame.night);
      splash.before(g, v, f, frame, time, dt);
      drawLine(g, v, f, frame, time);
      drawRod(g, v, frame, time, tier);
      g.restore();
      // The gauge fades in as the fight opens, never pops.
      if (k < 0.6) return;
      g.save();
      g.globalAlpha = smoothstep(0.6, 0.85, k);
      drawGauge(g, v, room, time, tier);
      g.restore();
    },
    /** Spray, rings and bubbles start fresh with the next fight. */
    reset: splash.reset,
    /** Fishing is over: let the scene's canvas go. */
    release: backdrop.release,
  };
}

/** A soft darkening toward the corners, under everything the game shows. */
function vignette(g: CanvasRenderingContext2D, w: number, h: number) {
  const r = Math.hypot(w, h) / 2,
    vg = g.createRadialGradient(
      w / 2,
      h * 0.5,
      r * 0.62,
      w / 2,
      h * 0.5,
      r * 1.02,
    );
  vg.addColorStop(0, "rgba(6,16,34,0)");
  vg.addColorStop(1, "rgba(6,16,34,.3)");
  g.fillStyle = vg;
  g.fillRect(-4, -4, w + 8, h + 8);
}
