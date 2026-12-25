import type { Part, RigAsset } from "./assets";
import type { Facing } from "./controller";

/**
 * A part that looks the same in two views but for being mirrored: one texture
 * serves both, turned round by the image that shows it. So are the layers
 * behind a redesigned champion from the right and the left, and Tidefin's
 * fin-blade also from behind and in front.
 */
export interface MirroredArt extends Omit<RigAsset, "url"> {
  flipX: true;
}

/** The view whose picture each of these shows mirrored. */
export const MIRROR_OF: Partial<Record<Facing, Facing>> = {
  up: "down",
  right: "left",
};

/**
 * The layers that may be borrowed: those behind the body. The others change
 * their texture in ways of their own (moods, raised arms, tucked cloth).
 */
export const LENT_LAYERS: ReadonlySet<Part> = new Set<Part>([
  "tail",
  "wings",
  "backpiece",
  "earFar",
]);

/** How a drawing is mirrored (champion-redesign/kit.ts, creature-design.ts). */
const MIRROR = '<g transform="translate(200 0) scale(-1 1)">';
/** Up to the first thing drawn: the picture's head, and groups opened. */
const NOTHING_YET = /^<svg\b[^>]*>(?:<defs>.*?<\/defs>)?(?:<g\b[^>]*>)*$/s;

/**
 * Whether `own`, a part drawn for the view `dir`, is `plain`, the same part in
 * the view `other`, with all of it mirrored. A costume's pattern can be laid
 * on afresh in each view: then it isn't.
 */
export function isMirrorOf(
  own: string,
  plain: string,
  dir: Facing,
  other: Facing,
) {
  const at = own.indexOf(MIRROR);
  if (at < 0 || !NOTHING_YET.test(own.slice(0, at))) return false;
  const inside = own.slice(at + MIRROR.length),
    end = inside.lastIndexOf("</g>");
  const unmirrored =
    own.slice(0, at) + inside.slice(0, end) + inside.slice(end + "</g>".length);
  // (Each view names its gradients after itself.)
  return unmirrored.replaceAll(`-${dir}-`, `-${other}-`) === plain;
}

/** The borrowed picture, by the key the view's own would have had. */
export const mirroredArt = new Map<string, MirroredArt>();

/**
 * Where a picture cropped to `box` (art units) turns when it is mirrored about
 * the middle of the art: at `pivotX`, as a fraction of its width.
 */
export const mirroredOrigin = (box: readonly number[], pivotX: number) =>
  (pivotX - (200 - box[0]! - box[2]!)) / box[2]!;

/** `made` again under other names (`rename`): its borrowed views follow. */
export function renameMirrored(
  made: readonly RigAsset[],
  rename: (key: string) => string,
) {
  const lent = new Set(made.map(({ key }) => key));
  for (const [own, art] of [...mirroredArt])
    if (lent.has(art.key))
      mirroredArt.set(rename(own), { ...art, key: rename(art.key) });
}

/** The pictures the views in `seen` borrow, by a test of the view's own keys. */
export const borrowedBy = (seen: (key: string) => boolean) =>
  new Set([...mirroredArt].filter(([own]) => seen(own)).map(([, a]) => a.key));
