import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import { proportion } from "../art/creature-scale";
import { takeHeld } from "../art/held-piece";
import { mirrored } from "./kit";
import { onPalm } from "./plush/raised-arm";
import { redesignOf, type ArmPose, type Layers } from "./registry";

/**
 * What a champion hugs before its body (Redesign.hugsHeld) belongs to one of
 * its paws, whatever that paw does: on the body's layer it stayed on the belly
 * as both arms went out (the owner, 31 Dec 2026). From the front that is the
 * paw that strikes less, whose layer is the lower one, so the other still
 * closes over it at rest; in profile the near one. On a raised arm it lies on
 * the open palm.
 *
 * Done last, over whatever is worn: a costume's sleeve would cut it off.
 */
export function giveToPaw(
  layers: Layers,
  id: CharacterId,
  dir: Facing,
  arms: ArmPose,
) {
  if (!redesignOf(id)?.hugsHeld || dir === "up") return;
  const profile = dir !== "down",
    raised = arms === "raised";
  // Side on, the resting arm's drawing has it already.
  if (profile && !raised) return;
  const held = takeHeld(layers, profile ? "armR" : "body");
  if (!held) return;
  const placed = raised ? onPalm(profile ? "left" : "down", held) : held,
    piece = `<g transform="${proportion("armL")}">${placed}</g>`;
  if (profile)
    layers.armR = (dir === "right" ? mirrored(piece) : piece) + layers.armR;
  else layers.armL = raised ? layers.armL + piece : piece + layers.armL;
}
