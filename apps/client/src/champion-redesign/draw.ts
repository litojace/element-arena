import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { tailoredFor } from "../skins/tailored/preview";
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
  shoulder: "",
  head: "",
  earFar: "",
  ears: "",
  eyes: "",
  scarf: "",
  flame: "",
  hat: "",
};

/**
 * Puts the registered design's drawing of one view in `layers`, in place of the
 * game's own, and answers what it defines. Without a design it changes nothing.
 */
export function layRedesign(
  layers: Record<CreaturePart, string>,
  id: CharacterId,
  dir: Facing,
  drawing: Omit<RedesignContext, "dir" | "leftNear">,
) {
  const design = redesignOf(id);
  if (!design) return "";
  const { layers: drawn, defs } = design.draw({
    ...drawing,
    // Its own ids: the game's drawing defines some of the same names.
    prefix: `${drawing.prefix}-new`,
    dir: dir === "right" ? "left" : dir,
    leftNear:
      dir !== "right" && !tailoredFor(drawing.skin ?? undefined)?.sidesAlike,
  });
  Object.assign(layers, EMPTY, drawn);
  if (dir === "right")
    for (const part of Object.keys(EMPTY) as CreaturePart[])
      if (layers[part]) layers[part] = mirrored(layers[part]);
  return defs;
}
