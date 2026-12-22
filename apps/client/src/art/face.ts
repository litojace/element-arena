/**
 * A champion's face, for art laid over its head that must leave the face
 * alone: a Goldmend's gold cracks (owner, 14 Dec: a crack through an eye or
 * across the mouth reads as a scar). The face is its eyes (their own layer,
 * brows and lashes included) and the band from just above them to the chin,
 * cheek to cheek, where every champion draws its mouth, nose and blush
 * (creature-design.ts MOUTHS and blush, creature-profile.ts grin and
 * cheek). A crack may start at the forehead's or the jaw's edge, never
 * across the face, in every view.
 */

/** How far past the face the cut reaches, in the head's own units. */
export const FACE_MARGIN = 3;

/**
 * The face band, in the head's own units (before its scale). Every
 * champion's eyes sit on one line (y 93, their tops between 78 and 92), its
 * mouth and blush below them, above the chin.
 */
const BAND = {
  /** Over the brows and lashes. */
  top: 70,
  /** The chin's line: every mouth and blush ends above it. */
  chin: 121,
  /** Front: cheek to cheek (blush spans 56 – 144). */
  front: [56, 144],
  /** Side, facing left: from the snout's tip past the near cheek. */
  side: [44, 104],
} as const;

const SHAPE =
  /<(?:path|ellipse|circle|rect|polygon|polyline|line|use)\b[^>]*\/>/;
const TAG =
  /<g\b[^>]*>|<\/g>|<(?:path|ellipse|circle|rect|polygon|polyline|line|use)\b[^>]*\/>/g;

/**
 * The shapes as solid black, grown by `margin` all round: what a luminance
 * mask hides. Colours, gradients, opacity and classes go; the groups'
 * transforms and `display` stay, so hidden pieces stay hidden.
 */
export function inked(svg: string, margin = FACE_MARGIN): string {
  const drop =
    /\s(?:fill|stroke|stroke-[a-z]+|fill-[a-z]+|opacity|class|filter|mask|style|visibility|id)="[^"]*"/g;
  return svg.replace(TAG, (tag) => {
    if (tag === "</g>") return tag;
    const bare = tag.replace(drop, "");
    if (bare.startsWith("<g")) return bare;
    return bare.replace(
      /\s*\/>$/,
      ` fill="#000" stroke="#000" stroke-width="${margin * 2}" stroke-linejoin="round" stroke-linecap="round"/>`,
    );
  });
}

/**
 * A luminance mask (`id`) that keeps everything but the face, from a view's
 * eyes layer: the eyes and the face band, drawn inside the eyes'
 * own groups so they take the head's scale and a profile's mirror. Empty
 * when the view shows no eyes (from behind).
 */
export function faceCut(id: string, eyes: string, side: boolean): string {
  const own = eyes
    .replace(/<mask[\s\S]*$/, "")
    // Copies hold no definitions: their ids are the drawing's own.
    .replace(/<defs\b[\s\S]*?<\/defs>/g, "");
  const first = own.search(SHAPE);
  if (first < 0) return "";
  const [x0, x1] = side ? BAND.side : BAND.front;
  const band = `<rect x="${x0}" y="${BAND.top}" width="${x1 - x0}" height="${BAND.chin - BAND.top}" rx="10"/>`;
  const face = own.slice(0, first) + band + own.slice(first);
  return (
    `<mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-60" width="280" height="280">` +
    `<rect x="-40" y="-60" width="280" height="280" fill="#fff"/>${inked(face)}</mask>`
  );
}
