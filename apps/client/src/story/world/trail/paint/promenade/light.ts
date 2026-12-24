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
import { ATRIUM } from "../../../../comic/scenery/paint/promenade-ends";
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
 * The Glare in the opening itself, its foot at (x, sill): blazing between
 * the two leaves, up to the door's head and no higher, with a soft glow on
 * the leaves and the frame that hold it.
 */
function doorway(c: Ctx, x: number, sill: number, k: number) {
  const { w, h } = ATRIUM.door;
  const within = (half: number, tall: number, draw: () => void) => {
    c.save();
    c.beginPath();
    c.rect(x - half * k, sill - tall * k, half * 2 * k, tall * k);
    c.clip();
    draw();
    c.restore();
  };
  const middle = sill - h * 0.42 * k;
  within(w + 22, h + 24, () =>
    blob(c, x, middle, (w + 26) * k, h * 0.68 * k, PROM.goldLit, 0.42),
  );
  // Between the leaves' inner edges (promenade-ends.ts, bronzeDoors).
  within(21, h, () => {
    c.fillStyle = css(PROM.white, 0.9);
    c.fillRect(x - 21 * k, sill - h * k, 42 * k, h * k);
  });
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
  doorway(c, hall.x, sill, k);
  c.restore();
}
