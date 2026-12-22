import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { mirrored } from "./kit";
import { redesignOf, type RedesignContext } from "./registry";

/** Every layer a design leaves out is empty, never the old drawing's. */
const EMPTY: Record<CreaturePart, string> = {
  tail: "",
  wings: "",
  backpiece: "",
  legL: "",
  legR: "",
  body: "",
  armL: "",
  armR: "",
  head: "",
  earFar: "",
  ears: "",
  eyes: "",
  scarf: "",
  flame: "",
  hat: "",
};

/** The registered design's layers for one view, or null for the game's own. */
export function redesignedLayers(
  id: CharacterId,
  dir: Facing,
  drawing: Omit<RedesignContext, "dir" | "leftNear">,
) {
  const design = redesignOf(id);
  if (!design) return null;
  const { layers, defs } = design.draw({
    ...drawing,
    // Its own ids: the game's drawing defines some of the same names.
    prefix: `${drawing.prefix}-new`,
    dir: dir === "right" ? "left" : dir,
    leftNear: dir !== "right",
  });
  const all = { ...EMPTY, ...layers };
  if (dir === "right")
    for (const part of Object.keys(all) as CreaturePart[])
      if (all[part]) all[part] = mirrored(all[part]);
  return { layers: all, defs };
}
