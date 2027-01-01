/**
 * The close-up while a hooked fish fights (plaza-fishing.ts, phase "fight"):
 * the Plaza's pond, seen from the end of its jetty.
 *
 * The far bank, the water that mirrors it and the near things are modeled
 * in Blender by a script and shipped as pictures (docs/fishing-scene.md); what
 * moves is drawn over them. Each part is a module in ./fight: the painted
 * scene (backdrop.ts), what lives on the pond (life.ts), the fish (fish.ts)
 * and the water it stirs (splash.ts), the rod and line (rod.ts), the gauge
 * (gauge.ts). This one says in what order, and keeps the time.
 *
 * It stands in for the Plaza's drawing while it is up (one scene to paint,
 * not two). Low graphics keeps the painted scene, the fish, the line, the
 * rod and the gauge, and drops the shimmer, creatures and spray.
 */
import { PLAZA_FISH_RARITY } from "../../../../packages/shared/src/plaza";
import { smoothstep } from "../animation/fade-curves";
import { createBackdrop } from "./fight/backdrop";
import { createFightWater } from "./fight/fight-water";
import { drawOut, drawSunk, drawUnder } from "./fight/fish";
import { drawGauge, type FightRoom } from "./fight/gauge";
import { drawLife } from "./fight/life";
import { drawLine, drawLineEnd, lineBehind, drawRod } from "./fight/rod";
import type { Scene } from "./fight/scene";
import { createFishPose } from "./fight/fish-pose";
import { clipAtWater, createSplash } from "./fight/splash";
import { FISH_TIER_COLOR } from "./fish-tier-color";
import type { FightView } from "./plaza-fishing";

/** How long the close-up takes to clear once the fight is over (seconds). */
const FIGHT_OUT_SECONDS = 0.22;

/** A frame's scene, before how far in it has come. */
export interface FightFrame extends Scene {
  /** The gauge's place, over Leave. */
  room: FightRoom;
  /** 0..1: how far in it has come (it zooms and fades in over the world). */
  k: number;
}

export function createFightView() {
  const backdrop = createBackdrop(),
    splash = createSplash(),
    water = createFightWater(backdrop),
    pose = createFishPose();
  let last = 0,
    /** The fight as last drawn, for the way out. */
    shown: FightView | null = null,
    shownAt = 0;

  function draw(g: CanvasRenderingContext2D, v: FightView, frame: FightFrame) {
    const { w, h, ratio, time, low, calm, k, room } = frame,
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
      // By whole pixels, so the painted scene is copied, not resampled.
      const jolt = v.thrash && !low ? 1 : 0,
        snap = (d: number) => Math.round(d * ratio) / ratio;
      g.translate(
        snap(Math.sin(time * 0.7) * 1.5 + Math.sin(time * 61) * 2 * jolt),
        snap(Math.sin(time * 0.53) * 1.2 + Math.cos(time * 47) * 1.6 * jolt),
      );
    }
    backdrop.draw(g, frame);
    drawLife(g, frame, water);
    backdrop.reeds(g, frame);
    const f = pose.step(v, frame, time, dt),
      behind = f.out > 0 && lineBehind(v, f, frame);
    // What is under the water lies under all the foam.
    splash.wake(g, f, frame, time, dt);
    drawUnder(g, f, body, time, frame.night);
    splash.behind(g, v, f, frame, time, dt);
    if (behind) drawLine(g, v, f, frame, time, true);
    if (f.out > 0) {
      // Under the surface its shape shows dim through the water.
      g.save();
      clipAtWater(g, f, frame, false);
      drawSunk(g, f, body, time, calm, frame.night);
      g.restore();
      g.save();
      clipAtWater(g, f, frame, true);
      drawOut(g, f, body, time, calm);
      g.restore();
    }
    splash.before(g, f, frame, time);
    if (behind) drawLineEnd(g, v, f, frame);
    else drawLine(g, v, f, frame, time);
    drawRod(g, v, frame, time, tier);
    g.restore();
    // The gauge fades in as the fight opens, never pops.
    if (k < 0.6) return;
    g.save();
    g.globalAlpha = smoothstep(0.6, 0.85, k);
    drawGauge(g, v, room, time, tier);
    g.restore();
  }

  return {
    /** Put the scene together ahead of a fight (as fishing starts). */
    prepare(frame: Scene) {
      backdrop.prepare(frame);
      water.prepare(frame);
    },
    draw(g: CanvasRenderingContext2D, v: FightView, frame: FightFrame) {
      shown = { ...v };
      shownAt = frame.time;
      draw(g, v, frame);
    },
    /** The fight is over: its last moment, clearing off the Plaza. */
    fadeOut(g: CanvasRenderingContext2D, frame: Omit<FightFrame, "k">) {
      if (!shown) return;
      const k = 1 - (frame.time - shownAt) / FIGHT_OUT_SECONDS;
      if (k > 0) draw(g, shown, { ...frame, k });
      else shown = null;
    },
    /** Spray, rings and bubbles start fresh with the next fight. */
    reset() {
      splash.reset();
      pose.reset();
    },
    /** Fishing is over: let the scene's canvas go. */
    release() {
      shown = null;
      backdrop.release();
      water.release();
    },
  };
}
