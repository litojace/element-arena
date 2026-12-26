import type { CharacterId } from "@arena/shared";
import { redesignOf } from "../champion-redesign/registry";
import type { Facing } from "../animation/controller";
import { inMirror, unmirrored } from "../animation/mirrored-art";
import type { CreaturePart } from "../creature-design";
import {
  PATTERN_PARTS,
  patternSvg,
  type PatternKind,
  type SkinArt,
} from "../skins/skin-art";
import { turnOver } from "../skins/one-side";
import { tailoredFor } from "../skins/tailored/preview";
import { faceCut } from "./face";
import { costumeCut } from "./costume-cut";
import { isLinePrint, withLines } from "../skins/line-prints";
import { crackShare, partCracks } from "../skins/goldmend-cracks";
import { marksOn, takesMarks, turnedWhole } from "../skins/mark-spots";
import { isMarkPrint, marksSvg, type MarkKind } from "../skins/pattern-marks";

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
    // A lamp's light on the air is no part of the shape, nor is what floats
    // round the body (redesign kit).
    .replace(/<circle data-light="1"[^>]*>/g, "")
    .replace(/<g data-air="1">[\s\S]*?<\/g>/g, "");
  return (
    `<mask id="${id}" style="mask-type:alpha" maskUnits="userSpaceOnUse" x="-40" y="-60" width="280" height="280"><g stroke="none">${bare}</g></mask>` +
    `<g mask="url(#${id})" stroke="none" opacity="${opacity}">${svg}</g>`
  );
}

type Pattern = NonNullable<SkinArt["pattern"]>;
type PatternLook = { skin: string; stage?: number };

/** The parts a pattern covers. */
const coveredParts = ({ parts }: Pattern): CreaturePart[] =>
  (parts?.includes("ears") && !parts.includes("earFar")
    ? [...parts, "earFar" as const]
    : parts) ?? PATTERN_PARTS;

/** Patterns of a few patches, which a player can follow round the body. */
const PATCHES: ReadonlySet<PatternKind> = new Set(["koi", "spots"]);
/** All of a part's canvas in one color, to see what of the part shows. */
const flood = (color: string) =>
  `<path d="M-40 -60H240V220H-40Z" fill="${color}"/>`;

/**
 * A skin's pattern laid over the parts it covers (all the body's by
 * default), each copy masked to its part's shape. A pattern that leaves the
 * face alone (`avoidFace`: a Goldmend's cracks) is cut out of the face on
 * the head (art/face.ts), its eyes, mouth and blush with a margin.
 */
export function layPattern(
  id: CharacterId,
  layers: Record<CreaturePart, string>,
  pattern: Pattern,
  look: PatternLook,
  prefix: string,
  dir: Facing,
) {
  // (Long lines go inside a part's own drawing, not over it.)
  if (dir === "right" && tailoredFor(look.skin) && !isLinePrint(pattern.kind))
    layMirrored(id, layers, pattern, look, prefix);
  else layInView(id, layers, pattern, look, prefix, dir);
}

/**
 * On a tailored costume, whose right view shows the left one's pictures
 * mirrored (animation/mirrored-art.ts), the pattern is mirrored with them: it
 * is laid on the parts as from the left, then turned round.
 */
function layMirrored(
  id: CharacterId,
  layers: Record<CreaturePart, string>,
  pattern: Pattern,
  look: PatternLook,
  prefix: string,
) {
  const covered = coveredParts(pattern).filter((part) => layers[part]),
    left = { ...layers };
  for (const part of [...covered, "eyes" as const])
    left[part] = unmirrored(layers[part]) ?? layers[part];
  const bare = { ...left };
  layInView(id, left, pattern, look, prefix, "left");
  for (const part of covered)
    layers[part] += inMirror(left[part].slice(bare[part].length));
}

function layInView(
  id: CharacterId,
  layers: Record<CreaturePart, string>,
  pattern: Pattern,
  look: PatternLook,
  prefix: string,
  dir: Facing,
) {
  const { kind, color, color2, opacity = 0.6, avoidFace } = pattern;
  const stage = look.stage ?? 1;
  const covered = coveredParts(pattern);
  // A Goldmend's cracks are drawn on each part, in its own units
  // (skins/goldmend-cracks.ts), and so are a redesigned champion's long
  // lines (skins/line-prints.ts); other patterns are one wallpaper for all.
  const share =
    kind === "kintsugi"
      ? crackShare(
          covered.filter((part) => layers[part]),
          stage,
        )
      : null;
  const lines = redesignOf(id) && isLinePrint(kind) ? kind : null;
  // A redesigned champion's small marks have a place each
  // (skins/pattern-marks.ts); armor plating keeps its seams as well.
  const marks: MarkKind | null =
    redesignOf(id) && isMarkPrint(kind) ? kind : null;
  const wallpaper =
    share || lines || (marks && marks !== "plating")
      ? ""
      : patternSvg(kind, color, color2, look.skin, stage, !redesignOf(id));
  // One side of the body in every view: from behind a redesigned champion's
  // patches change sides in the picture.
  const turned =
    redesignOf(id) && dir === "up" && PATCHES.has(kind)
      ? turnOver(wallpaper)
      : wallpaper;
  const faceMask =
    (avoidFace || marks) && layers.head
      ? faceCut(
          `${prefix}-m-face`,
          layers.eyes,
          dir === "left" || dir === "right",
        )
      : "";
  for (const part of covered) {
    if (!layers[part]) continue;
    if (lines) {
      layers[part] = withLines(lines, layers[part], part, {
        seed: look.skin,
        color,
        behind: dir === "up",
        cut: (shape, art) =>
          overShape(shape, `${prefix}-m-${part}`, art, opacity),
      });
      continue;
    }
    const placed = marks ? marksOn(id, look.skin, dir, part) : null;
    if (marks && placed !== "all") {
      const drawn = marksSvg(marks, placed ?? [], color);
      if (wallpaper && takesMarks(id, part))
        layers[part] += overShape(
          layers[part],
          `${prefix}-m-${part}`,
          wallpaper,
          opacity,
        );
      // Each lies whole inside what shows of the part: nothing to cut.
      if (drawn)
        layers[part] += `<g stroke="none" opacity="${opacity}">${drawn}</g>`;
      continue;
    }
    const art = placed
      ? flood(color)
      : share
        ? partCracks(
            layers[part],
            part,
            share.get(part) ?? 0,
            look.skin,
            color,
            color2 ?? color,
            stage,
          )
        : turnedWhole(id, part)
          ? wallpaper
          : turned;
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
