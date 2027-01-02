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
 * The layers any look may borrow: those behind the body. The others change
 * their texture in ways of their own (moods, raised arms, tucked cloth).
 */
export const LENT_LAYERS: ReadonlySet<Part> = new Set<Part>([
  "tail",
  "wings",
  "backpiece",
  "earFar",
]);
/** In profile this arm is behind the body too, and never changes: only the
 *  near one is raised. */
const FAR_ARM: Part = "armL";

/**
 * Whether a view may show a part as another's picture. From the right that
 * goes for the far arm of any look. In a tailored costume
 * (skins/tailored/), whose right view is the left one mirrored throughout,
 * that goes for all but the eyes, whose pictures change with the mood: half
 * of its profile is neither painted nor kept in memory.
 */
export const mayBorrow = (dir: Facing, part: Part, tailored: boolean) =>
  LENT_LAYERS.has(part) ||
  (dir === "right" && (part === FAR_ARM || (tailored && part !== "eyes")));

/** How a drawing is mirrored (champion-redesign/kit.ts, creature-design.ts). */
const TURN = "translate(200 0) scale(-1 1)";
const MIRROR = `<g transform="${TURN}">`;
/** The end of a clip's own transform, turned (skins/tailored/wear.ts). */
const TURNED = ` ${TURN}"`;
const TAG = /<(\/?)([A-Za-z]+)\b[^>]*?(\/?)>/g;
/** None of these is seen by itself. */
const UNSEEN = new Set(["svg", "g", "defs"]);

/**
 * `own` with the groups that mirror it opened, or null when something in it is
 * drawn outside one. The groups round them (a part's proportions) are all
 * centered on the middle of the art, so mirroring piece by piece is mirroring
 * the whole.
 */
export function unmirrored(own: string): string | null {
  let out = "",
    from = 0;
  /** How many tags are open; how deep the mirror and the definitions began. */
  let depth = 0,
    mirror = 0,
    defs = 0;
  for (const tag of own.matchAll(TAG)) {
    const [text, closing, name, alone] = tag;
    if (closing) {
      if (depth === mirror) {
        out += own.slice(from, tag.index);
        from = tag.index + text.length;
        mirror = 0;
      }
      if (depth === defs) defs = 0;
      depth--;
      continue;
    }
    if (!alone) depth++;
    if (mirror || defs) continue;
    if (text === MIRROR) {
      out += own.slice(from, tag.index);
      from = tag.index + text.length;
      mirror = depth;
    } else if (name === "defs" && !alone) defs = depth;
    else if (name === "clipPath") {
      const end = own.indexOf("</clipPath>", tag.index);
      if (!own.slice(tag.index, end).includes(TURNED)) return null;
      defs = depth;
    } else if (!UNSEEN.has(name)) return null;
  }
  return (out + own.slice(from)).replaceAll(TURNED, '"');
}

/** A drawing turned over, as `unmirrored` opens it again. */
export const mirroredWhole = (plain: string) => `${MIRROR}${plain}</g>`;

/** Whether anything of a drawing is mirrored: nothing drawn, nothing is. */
export const holdsMirror = (own: string) => own.includes(MIRROR);
/**
 * Whether `own`, a part drawn for the view `dir`, is `plain`, the same part in
 * the view `other`, with all of it mirrored. A costume's pattern can be laid
 * on afresh in each view: then it isn't. (Nothing at all is its own mirror.)
 */
export const isMirrorOf = (
  own: string,
  plain: string,
  dir: Facing,
  other: Facing,
) =>
  // (Each view names its gradients after itself.)
  unmirrored(own)?.replaceAll(`-${dir}-`, `-${other}-`) === plain;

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
