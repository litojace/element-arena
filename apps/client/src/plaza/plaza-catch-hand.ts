/**
 * The paw that holds a caught fish: the one the rod is not in. It comes in
 * across the belly as the fish lands there; the body is drawn, then the fish
 * (`cradleOf`), then the arm and its paw again over it (`drawClasp`).
 */
import type { CharacterId } from "@arena/shared";
import type { EmotePose } from "./plaza-emote-moves";
import type { FigureLook } from "./plaza-figure";
import {
  anglerOf,
  drawPawOver,
  fishPaw,
  onBody,
  pawAt,
  ROD_SIDE,
  type Point,
} from "./plaza-paw";
import type { PlazaRig } from "./plaza-rig";

/** Where the fish lies: the belly, toward the paw that holds it, below the
 *  chin and clear of the rod's paw (art units: out from the middle, and
 *  down). */
const BELLY = { out: 9, y: 146 };
/** Half the room a held fish takes (Plaza px). */
const FISH = { long: 19, half: 13 };
const UP: Point = { x: 0, y: -1 };

/** Bring that paw in over the belly in `pose`: `held` 0 (empty, as it was) to
 *  1; null without a fish. */
export function holdCatch(rig: PlazaRig, pose: EmotePose, held: number | null) {
  anglerOf(rig, pose).fish = held;
}
const pawOn = (look: FigureLook) => fishPaw({ oneWay: look.face !== ROD_SIDE });

/** The middle of a fish held by the body drawn as `look` (Plaza px). */
export const cradleOf = (look: FigureLook) =>
  onBody(look, {
    x: 100 + (pawOn(look) === "armR" ? BELLY.out : -BELLY.out),
    y: BELLY.y,
  });

/** The arm over the fish it holds, if it is `held` yet, and its paw closed. */
export function drawClasp(
  g: CanvasRenderingContext2D,
  id: CharacterId,
  look: FigureLook,
  held: boolean,
) {
  const arm = pawOn(look);
  drawPawOver(
    g,
    look,
    arm,
    pawAt(id, look, arm),
    held
      ? {
          ...cradleOf(look),
          along: { x: 1, y: 0 },
          back: FISH.long,
          out: FISH.long,
          half: FISH.half,
        }
      : null,
    UP,
  );
}
