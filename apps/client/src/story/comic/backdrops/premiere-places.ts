/**
 * Two places the premiere looks in on (story/premiere/film.ts): the sea off
 * Pearlwater and Hearthhollow's soup kitchen, each nearer than its own
 * chapter shows it.
 */
import { FRAME, HORIZON } from "../scenery/vale-frame";
import type { Backdrop, SceneBox, ScenePiece } from "./backdrop";

/** A whole frame's picture `scale` times its size, its eye line kept on the
 *  panel's, moved `x` of the frame's units. */
const nearer = (x: number, scale: number): SceneBox => {
  const eye = HORIZON * FRAME.h;
  return { x, y: eye * (1 - scale), w: FRAME.w * scale, h: FRAME.h * scale };
};
const SEA = nearer(600, 1.25),
  KITCHEN = nearer(-64, 1.35);
const inBox = (picture: ScenePiece["picture"], box: SceneBox) => ({
  picture,
  box,
});

export const PREMIERE_PLACES_BACKDROPS = {
  "premiere-sea": {
    layers: {
      far: [inBox("shallows-far", SEA)],
      mid: [inBox("shallows-dock-end", SEA)],
    },
    ground: "painted",
  },
  "premiere-kitchen": {
    layers: { mid: [inBox("hearthhollow-kitchen", KITCHEN)] },
    ground: "painted",
  },
} satisfies Record<string, Backdrop>;
