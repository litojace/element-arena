/**
 * The Terrace's great fires, burning once Lumiwick is won: the comic's own
 * (story/comic/scenery/paint/sky-terrace-fire.ts) in the braziers of the
 * trail's last two scenes, and the light they throw on the stone.
 */
import { bloom, type Ctx } from "../../../../comic/scenery/paint/brush";
import { PEAKS } from "../../../../comic/scenery/paint/peaks-light";
import {
  FIRE_SHAPES,
  fireColumn,
  fireGlow,
} from "../../../../comic/scenery/paint/sky-terrace-fire";
import type { Placement } from "../trail-placement";
import { ART_BOXES, BRAZIER, PEAKS_SHAPES, type PeaksKind } from "./shapes";

/** Where a fire burns: its bowl, the foot under it, its size. */
export interface Fire {
  x: number;
  bowl: number;
  foot: number;
  w: number;
  h: number;
}

/** The fire in shares of its brazier's height: its foot on the coals, inside
 *  the bowl's rim, and lower than the comic's columns (sky-terrace.ts), clear
 *  of the chests' numbers on a small phone. */
const BOWL = 0.93,
  WIDE = 0.44,
  FLAME = 1;

const BRAZIERS: readonly PeaksKind[] = ["brazier", "terraceBrazier"];

/** The fire of every brazier placed on the trail, west to east. */
export function firesOf(
  placements: readonly Pick<Placement, "kind" | "x" | "y" | "k">[],
): Fire[] {
  return placements
    .filter(({ kind }) => (BRAZIERS as readonly string[]).includes(kind))
    .map(({ kind, x, y, k }) => {
      const scale =
        (PEAKS_SHAPES[kind as PeaksKind].w * k) / ART_BOXES.brazier.w;
      const tall = BRAZIER.h * scale;
      return {
        x,
        bowl: y - tall * BOWL,
        foot: y,
        w: tall * WIDE,
        h: tall * FLAME,
      };
    })
    .sort((a, b) => a.x - b.x);
}

/** Light them, over everything already painted. */
export function lightFires(c: Ctx, fires: readonly Fire[]) {
  c.save();
  c.globalCompositeOperation = "screen";
  for (const { x, bowl, foot, w, h } of fires) {
    fireGlow(c, x, bowl, w * 1.3, h * 1.4);
    // On the stone round its foot, wide and low.
    bloom(c, x, foot + 6, w * 3.6, w * 0.7, PEAKS.lava, 0.5);
  }
  c.restore();
  fires.forEach(({ x, bowl, w, h }, i) => {
    c.save();
    // Down to its bed of coals: a leaning tongue's foot hung over the rim.
    c.beginPath();
    c.rect(x - w * 2, bowl - h * 2, w * 4, h * 2);
    c.ellipse(x, bowl, w * 0.54, w * 0.17, 0, 0, Math.PI * 2);
    c.clip();
    fireColumn(c, x, bowl, w, h, FIRE_SHAPES[i % FIRE_SHAPES.length], 751 + i);
    c.restore();
  });
}
