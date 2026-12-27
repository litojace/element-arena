/**
 * The basket by the West Arch where everyone left their sunglasses once the
 * Glare was gone: the stall's own (sunglasses.ts), on the paving just inside.
 */
import type { Ctx } from "../../../../comic/scenery/paint/brush";
import { PROM } from "../../../../comic/scenery/paint/promenade-palette";
import {
  basket,
  basketShade,
} from "../../../../comic/scenery/paint/sunglasses";
import { drawComic } from "../comic-prop";
import { hazeAt } from "../trail-camera";
import type { Setting } from "./boulevard";

/** Its place from the gate's middle, and how wide it stands there. */
const PLACE = { x: 22, y: 6, w: 46 } as const;
/** How wide it is on its own sheet. */
const OWN = 240;

/** Where it stands (its foot's middle) and how wide; none without a gate. */
export function basketSpot({ placements }: Pick<Setting, "placements">) {
  const gate = placements.find((p) => p.kind === "westGate");
  return gate && { x: gate.x + PLACE.x, y: gate.y + PLACE.y, w: PLACE.w };
}

export function sunglassesBasket(c: Ctx, setting: Setting) {
  const spot = basketSpot(setting);
  if (!spot) return;
  const { x, y, w } = spot;
  drawComic(
    c,
    {
      box: { x: -OWN * 0.55, y: -OWN * 0.86, w: OWN * 1.1, h: OWN * 0.91 },
      paint: (own) => {
        basketShade(own, 0, 0, OWN);
        basket(own, 1, 0, 0, OWN);
      },
    },
    {
      x,
      y,
      k: 1,
      seed: 0,
      haze: hazeAt(y),
      flip: false,
    },
    w,
    PROM.glareHaze,
  );
}
