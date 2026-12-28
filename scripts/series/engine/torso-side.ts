/** The side of a torso from the front, in its place: where the game draws it,
 *  wherever the body leans and however it squashes just now. */
import type { CharacterId } from "@arena/shared";
import { sideOf } from "../props/torso-edge";
import { placeOf, type ArmPart, type Point } from "./arms";
import { onTorso } from "./on-torso";
import type { Armed } from "./resting";
import type { Placed } from "./stage";
import type { Studio } from "./studio";

/** From the flank up to where its line is gone, on that arm's side. */
export const torsoSide = (
  studio: Studio,
  p: Placed & { id: CharacterId },
  arm: ArmPart,
): Point[] =>
  sideOf(p.id as Armed).map(({ x, y }) =>
    placeOf(
      studio,
      p,
      onTorso(studio.figures, p.id, { x: arm === "armL" ? 200 - x : x, y }),
    ),
  );
