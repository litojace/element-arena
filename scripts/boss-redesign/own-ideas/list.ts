// Every idea by its name: what paints it, its boss's floor spot at the origin.
import type { Ctx } from "../../../apps/client/src/boss-redesign/kit/brush";
import { paintBalloon } from "./lumiwick/balloon";
import { paintHairdo } from "./lumiwick/hairdo";
import { paintDisco } from "./prismell/disco";
import { paintPalace } from "./prismell/palace";
import { paintCrackle, paintFizz } from "./twins/battery";
import { paired } from "./twins/pair";
import { paintPlug, paintSocket } from "./twins/plug";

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
  "twins-a": { paint: paired(paintFizz, paintCrackle) },
  "twins-a-fizz": { paint: paintFizz },
  "twins-a-crackle": { paint: paintCrackle },
  "twins-b": { paint: paired(paintPlug, paintSocket) },
  "twins-b-fizz": { paint: paintPlug },
  "twins-b-crackle": { paint: paintSocket },
};
