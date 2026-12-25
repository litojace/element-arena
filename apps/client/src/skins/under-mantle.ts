import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { Facing } from "../animation/controller";
import type { CreaturePart } from "../creature-design";
import { fashionCut } from "./fashion-fits";
import { cutBox, mantleShape } from "./rare-fashion";
import type { SkinArt } from "./skin-art";

/**
 * The Astral Court's mantle lies on the shoulders, so an arm that hangs comes
 * out from under its scalloped hem. The arm is painted after the garment: what
 * of it lies on the mantle is left off, not what it holds beside it. From
 * behind the mantle is painted last, and a raised arm goes over it.
 */
export function underMantle(
  id: CharacterId,
  dir: Facing,
  art: SkinArt,
  layers: Record<CreaturePart, string>,
  prefix: string,
) {
  const worn = art.accessories?.includes("fashion-astral-court");
  if (dir === "up" || !worn || !redesignOf(id)) return;
  const box = cutBox(fashionCut(id, dir, "astral-court")),
    { path } = mantleShape(box, dir),
    clip = `${prefix}-under-mantle`;
  for (const part of ["armL", "armR"] as const)
    if (layers[part])
      layers[part] =
        `<clipPath id="${clip}-${part}"><path clip-rule="evenodd" d="M-100 -100H300V300H-100Z${path}"/></clipPath><g clip-path="url(#${clip}-${part})">${layers[part]}</g>`;
}
