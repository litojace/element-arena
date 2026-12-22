/**
 * What shines on the Promenade: its lamps, the windows with someone home,
 * and the Glare out of the Keeper's doors.
 */
import {
  blob,
  css,
  trace,
  type Ctx,
} from "../../../../comic/scenery/paint/brush";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import type { Placement } from "../trail-placement";
import { HALL_BOX } from "./hall";
import type { Lit } from "./hour";
import { ART_BOXES, PROMENADE_SHAPES } from "./shapes";

export const lampsOf = (placements: readonly Placement[]): Lit[] =>
  placements
    .filter((p) => p.kind === "giltLamp")
    .map((p) => ({
      x: p.x,
      y: p.y - (506 / ART_BOXES.giltLamp.h) * PROMENADE_SHAPES.giltLamp.h * p.k,
      reach: 400,
      power: 0.76,
    }));

/** Somebody is home behind every shut curtain. */
export const windowsOf = (placements: readonly Placement[]): Lit[] =>
  placements
    .filter((p) => p.kind.endsWith("Glasshouse"))
    .map((p) => ({ x: p.x + 16, y: p.y - 34 * p.k, reach: 118, power: 0.8 }));

/** Each lamp's glow in the air round its globe. */
export function lampGlows(c: Ctx, lamps: readonly Lit[]) {
  c.save();
  c.globalCompositeOperation = "lighter";
  for (const { x, y } of lamps) {
    blob(c, x, y, 58, 58, PROM.duskSun, 0.3);
    blob(c, x, y, 20, 20, PROM.goldLit, 0.55);
  }
  c.restore();
}

/**
 * The Glare between the doors: a wide fan down the steps and over the
 * paving, well past both sides of the stop and token that stand in it.
 */
export function doorLight(
  c: Ctx,
  hall: Placement,
  [x, y]: readonly [number, number],
) {
  const k = (PROMENADE_SHAPES.sunAtrium.w * hall.k) / HALL_BOX.w;
  const sill = hall.y - 66 * k,
    foot = y + 104;
  const fan = (near: number, far: number, alpha: number, layers: number) => {
    for (let i = 1; i <= layers; i++) {
      // Nearly as bright at its sides as down its middle, then gone.
      const wide = 0.68 + (0.32 * i) / layers;
      const g = c.createLinearGradient(0, sill, 0, foot);
      g.addColorStop(0, css(PROM.goldLit, alpha));
      g.addColorStop(0.62, css(PROM.goldLit, alpha * 0.72));
      g.addColorStop(1, css(PROM.goldLit, 0));
      trace(c, [
        [hall.x - near * wide, sill],
        [hall.x + near * wide, sill],
        [x + far * wide, foot],
        [x - far * wide, foot],
      ]);
      c.fillStyle = g;
      c.fill();
    }
  };
  // Beside so much light everything else looks dimmer.
  c.save();
  c.globalCompositeOperation = "multiply";
  blob(c, x, (sill + foot) / 2 + 6, 470, 118, [188, 150, 122], 0.72);
  c.restore();
  c.save();
  c.globalCompositeOperation = "lighter";
  fan(64 * k, 285, 0.085, 6);
  fan(26 * k, 120, 0.05, 6);
  const door = sill - 100 * k;
  blob(c, hall.x, door, 190 * k, 190 * k, PROM.goldLit, 0.5);
  blob(c, hall.x, door + 8 * k, 40 * k, 150 * k, PROM.white, 0.9);
  c.restore();
}
