/** The airship's floor: level planks along its length (heights-view.ts). */
import { ink, trace, type Ctx } from "./brush";
import { form, type Box } from "./heights-form";
import { HEIGHTS, type HeightsLight } from "./heights-light";
import { seen, type View } from "./heights-view";

export interface Planks {
  view: View;
  /** The floor's outline in the picture, and the part of it in frame. */
  floor: readonly (readonly [number, number])[];
  box: Box;
  /** Metres away of the farthest plank's far side, a plank's width, how many. */
  far: number;
  wide: number;
  rows: number;
  /** Metres across the seams reach, and where the first butt joint falls. */
  from: number;
  to: number;
  joints: number;
}

export function planks(c: Ctx, k: Planks, light: HeightsLight) {
  form(c, (p) => trace(p, k.floor), k.box, HEIGHTS.wood, light, {
    seed: 8,
    line: 2,
    round: 0.35,
    grain: 0.8,
    wood: 0,
    pattern: (p) => {
      for (let row = 1; row < k.rows; row++) {
        const away = k.far - row * k.wide;
        p.beginPath();
        p.moveTo(...seen(k.view, [k.from, 0, away]));
        p.lineTo(...seen(k.view, [k.to, 0, away]));
        ink(p, 2, 0.5);
        // Where one plank ends and the next begins.
        for (let x = k.joints + ((row * 1.7) % 2.3); x < k.to; x += 2.3) {
          p.beginPath();
          p.moveTo(...seen(k.view, [x, 0, away]));
          p.lineTo(...seen(k.view, [x, 0, away + k.wide]));
          ink(p, 1.8, 0.45);
        }
      }
    },
  });
}
