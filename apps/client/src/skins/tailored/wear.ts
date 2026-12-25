import { proportionMatrix } from "../../art/creature-scale";
import type { Facing } from "../../animation/controller";
import { definitions, mirrored } from "../../champion-redesign/kit";
import type { ArmPose, RedesignView } from "../../champion-redesign/registry";
import type { CreaturePart } from "../../creature-design";
import type { Piece, TailoredCostume } from "./types";

interface Wearing {
  dir: Facing;
  arms: ArmPose;
  stage: number;
  small: boolean;
  /** The skin and its direction: what every id of the costume starts with. */
  outfit: string;
}
/** What a costume puts behind and over a part, in the body's own art units. */
interface Worn {
  under: string;
  over: string;
  keep?: string;
}
type WornLayers = [part: CreaturePart, worn: Worn][];
/** Right views are the left drawing mirrored. */
const drawnAs = (dir: Facing): RedesignView => (dir === "right" ? "left" : dir);

function drawWorn(
  costume: TailoredCostume,
  { dir, arms, stage, small, outfit }: Wearing,
): WornLayers {
  const view = drawnAs(dir);
  const dressed = costume.dress({ dir: view, arms, stage, small });
  return Object.entries(dressed).map(([part, { under, over, keep }]) => {
    const drawn = (piece: Piece | undefined, place: string) => {
      if (!piece) return "";
      const k = definitions(`${outfit}-${view}-${part}-${place}`),
        art = piece(k);
      return art && k.take() + art;
    };
    return [
      part as CreaturePart,
      { under: drawn(under, "u"), over: drawn(over, "o"), keep },
    ];
  });
}

/**
 * The last outfit drawn, view by view. A rig asks for a champion's layers once
 * for its parts and again for each expression's eyes and each raised arm
 * (animation/assets.ts); drawing the outfit anew each time took a third of a
 * rig's drawing.
 */
const last = { outfit: "", views: new Map<string, WornLayers>() };
function wornIn(costume: TailoredCostume, wearing: Wearing) {
  const { dir, arms, stage, small } = wearing;
  const outfit = `${wearing.outfit}/${stage}/${small}`,
    view = `${drawnAs(dir)}/${arms}`;
  if (outfit !== last.outfit) {
    last.outfit = outfit;
    last.views.clear();
  }
  const known = last.views.get(view);
  if (known) return known;
  const made = drawWorn(costume, wearing);
  last.views.set(view, made);
  return made;
}

/**
 * Puts a tailored costume on a champion's finished layers. Each part keeps its
 * own gradients beside its art, because the rig paints every part as a picture
 * of its own; and it takes the part's proportions, because a costume is drawn
 * in the body's art units.
 */
export function wearTailored(
  layers: Record<CreaturePart, string>,
  costume: TailoredCostume,
  wearing: Wearing,
) {
  const turned = wearing.dir === "right";
  for (const [part, { under, over, keep }] of wornIn(costume, wearing)) {
    const matrix = proportionMatrix(part);
    const placed = (art: string) =>
      art &&
      `<g class="skin-accessory skin-tailored"><g transform="${matrix}">${turned ? mirrored(art) : art}</g></g>`;
    const kept = () => {
      if (!keep) return layers[part];
      const id = `${wearing.outfit}-${wearing.dir}-${part}-keep`,
        turn = turned ? " translate(200 0) scale(-1 1)" : "";
      return `<clipPath id="${id}"><path d="${keep}" transform="${matrix}${turn}"/></clipPath><g clip-path="url(#${id})">${layers[part]}</g>`;
    };
    layers[part] = placed(under) + kept() + placed(over);
  }
}
