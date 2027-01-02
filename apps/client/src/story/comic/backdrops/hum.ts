/**
 * The seven Keepers' lights: as the premiere shows them (story/premiere/),
 * and the Hum so far, first in every "Previously" (hum-so-far.ts): seven
 * Keepers' lights on one thread, the first `tuned` of them back in tune.
 * The last of those catches as you look, `CATCH` ms on.
 */
import { TIMES } from "../../premiere/timing";
import {
  KEEPER_LIGHTS,
  lightAt,
  lightBox,
  lightPicture,
} from "../scenery/hum-lights";
import { CARDS_BOX } from "../scenery/seven-cards";
import { FRAME } from "../scenery/vale-frame";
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
  };
}

/** The premiere's lights: each catches with its note, `every` ms apart and
 *  unhurried, and they all burn on. */
export const LIGHTS_CATCH = { ...TIMES.seven.lights, over: 420 };
/** They hang closer than in "Previously", so all seven are in the picture on
 *  every phone and desktop: one shrink of the whole string about its middle light, so
 *  the thread still meets from light to light. */
const CLOSE = 0.66;
/** And higher up: under each there is room for its Keeper's shape. */
const RAISED = 110;
const closer = ({ x, y }: { x: number; y: number }) => {
  const middle = lightAt((KEEPER_LIGHTS - 1) / 2);
  return {
    x: middle.x + (x - middle.x) * CLOSE,
    y: middle.y + (y - middle.y) * CLOSE - RAISED,
  };
};
/** Where a Keeper stands under its light, in percent of the frame. */
export function underLight(i: number) {
  const { x, y } = closer(lightAt(i));
  return { x: (100 * x) / FRAME.w, bottom: 100 - (100 * (y + 210)) / FRAME.h };
}
function closeBox(i: number) {
  const { w, h } = lightBox(i);
  return {
    ...closer(lightBox(i)),
    w: w * CLOSE,
    h: h * CLOSE,
  };
}
const CATCHING: Backdrop = {
  layers: {
    far: [{ picture: "hum-sky" }],
    mid: Array.from({ length: KEEPER_LIGHTS }, (_, i): ScenePiece[] => {
      const { first, every, over } = LIGHTS_CATCH;
      return [
        { picture: lightPicture(i, false), box: closeBox(i) },
        {
          picture: lightPicture(i, true),
          box: closeBox(i),
          at: first + i * every,
          over,
          always: true,
        },
      ];
    }).flat(),
  },
  ground: "none",
};

export const HUM_BACKDROPS = {
  "hum-catches": CATCHING,
  "hum-1": humWith(1),
  "hum-2": humWith(2),
  "hum-3": humWith(3),
  "hum-4": humWith(4),
  "hum-5": humWith(5),
  "hum-6": humWith(6),
  "hum-7": humWith(7),
  // The seven Keepers' own pictures where their lights hang (the finale).
  "hum-cards": {
    layers: {
      mid: [{ picture: "hum-sky" }, { picture: "seven-cards", box: CARDS_BOX }],
    },
    ground: "none",
  },
} satisfies Record<string, Backdrop>;
