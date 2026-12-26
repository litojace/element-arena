/**
 * The paw that holds a caught fish: the one the rod is not in. It comes in
 * across the belly as the fish lands there; the body is drawn, then the fish
 * (`cradleOf`), then the paw again over its near edge (`drawClasp`).
 */
import type { CharacterId } from "@arena/shared";
import type { EmotePose } from "./plaza-emote-moves";
import type { FigureLook } from "./plaza-figure";
import { drawFingers, drawPawOver, pointOn, type Paw } from "./plaza-paw";
import { rodPawOf } from "./plaza-rod-hand";

/** How far its arm turns in across the belly (radians). */
const TURN = 0.15;
const TURNS: Partial<Record<CharacterId, number>> = {
  // A fin and a tentacle, held out at rest.
  glacelle: 1,
  shadopus: 0.35,
};
/** Round the fist, the whole arm or wing, not the other wing (art units):
 * all of it lies over the fish, so none of it ends in a cut. */
const REACH = 40;
/** The rod paw's mirror. */
function pawOf(id: CharacterId): Paw {
  const { part, fist } = rodPawOf(id);
  return {
    part: part === "armL" ? "armR" : part,
    fist: [200 - fist[0], fist[1]],
  };
}
/** Where the fish lies: the belly, toward the paw that holds it, below the
 * chin and clear of the rod's paw (art units). */
const BELLY: Paw = { part: "body", fist: [109, 146] };

/** Bring that paw in over the belly in `pose`: `held` 0 (as it was) to 1. */
export function holdCatch(id: CharacterId, pose: EmotePose, held: number) {
  // (Mystowl's wings are its arms and don't turn: one lies over the fish as
  // it is.)
  if (pawOf(id).part !== "armR") return;
  pose.armR += ((TURNS[id] ?? TURN) - pose.armR) * held;
}

/** The middle of a fish held by the body drawn as `look` (Plaza px). */
export const cradleOf = (look: FigureLook) => pointOn(look, BELLY);

/** The paw over the fish it holds. */
export function drawClasp(
  g: CanvasRenderingContext2D,
  id: CharacterId,
  look: FigureLook,
) {
  if (look.rig?.rig.view !== "down") return;
  const paw = pawOf(id),
    at = pointOn(look, paw);
  drawPawOver(g, look, paw.part, at, REACH);
  // Its fingers lie in over the fish, one above the other.
  if (rodPawOf(id).fingers)
    drawFingers(g, at, { x: 0, y: 1 }, { x: look.face > 0 ? 1 : -1, y: 0 });
}
