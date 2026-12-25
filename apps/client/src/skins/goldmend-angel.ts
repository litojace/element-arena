import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { conceptFor } from "./goldmend-concepts";
import { stageKit } from "./goldmend-kit";
import { ELEMENT_LIGHT, GOLDMEND_LOOK } from "./goldmend-look";
import { goldmendPieces } from "./goldmend-pieces";
import { RESTYLES, type RestyleKind } from "./goldmend-restyle";

/** Steps at the tail's tip: on the layer that draws the tail in this view. */
const ON_THE_TAIL: ReadonlySet<RestyleKind> = new Set(["tail-plume", "olives"]);

/**
 * A Goldmend's own angel on a drawing's layers, from Stage II
 * (goldmend-concepts.ts): its wing-limbs swapped for Goldmend pieces, its
 * own wings, shell or back restyled where they are drawn in this view.
 * `champion` is whose rig it is; `goldmend` whose skin (the same, for a
 * champion's own); `prefix` keeps the drawing's ids unique.
 */
export function wearGoldmendAngel(
  layers: Record<CreaturePart, string>,
  champion: CharacterId,
  goldmend: CharacterId,
  dir: Facing,
  head: { cx: number; top: number },
  stage: number,
  prefix: string,
) {
  if (stage < 2) return;
  const k = stageKit(champion, dir, head, []);
  const concept = conceptFor(goldmend, dir === "up");
  for (const [part, kinds] of Object.entries(concept.swap))
    if (kinds && layers[part as CreaturePart])
      layers[part as CreaturePart] = goldmendPieces(
        kinds,
        layers[part as CreaturePart],
        k,
        `${prefix}-gm-${part}`,
        stage,
      );
  const look = GOLDMEND_LOOK[goldmend];
  if (!look) return;
  const ctx = { k, stage, ...ELEMENT_LIGHT[look.element], id: `${prefix}-gr` };
  for (const [part, kinds] of Object.entries(concept.restyle))
    for (const kind of kinds ?? [])
      if (
        layers[part as CreaturePart] &&
        !(ON_THE_TAIL.has(kind) && part !== "tail" && layers.tail)
      )
        layers[part as CreaturePart] = RESTYLES[kind](
          layers[part as CreaturePart],
          ctx,
        );
}
