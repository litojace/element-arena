import type { BodyPaint, BodyView } from "../pets/pet-bodies";
import { closedEyes } from "./lids";
import type { SkinLook } from "./looks/look";
import { withKept, type KeptLayer } from "./moves/kept";
import type { PetDesign } from "./registry";

/** A dressed pet's parts in a view with those it keeps for its moves (moves/kept.ts). */
export function keepForMoves<Name extends string>(
  design: PetDesign,
  look: SkinLook | undefined,
  p: BodyPaint,
  view: BodyView,
  layers: readonly [Name, string][],
): [Name | KeptLayer, string][] {
  const open = layers.find(([name]) => name === "eyes")?.[1];
  const asks = (seen: BodyView) => look?.draw(p, seen).body ?? {};
  return withKept(layers, [
    ...(open && view !== "back" && view !== "back3q"
      ? closedEyes(p, open, design.eyes[view])
      : []),
    ...(design.kept?.(p, view, asks(view), asks("back")) ?? []),
  ]);
}
