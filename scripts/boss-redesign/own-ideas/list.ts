// Every idea by its name: what paints it, its boss's floor spot at the origin.
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { paintBalloon } from "./lumiwick/balloon";
import { paintHairdo } from "./lumiwick/hairdo";
import { paintDisco } from "./prismell/disco";
import { paintPalace } from "./prismell/palace";

export interface OwnIdea {
  /** `floor`: with the shadow under it (the battle lays its own). */
  paint(ctx: Ctx, floor?: boolean): void;
  /** Its size in the large picture, of the battle's. */
  large?: number;
}
export const OWN_IDEAS: Record<string, OwnIdea> = {
  "prismell-a": { paint: paintPalace },
  "prismell-b": { paint: paintDisco },
  "lumiwick-a": { paint: paintHairdo },
  "lumiwick-b": { paint: paintBalloon, large: 0.95 },
};
