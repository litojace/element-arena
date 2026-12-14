import type { CreaturePart } from "../creature-design";
import { PATTERN_PARTS, patternSvg, type SkinArt } from "../skins/skin-art";
import { faceCut } from "./face";

/**
 * Art laid over a part, masked to the part's own shape (a skin's pattern, a
 * Goldmend's gilded shell): the mask covers the whole canvas a part can use.
 */
export function overShape(
  shape: string,
  id: string,
  svg: string,
  opacity: number,
) {
  return (
    `<mask id="${id}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-40" y="-60" width="280" height="280"><g stroke="none">${shape}</g></mask>` +
    `<g mask="url(#${id})" stroke="none" opacity="${opacity}">${svg}</g>`
  );
}

/**
 * A skin's pattern laid over the parts it covers (all the body's by
 * default), each copy masked to its part's shape. A pattern that leaves the
 * face alone (`avoidFace`: a Goldmend's cracks) is cut out of the face on
 * the head (art/face.ts), its eyes, mouth and blush with a margin.
 */
export function layPattern(
  layers: Record<CreaturePart, string>,
  pattern: NonNullable<SkinArt["pattern"]>,
  look: { skin: string; stage?: number },
  prefix: string,
  side: boolean,
) {
  const { kind, color, color2, opacity = 0.6, parts, avoidFace } = pattern;
  const wallpaper = patternSvg(kind, color, color2, look.skin, look.stage ?? 1);
  const covered =
    parts?.includes("ears") && !parts.includes("earFar")
      ? [...parts, "earFar" as const]
      : parts;
  const faceMask =
    avoidFace && layers.head
      ? faceCut(`${prefix}-m-face`, layers.eyes, side)
      : "";
  for (const part of covered ?? PATTERN_PARTS)
    if (layers[part])
      layers[part] += overShape(
        layers[part],
        `${prefix}-m-${part}`,
        part === "head" && faceMask
          ? `${faceMask}<g mask="url(#${prefix}-m-face)">${wallpaper}</g>`
          : wallpaper,
        opacity,
      );
}
