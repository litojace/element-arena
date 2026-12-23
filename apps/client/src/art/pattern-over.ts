import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { CreaturePart } from "../creature-design";
import { PATTERN_PARTS, patternSvg, type SkinArt } from "../skins/skin-art";
import { faceCut } from "./face";
import { costumeCut } from "./costume-cut";
import { crackShare, partCracks } from "../skins/goldmend-cracks";

/**
 * Art laid over a part, masked to the part's own shape (a skin's pattern, a
 * Goldmend's gilded shell): the mask covers the whole canvas a part can use.
 * The mask's copy of the part carries no classes: they would style it, and
 * a glowing piece's class would light it (animation/assets.ts lumeAssets).
 */
export function overShape(
  shape: string,
  id: string,
  svg: string,
  opacity: number,
) {
  // The copy keeps the part's references to its clips and gradients but
  // not their definitions: an id is defined once per drawing (a Goldmend's
  // cuirass clip appeared twice, tests/unit/skin-art.test.ts).
  const bare = shape
    .replace(/<defs\b[^>]*>[\s\S]*?<\/defs>/g, "")
    .replace(/<(clipPath|mask)\b[^>]*>[\s\S]*?<\/\1>/g, "")
    .replace(/\sclass="[^"]*"/g, "")
    // A lamp's light on the air is no part of the shape (redesign kit).
    .replace(/<circle data-light="1"[^>]*>/g, "");
  return (
    `<mask id="${id}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-40" y="-60" width="280" height="280"><g stroke="none">${bare}</g></mask>` +
    `<g mask="url(#${id})" stroke="none" opacity="${opacity}">${svg}</g>`
  );
}

/**
 * The parts a pattern covers. On a redesigned champion glowing cracks leave
 * the arms alone: the body's run on under them, and on a small paw and bracer
 * they were one smear that hid the hand.
 */
function coveredParts(
  id: CharacterId,
  { kind, parts }: NonNullable<SkinArt["pattern"]>,
): CreaturePart[] {
  const covered =
    (parts?.includes("ears") && !parts.includes("earFar")
      ? [...parts, "earFar" as const]
      : parts) ?? PATTERN_PARTS;
  return kind === "cracks" && redesignOf(id)
    ? covered.filter((part) => part !== "armL" && part !== "armR")
    : covered;
}

/**
 * A skin's pattern laid over the parts it covers (all the body's by
 * default), each copy masked to its part's shape. A pattern that leaves the
 * face alone (`avoidFace`: a Goldmend's cracks) is cut out of the face on
 * the head (art/face.ts), its eyes, mouth and blush with a margin.
 */
export function layPattern(
  id: CharacterId,
  layers: Record<CreaturePart, string>,
  pattern: NonNullable<SkinArt["pattern"]>,
  look: { skin: string; stage?: number },
  prefix: string,
  side: boolean,
) {
  const { kind, color, color2, opacity = 0.6, avoidFace } = pattern;
  const stage = look.stage ?? 1;
  const covered = coveredParts(id, pattern);
  // A Goldmend's cracks are drawn on each part, in its own units
  // (skins/goldmend-cracks.ts); other patterns are one wallpaper for all.
  const share =
    kind === "kintsugi"
      ? crackShare(
          covered.filter((part) => layers[part]),
          stage,
        )
      : null;
  const wallpaper = share
    ? ""
    : patternSvg(kind, color, color2, look.skin, stage);
  const faceMask =
    avoidFace && layers.head
      ? faceCut(`${prefix}-m-face`, layers.eyes, side)
      : "";
  for (const part of covered) {
    if (!layers[part]) continue;
    const art = share
      ? partCracks(
          layers[part],
          part,
          share.get(part) ?? 0,
          look.skin,
          color,
          color2 ?? color,
          stage,
        )
      : wallpaper;
    if (!art) continue;
    // Off the face on the head; off a costume's trim and emblems when laid
    // over the costume.
    const face =
      part === "head" && faceMask
        ? `${faceMask}<g mask="url(#${prefix}-m-face)">${art}</g>`
        : art;
    const trimId = `${prefix}-m-trim-${part}`;
    const trim = pattern.overCostume ? costumeCut(trimId, layers[part]) : "";
    layers[part] += overShape(
      layers[part],
      `${prefix}-m-${part}`,
      trim ? `${trim}<g mask="url(#${trimId})">${face}</g>` : face,
      opacity,
    );
  }
}
