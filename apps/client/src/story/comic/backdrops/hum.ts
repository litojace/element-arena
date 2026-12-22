/**
 * The Hum so far, first in every "Previously" (hum-so-far.ts): seven
 * Keepers' lights on one thread, the first `tuned` of them back in tune.
 * The last of those catches as you look, `CATCH` ms on.
 */
import { KEEPER_LIGHTS, lightBox, lightPicture } from "../scenery/hum-lights";
import type { Backdrop, ScenePiece } from "./backdrop";

/** When the newest light catches, and how long it takes. */
export const CATCH = { at: 1500, over: 900 };

function humWith(tuned: number): Backdrop {
  const lights = Array.from({ length: KEEPER_LIGHTS }, (_, i): ScenePiece[] => {
    const box = lightBox(i);
    const dull = { picture: lightPicture(i, false), box },
      lit = { picture: lightPicture(i, true), box };
    if (i >= tuned) return [dull];
    if (i < tuned - 1) return [lit];
    return [
      { ...dull, until: CATCH.at, over: CATCH.over },
      { ...lit, ...CATCH },
    ];
  });
  return {
    layers: { far: [{ picture: "hum-sky" }], mid: lights.flat() },
    ground: "none",
    light: "night",
  };
}

export const HUM_BACKDROPS = {
  "hum-1": humWith(1),
  "hum-2": humWith(2),
  "hum-3": humWith(3),
  "hum-4": humWith(4),
  "hum-5": humWith(5),
  "hum-6": humWith(6),
  "hum-7": humWith(7),
} satisfies Record<string, Backdrop>;
