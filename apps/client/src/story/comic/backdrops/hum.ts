/**
 * The seven Keepers' lights: as the premiere shows them (story/premiere/),
 * and the Hum so far, first in every "Previously" (hum-so-far.ts): seven
 * Keepers' lights on one thread, the first `tuned` of them back in tune.
 * The last of those catches as you look, `CATCH` ms on.
 */
import {
  KEEPER_LIGHTS,
  lightAt,
  lightBox,
  lightPicture,
} from "../scenery/hum-lights";
import { CARDS_BOX } from "../scenery/seven-cards";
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
    darkSky: true,
  };
}

/** The premiere's lights: each catches with its note, `every` ms apart, and
 *  all dull again at the wrong one, a moment after each other. */
export const LIGHTS_FALTER = {
  first: 250,
  every: 210,
  over: 260,
  at: 2350,
  apart: 40,
};
/** They hang closer than in "Previously", so all seven are in the picture on
 *  every phone: one shrink of the whole string about its middle light, so
 *  the thread still meets from light to light. */
const CLOSE = 0.6;
function closeBox(i: number) {
  const { x, y, w, h } = lightBox(i);
  const middle = lightAt((KEEPER_LIGHTS - 1) / 2);
  return {
    x: middle.x + (x - middle.x) * CLOSE,
    y: middle.y + (y - middle.y) * CLOSE,
    w: w * CLOSE,
    h: h * CLOSE,
  };
}
const FALTERING: Backdrop = {
  layers: {
    far: [{ picture: "hum-sky" }],
    mid: Array.from({ length: KEEPER_LIGHTS }, (_, i): ScenePiece[] => {
      const { first, every, over, at, apart } = LIGHTS_FALTER;
      return [
        { picture: lightPicture(i, false), box: closeBox(i) },
        {
          picture: lightPicture(i, true),
          box: closeBox(i),
          at: first + i * every,
          until: at + i * apart,
          over,
          always: true,
        },
      ];
    }).flat(),
  },
  ground: "none",
  darkSky: true,
};

export const HUM_BACKDROPS = {
  "hum-falters": FALTERING,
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
    darkSky: true,
  },
} satisfies Record<string, Backdrop>;
