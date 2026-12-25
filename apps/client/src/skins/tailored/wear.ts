import type { Facing } from "../../animation/controller";
import { definitions, mirrored } from "../../champion-redesign/kit";
import type { ArmPose } from "../../champion-redesign/registry";
import type { CreaturePart } from "../../creature-design";
import type { Piece, TailoredCostume } from "./types";

interface Wearing {
  dir: Facing;
  arms: ArmPose;
  stage: number;
  small: boolean;
  /** Prefix for every id the costume defines. */
  prefix: string;
  /** How each part is scaled into the finished picture (creature-design.ts). */
  proportions: Record<CreaturePart, { s: number; cx: number; cy: number }>;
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
  { dir, arms, stage, small, prefix, proportions }: Wearing,
) {
  const turned = dir === "right";
  const dressed = costume.dress({
    dir: turned ? "left" : dir,
    turned,
    arms,
    stage,
    small,
  });
  for (const [name, { under, over, keep }] of Object.entries(dressed)) {
    const part = name as CreaturePart,
      { s, cx, cy } = proportions[part];
    const matrix = `matrix(${s} 0 0 ${s} ${+(cx - s * cx).toFixed(3)} ${+(cy - s * cy).toFixed(3)})`;
    const worn = (piece: Piece | undefined, place: string) => {
      if (!piece) return "";
      const k = definitions(`${prefix}-${part}-${place}`),
        art = piece(k);
      if (!art) return "";
      const own = k.take() + art;
      return `<g class="skin-accessory skin-tailored"><g transform="${matrix}">${turned ? mirrored(own) : own}</g></g>`;
    };
    const kept = () => {
      if (!keep) return layers[part];
      const id = `${prefix}-${part}-keep`,
        turn = turned ? " translate(200 0) scale(-1 1)" : "";
      return `<clipPath id="${id}"><path d="${keep}" transform="${matrix}${turn}"/></clipPath><g clip-path="url(#${id})">${layers[part]}</g>`;
    };
    layers[part] = worn(under, "u") + kept() + worn(over, "o");
  }
}
