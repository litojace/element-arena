import { carriedLayer } from "../art/creature-part-order";
import { holdsMallet, holdsPiece, withoutHeld } from "../art/held-piece";
import {
  handsFree,
  huggedLayers,
  liftOfHugged,
  onlyHugged,
} from "../art/hugged-piece";
import { armSeat } from "../skins/arm-seat";
import { isHeldUp } from "../skins/free-paw";
import { isHung } from "../skins/tailored/over-tail/hung";
import { isNearEar } from "../champion-redesign/near-ear";
import {
  faceName,
  isEverydayFace,
  isStoryMood,
  type Gaze,
  type ToldFace,
} from "../art/story-faces";
import type { CharacterId } from "@arena/shared";
import {
  ANIMATED_CRESTS,
  BACK_PIECE_LAYER,
  creatureSvgRenderer,
  creatureParts,
  frontPartOrder,
  proportioned,
  MOODS,
  lookFor,
  type AnyMood,
  type CreaturePart,
  type SkinLook,
} from "../creature-design";
import { SKIN_ART, isMythicArt } from "../skins/skin-art";
import { hasRaisedSleeve } from "../skins/tailored/raised-wing-sleeves";
import { tailoredFor } from "../skins/tailored/preview";
import { profilePivot } from "../creature-profile";
import { measuredBox, widestBox } from "./rig-bounds";
import {
  raisedArmsOf,
  redesignOf,
  sketchBox,
  redesignPivot,
} from "../champion-redesign/registry";
import { unframed } from "../champion-redesign/frame";
import type { Facing } from "./controller";
import { huggedGrip, huggingArm, type HuggedGrip } from "./hugged-pose";
import { AT_REST } from "./calm-ending";
import { onlyLit, withoutDefs } from "./light-copies";
import {
  holdsMirror,
  isMirrorOf,
  mayBorrow,
  MIRROR_OF,
  mirroredArt,
  mirroredOrigin,
} from "./mirrored-art";
import { dressesShoulders } from "../skins/tailored/preview";
import { drawsNothing, emptyArt } from "./empty-art";
import { isOnlyRaised } from "../champion-redesign/over-clothes";
export type Part = CreaturePart;
export const parts = creatureParts;
/**
 * The parts a champion's rig draws: the hat layer only exists for the
 * champions whose crest animates on its own (ANIMATED_CRESTS), the back
 * piece layer only for those whose own wings aren't a back layer
 * (BACK_PIECE_LAYER), who wear a weapon there (Redesign.backWeapon) or whose
 * skins carry things there, behind the arms (carriedLayer), and the
 * shoulder's for those with something on it, their own (Redesign.shoulderPiece)
 * or a costume's (TailoredCostume.onShoulders), so the rest load no extra
 * textures.
 */
export const partsFor = (id: CharacterId): Part[] =>
  frontPartOrder(id).filter(
    (p) =>
      (p !== "hat" || ANIMATED_CRESTS.has(id)) &&
      (p !== "backpiece" ||
        BACK_PIECE_LAYER.has(id) ||
        !!redesignOf(id)?.backWeapon ||
        carriedLayer(id) === "backpiece") &&
      (p !== "shoulder" ||
        !!redesignOf(id)?.shoulderPiece ||
        dressesShoulders(id)),
  );
export interface RigAsset {
  key: string;
  url: string;
  width: number;
  height: number;
  originX: number;
  originY: number;
  x: number;
  y: number;
}
/**
 * The texture suffix for a worn Shop skin ("" for the champion's own look).
 * The Awakening stage is part of it only when the skin's art changes with it.
 */
export function skinSuffix(id: CharacterId, worn?: SkinLook | null) {
  const look = lookFor(id, worn);
  if (!look) return "";
  const stage = look.stage ?? 1;
  const art = SKIN_ART[look.skin];
  const staged =
    isMythicArt(art) ||
    (art.stageAccessories ?? []).some((s) => stage >= s.stage);
  return `~${look.skin}${staged ? `~${stage}` : ""}`;
}
/** The costume a texture's suffix names; none for a champion's own look. */
export const skinOfSuffix = (suffix: string): string | undefined =>
  suffix.split("~")[1];
export function rigKey(id: CharacterId, dir: Facing, part: Part, suffix = "") {
  return `rig-${id}-${dir}-${part}${suffix}`;
}
/** The eyes texture for an expression ("normal" is the plain eyes part). */
export function moodKey(
  id: CharacterId,
  dir: Facing,
  mood: AnyMood,
  suffix = "",
  gaze?: Gaze,
) {
  return mood === "normal" && !gaze
    ? rigKey(id, dir, "eyes", suffix)
    : `${rigKey(id, dir, "eyes")}-${faceName({ mood, gaze })}${suffix}`;
}
/** The head with its mouth for a mood (art/mouths.ts): only a beaten one and
 *  the story's have a drawing of their own. */
export const headKey = (
  id: CharacterId,
  dir: Facing,
  mood: AnyMood,
  suffix = "",
) =>
  mood === "beaten" || isStoryMood(mood)
    ? `${rigKey(id, dir, "head")}-${mood}${suffix}`
    : rigKey(id, dir, "head", suffix);
/** The texture of a redesigned champion's arm drawn to be raised. */
export const raisedKey = (
  id: CharacterId,
  dir: Facing,
  arm: "armL" | "armR",
  suffix = "",
) => `${rigKey(id, dir, arm)}-raised${suffix}`;
/** The texture of an arm whose mallet is put away, by the arm's own key. */
export const putAwayKey = (key: string) => `${key}~put-away`;
/** Each part's joint in the front view (art units, before proportions). */
const definitions: Record<Part, { pivot: number[] }> = {
  tail: { pivot: [130, 137] },
  wings: { pivot: [100, 115] },
  // A skin's back piece over a spinning ring: the body's joint, since it
  // moves with the body (it never spins).
  backpiece: { pivot: [100, 130] },
  legL: { pivot: [78, 151] },
  legR: { pivot: [122, 151] },
  body: { pivot: [100, 130] },
  armL: { pivot: [65, 122] },
  armR: { pivot: [135, 122] },
  // What lies on the near shoulder in profile: that arm's joint there.
  shoulder: { pivot: [100, 124] },
  head: { pivot: [100, 100] },
  earFar: { pivot: [100, 65] },
  ears: { pivot: [100, 65] },
  eyes: { pivot: [100, 93] },
  scarf: { pivot: [100, 118] },
  flame: { pivot: [100, 65] },
  // Headwear riding the head over an animated crest: the crest's joint.
  hat: { pivot: [100, 65] },
};
const unmeasured = new Set<string>();
/**
 * A part's crop box (art units, x y w h): where its drawings really reach,
 * measured (rig-bounds.ts), grown to hold its joint so the pivot lies in
 * the texture. A part that draws nothing in a view gets a 2-unit box at its
 * joint.
 */
function box(
  id: CharacterId,
  part: Part,
  dir: Facing,
  look: SkinLook | null,
  joint: readonly number[],
) {
  const key = id + skinSuffix(id, look);
  let drawn = sketchBox(id, key, dir, part);
  if (drawn === undefined) drawn = measuredBox(key, dir, part);
  if (drawn === undefined) {
    if (!unmeasured.has(key)) {
      unmeasured.add(key);
      console.warn(
        `rig: look "${key}" has no measured crops (run scripts/rig-bounds); its parts crop the champion's widest`,
      );
    }
    drawn = widestBox(id, dir, part);
  }
  const jx = Math.floor(joint[0]),
    jy = Math.floor(joint[1]);
  const [x, y, w, h] = drawn ?? [jx - 1, jy - 1, 2, 2];
  const x0 = Math.min(x, jx - 1),
    y0 = Math.min(y, jy - 1);
  return [x0, y0, Math.max(x + w, jx + 1) - x0, Math.max(y + h, jy + 1) - y0];
}
const pivot = (part: Part, x: number, y: number) => proportioned(part, x, y);
/**
 * Where a part's crop sits, as a rig asset places it, without drawing it:
 * the crop box (art units: x, y, width, height), its pivot as a fraction of
 * the box, and the pivot in rig pixels from the root. The Plaza draws its
 * fighters from the same crops when they emote (plaza/plaza-rig.ts).
 */
export function partLayout(
  id: CharacterId,
  part: Part,
  dir: Facing = "down",
  look: SkinLook | null = null,
) {
  const joint =
    redesignPivot(id, dir, part) ??
    (dir === "down"
      ? definitions[part].pivot
      : (profilePivot(id, dir, part) ?? definitions[part].pivot));
  const q = pivot(part, joint[0], joint[1]);
  const b = box(id, part, dir, look, q);
  return {
    box: b,
    originX: (q[0] - b[0]) / b[2],
    originY: (q[1] - b[1]) / b[3],
    x: (q[0] - 100) * 0.5,
    y: (q[1] - 130) * 0.5,
  };
}
/**
 * Rest offsets (in rig pixels, half of art units) the rig uses to keep the
 * face parts attached to the head while it bobs, tilts and recoils.
 */
export const rigAnchors = (() => {
  const [, head] = pivot(
    "head",
    ...(definitions.head.pivot as [number, number]),
  );
  const [, eyes] = pivot(
    "eyes",
    ...(definitions.eyes.pivot as [number, number]),
  );
  const [, ears] = pivot(
    "ears",
    ...(definitions.ears.pivot as [number, number]),
  );
  return {
    headY: (head - 130) * 0.5,
    eyesLift: (head - eyes) * 0.5,
    earsLift: (head - ears) * 0.5,
  };
})();
/** Head/face pivots follow the authored neck joint in each view. */
export function rigAnchorsFor(id: CharacterId, dir: Facing) {
  if (dir === "down") return rigAnchors;
  const head = pivot("head", ...profilePivot(id, dir, "head")!)[1];
  return {
    headY: (head - 130) * 0.5,
    eyesLift: (head - pivot("eyes", 100, 93)[1]) * 0.5,
    earsLift: (head - pivot("ears", 100, 65)[1]) * 0.5,
  };
}

/**
 * Each rig texture's width in art units, by key. A texture rasterized bigger
 * than that (the menu previews' sharper rigs) is drawn at this size: see
 * FighterRig's images and `cosmeticLayer`.
 */
export const artWidths = new Map<string, number>();
/**
 * Each rig texture's pivot as a fraction of its crop (Phaser's origin), by
 * key. Each look crops a part to what it draws (rig-bounds.ts), so the same
 * pivot sits at another fraction of each look's box: the
 * rig sets this whenever a part changes texture (rig.ts), or the part would
 * keep the default crop's fractions and be drawn tens of units off its joint.
 */
export const artOrigins = new Map<string, readonly [number, number]>();
/** A piece a skin puts on a part, as creature-design.ts marks it. */
const WORN = /class="skin-(accessory|awakening)/;
/** The layers, by texture key, that carry a piece of the look's costume. */
export const wornLayers = new Set<string>();
/** The arms, by texture key, whose paw holds a costume's thing up. */
export const holdsUp = new Set<string>();
/** The ears, by texture key, that come out in front of a hat. */
export const earsOverHat = new Set<string>();
/** The layers, by texture key, that are a flap over a tail's root and nothing else. */
export const hungOverTail = new Set<string>();
/** The layers, by texture key, that are the torso's own strap or stone again,
 *  over a raised arm: with both arms down they show nothing new. */
export const onlyRaised = new Set<string>();
/** What the rig must know of a layer, read from its drawing. */
function noteLayer(key: string, svg: string) {
  if (WORN.test(svg)) wornLayers.add(key);
  if (isHung(svg)) hungOverTail.add(key);
  if (isHeldUp(svg)) holdsUp.add(key);
  if (isOnlyRaised(svg)) onlyRaised.add(key);
  if (isNearEar(svg)) earsOverHat.add(key);
}
/** Room (art units) round the everyday eyes for a story face's: its brow goes
 *  higher than what their crop was measured on. */
const BROW_ROOM = { side: 6, above: 16, below: 4 };
function withBrowRoom(layout: ReturnType<typeof partLayout>) {
  const [x, y, w, h] = layout.box,
    { side, above, below } = BROW_ROOM;
  const box = [x - side, y - above, w + side * 2, h + above + below];
  return {
    ...layout,
    box,
    originX: (layout.originX * w + side) / box[2],
    originY: (layout.originY * h + above) / box[3],
  };
}
/** The drawing behind the asset just made (for its light layers). */
let lastSvg = "";
function asset(
  id: CharacterId,
  dir: Facing,
  part: Part,
  mood: AnyMood = "normal",
  look: SkinLook | null = null,
  render = creatureSvgRenderer(id, dir, mood, look),
  gaze?: Gaze,
): RigAsset {
  const suffix = skinSuffix(id, look);
  const layout = partLayout(id, part, dir, look),
    told = part === "eyes" && !isEverydayFace({ mood, gaze });
  const {
    box: b,
    originX,
    originY,
    x,
    y,
  } = told ? withBrowRoom(layout) : layout;
  const key =
    part === "eyes"
      ? moodKey(id, dir, mood, suffix, gaze)
      : part === "head"
        ? headKey(id, dir, mood, suffix)
        : rigKey(id, dir, part, suffix);
  artWidths.set(key, b[2]);
  artOrigins.set(key, [originX, originY]);
  const svg = render(part, b.join(" "));
  lastSvg = svg;
  noteLayer(key, svg);
  return {
    key,
    url: "data:image/svg+xml;base64," + btoa(svg),
    width: b[2],
    height: b[3],
    originX,
    originY,
    x,
    y,
  };
}
/**
 * Glowing pieces (`<g class="lume" data-lume=… data-i=…>` in a costume) get
 * their own light layers, one per way of glowing: the part's texture with
 * only those pieces showing, softened by a glow. The rig lays each over its
 * part with additive blending and fades it in time (see FighterRig), the way
 * games animate an emissive mask. Chases, blinks and twinkles split into two
 * phases (even and odd lights) so neighbours light in turn.
 */
export type LumeKind = "pulse" | "blink" | "chase" | "twinkle";
export interface LumeLayer {
  key: string;
  kind: LumeKind;
  phase: number;
  /** A Mythical's (`livingLight`, skins/tailored/glow.ts): only where the
   * graphics level has room for it. */
  living?: true;
}
/** Light layers by the part texture they sit on. */
export const lumeLayers = new Map<string, LumeLayer[]>();
const LUME =
  /<g class="lume" data-lume="(pulse|blink|chase|twinkle)" data-i="(\d+)"( data-living)?/g;
/**
 * The glow's region is the whole picture (userSpaceOnUse), never a share of
 * the glowing piece's own box: a flat piece (a halo's ellipse, a few units
 * tall) left too little room above and below for the blur, which was cut
 * flat at the top and bottom (owner, 15 Dec: "ánh sáng bị cắt lẹm trên và
 * dưới").
 *
 * The region is the picture's own viewBox, in its own numbers. Percentages
 * can't say that: in user space they count from the user origin (0, 0), not
 * from the viewBox's corner, so "-50%, 200%" of a crop at x 65 that is 70
 * wide ended at x 105, and a head halo's glow was cut in a hard line on its
 * right (owner, 17 Dec: "vùng glowing bị cắt mất 1 phần bên phải"); a body
 * crop lower than 1.5 times its height lost its glow entirely.
 *
 * The light falls round the lit pieces, never on them. The rig adds this
 * layer over the part, and the part already shows the pieces in their lit
 * colours, so adding a piece onto itself, as the layer did, washed a light
 * piece to white at the pulse's peak: Cindrake's Neon Campus flask lost its
 * green and its label (owner, 17 Dec: "Lọ chemical chói quá"). So the
 * blur's own pieces are cut out of it (`out` SourceAlpha), and so is every
 * other glowing piece of the part, of any layer, and the light on the
 * part's other pixels is dimmed (`lumeCut`): pieces that light in turn (a
 * chase of tiles, Glacelle's Hua Yun bib) never light each other white.
 */
export function lumeStyle(viewBox: string) {
  const [x, y, w, h] = viewBox.trim().split(/[\s,]+/);
  const box = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  return (
    `<defs><filter id="lume-glow" filterUnits="userSpaceOnUse" ${box}><feGaussianBlur in="SourceGraphic" stdDeviation="2.6" result="b"/>` +
    `<feMerge result="m"><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="b"/></feMerge>` +
    `<feComposite in="m" in2="SourceAlpha" operator="out"/></filter></defs>` +
    `<style>*{visibility:hidden}clipPath *,mask *{visibility:visible}.lume-on,.lume-on *{visibility:visible}${CUT_STYLE}</style>`
  );
}
/**
 * How strongly a light layer lands on its own part's other drawn pixels (a
 * hand or a tail over a lit flask, the grid between lit tiles): a share of
 * the light, which falls in full only past the part's edge. Full strength
 * on a light piece next to the glow washed it white (owner, 17 Dec).
 */
export const LIGHT_ON_OWN_PART = 0.35;
/**
 * How far the cut's edge is pulled in and then softened, in art units
 * (`lumeCut`): less hatches on a texture drawn one pixel per unit.
 */
const CUT_SOFTEN = 0.6;
/**
 * In the cut (`lumeCut`), the second copy of the part shows only its
 * glowing pieces.
 */
const CUT_STYLE =
  "#lume-cut-pieces *{visibility:hidden}" +
  "#lume-cut-pieces .lume,#lume-cut-pieces .lume *{visibility:visible}";
/**
 * Where a part's light may fall: a mask that is white past the part, grey
 * on its drawn pixels (`LIGHT_ON_OWN_PART`) and black on every glowing piece
 * of any layer. Two copies of the part's own drawing, inline (a picture
 * inside the picture can load after the layer is painted, and a stage
 * paints it once) and placed last so every id they repeat still names the
 * part's own: the whole part flattened to grey, then its glowing pieces
 * flattened to black, each by a filter, so a piece's real shape (its
 * strokes, clips and opacity as drawn) is what is cut. `lean`: each copy
 * without what it never shows (light-copies.ts).
 */
function lumeCut(svg: string, viewBox: string, lean: boolean) {
  const [x, y, w, h] = viewBox.trim().split(/[\s,]+/);
  const box = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  const open = svg.indexOf(">", svg.indexOf("<svg")) + 1;
  const drawn = svg.slice(open, svg.lastIndexOf("</svg>"));
  const art = lean ? withoutDefs(drawn) : drawn;
  const pieces = lean ? onlyLit(art, 'class="lume"') : art;
  const grey = LIGHT_ON_OWN_PART.toFixed(3);
  // Flat colour, the alpha raised so a faint piece is still cut whole, the
  // edge softened a little (a hard cut stair-steps on a texture drawn one
  // pixel per unit and scaled up, and read as dashes round a halo) after
  // pulling it in as far, so the light still reaches the piece's edge (a
  // cut softened outward left a dark band between a halo and its glow).
  const flat = (id: string, c: string) =>
    `<filter id="${id}" filterUnits="userSpaceOnUse" ${box}><feMorphology operator="erode" radius="${CUT_SOFTEN}"/><feGaussianBlur stdDeviation="${CUT_SOFTEN}"/><feColorMatrix values="0 0 0 0 ${c} 0 0 0 0 ${c} 0 0 0 0 ${c} 0 0 0 2 0"/></filter>`;
  return (
    `${LUME_CUT_OPEN}<defs>${flat("lume-cut-grey", grey)}${flat("lume-cut-black", "0")}` +
    `<mask id="lume-cut" maskUnits="userSpaceOnUse" ${box}>` +
    `<rect ${box} fill="#fff"/>` +
    `<g filter="url(#lume-cut-grey)">${art}</g>` +
    `<g id="lume-cut-pieces" filter="url(#lume-cut-black)">${pieces}</g>` +
    `</mask></defs>${LUME_CUT_CLOSE}`
  );
}
/** Marks round the cut's copy of the part (rig-drawings.ts `withoutLumeCut`). */
export const LUME_CUT_OPEN = "<!--lume-cut-->";
export const LUME_CUT_CLOSE = "<!--/lume-cut-->";
/**
 * A part's drawing as one light layer: only the marked pieces show, and the
 * whole drawing goes through the glow at once, then through the cut of all
 * the part's glowing pieces.
 */
function lumeLayerSvg(
  marked: string,
  viewBox: string,
  cut: string,
  lean: boolean,
) {
  const open = marked.indexOf(">", marked.indexOf("<svg")) + 1;
  const close = marked.lastIndexOf("</svg>");
  const art = marked.slice(open, close);
  return (
    marked.slice(0, open) +
    lumeStyle(viewBox) +
    `<g mask="url(#lume-cut)"><g filter="url(#lume-glow)">${lean ? onlyLit(art, "lume-on") : art}</g></g>` +
    cut +
    marked.slice(close)
  );
}
const VIEW_BOX = /<svg\b[^>]*\bviewBox="([^"]+)"/;
/**
 * A part's light layers, drawn: for each way its glowing pieces glow, the
 * part's drawing with only those pieces showing, softened by the glow.
 * `lean`, for a texture: the same picture, from far less to read. A look's
 * fingerprint (rig-drawings.ts) reads the drawing as it is.
 */
export function lumeDrawings(
  svg: string,
  lean = false,
): { layer: LumeLayer; svg: string }[] {
  if (!svg.includes('class="lume"')) return [];
  const found = new Map<string, LumeLayer>();
  for (const m of svg.matchAll(LUME)) {
    const kind = m[1] as LumeKind;
    const phase = kind === "pulse" ? 0 : +m[2] % 2;
    const key = `~lume-${kind}${phase}`;
    found.set(key, { key, kind, phase, ...(m[3] && { living: true }) });
  }
  const viewBox = VIEW_BOX.exec(svg)?.[1];
  if (!viewBox)
    throw new Error(
      `lumeDrawings: a drawing with light layers (${[...found.keys()].join(", ")}) has no viewBox on its <svg>`,
    );
  const cut = lumeCut(svg, viewBox, lean);
  return [...found.values()].map((layer) => {
    const marked = svg.replace(LUME, (all, kind: string, i: string) =>
      kind === layer.kind && (kind === "pulse" ? 0 : +i % 2) === layer.phase
        ? all.replace('class="lume"', 'class="lume lume-on"')
        : all,
    );
    return { layer, svg: lumeLayerSvg(marked, viewBox, cut, lean) };
  });
}
/** The part a light layer lies on, by their keys; any other key, itself. */
export const litPartOf = (key: string) => key.split("~lume-")[0];
/** What wear.ts marks a tailored costume's pieces with. */
const TAILORED = "skin-tailored";
/** A part's light layers as textures; a tailored costume's, which draws more, lean. */
function lumeAssets(base: RigAsset, svg: string): RigAsset[] {
  const drawn = lumeDrawings(svg, svg.includes(TAILORED)).map(
    ({ layer, svg }) => ({
      layer: { ...layer, key: base.key + layer.key },
      svg,
    }),
  );
  if (!drawn.length) return [];
  lumeLayers.set(
    base.key,
    drawn.map((d) => d.layer),
  );
  return drawn.map(({ layer, svg }) => {
    artWidths.set(layer.key, base.width);
    artOrigins.set(layer.key, [base.originX, base.originY]);
    return {
      ...base,
      key: layer.key,
      url:
        "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg))),
    };
  });
}
/** An arm that holds a mallet, again without it, lights and all. */
function putAwayAssets(base: RigAsset, svg: string): RigAsset[] {
  if (!holdsMallet(svg)) return [];
  const arm = withoutHeld(svg),
    key = putAwayKey(base.key),
    bare = { ...base, key, url: "data:image/svg+xml;base64," + btoa(arm) };
  artWidths.set(key, base.width);
  artOrigins.set(key, [base.originX, base.originY]);
  return [bare, ...lumeAssets(bare, arm)];
}
const DIRS: Facing[] = ["up", "down", "left", "right"];
/**
 * Each look's whole set of layers (every facing), while anything still holds
 * it: the battle asks for the sets the menus and the room already made for
 * their rasterizing (fighter-prepaint.ts), and every battle asked again.
 * One set takes 10–35 ms to make at 4× CPU, so a raid of four fighters in
 * Shop skins spent about 260 ms of its load making sets it had (26 Nov
 * 2026). Weak, so a set nobody holds is still given back.
 */
const sets = new Map<string, WeakRef<RigAsset[]>>();
/**
 * Every texture a fighter's rig uses: each part for each facing, plus the
 * expression eyes (happy, hurt, dizzy, focus) for the facings that show a face.
 * Combat uses all facings; fixed-angle previews can request a subset.
 * Callers share the layers: never change them.
 */
export function rigAssets(
  id: CharacterId,
  look: SkinLook | null = null,
  directions: readonly Facing[] = DIRS,
  small = false,
): RigAsset[] {
  const name =
    directions === DIRS && typeof WeakRef === "function"
      ? id + skinSuffix(id, look) + (small ? "~small" : "")
      : undefined;
  const known = name ? sets.get(name)?.deref() : undefined;
  if (known) return known;
  const made = makeRigAssets(id, look, directions, small);
  if (name) sets.set(name, new WeakRef(made));
  return made;
}
/**
 * The same for a fight, where a fighter is small: a costume's little props are
 * drawn bolder (skins/tailored/types.ts, `small`). One battle's textures all
 * come from here, painted ahead or not.
 */
export const fightAssets = (id: CharacterId, look: SkinLook | null = null) =>
  rigAssets(id, look, DIRS, true);
function makeRigAssets(
  id: CharacterId,
  look: SkinLook | null,
  directions: readonly Facing[],
  small: boolean,
): RigAsset[] {
  // Each normal facing supplies thirteen crops. Building its patterns, masks
  // and Awakening accessories for every crop stalls the animation thread.
  const drawings = new Map(
    directions.map((dir) => [
      dir,
      creatureSvgRenderer(id, dir, "normal", look, false, "rest", small),
    ]),
  );
  /** The same, what a costume has it hug apart (huggedAssets). */
  const whole = new Map(drawings);
  for (const [dir, render] of whole) drawings.set(dir, handsFree(render));
  return [
    ...directions.flatMap((dir) =>
      partsFor(id).flatMap((part) => {
        if (isEmpty(id, dir, part, look, drawings.get(dir)!)) return [];
        if (borrows(id, dir, part, look, drawings)) return [];
        const a = asset(id, dir, part, "normal", look, drawings.get(dir)!);
        return [a, ...lumeAssets(a, lastSvg), ...putAwayAssets(a, lastSvg)];
      }),
    ),
    ...directions
      .filter((dir) => dir !== "up")
      .flatMap((dir) =>
        MOODS.map((mood) =>
          asset(
            id,
            dir,
            "eyes",
            mood,
            look,
            creatureSvgRenderer(id, dir, mood, look, false, "rest", small),
          ),
        ),
      ),
    ...raisedArmAssets(id, look, directions, small),
    ...huggedAssets(id, look, whole),
  ];
}
/** Whether a look puts nothing on a layer (empty-art.ts), which it then notes. */
function isEmpty(
  id: CharacterId,
  dir: Facing,
  part: Part,
  look: SkinLook | null,
  render: ReturnType<typeof creatureSvgRenderer>,
) {
  const key = rigKey(id, dir, part, skinSuffix(id, look));
  emptyArt.delete(key);
  if (!drawsNothing(render(part))) return false;
  const { box: b, ...place } = partLayout(id, part, dir, look);
  emptyArt.set(key, { key, width: b[2], height: b[3], ...place });
  return true;
}
/** The face of a champion that has just lost: only the results' stage asks. */
export function beatenAssets(
  id: CharacterId,
  look: SkinLook | null,
  dir: Facing,
): RigAsset[] {
  const render = creatureSvgRenderer(id, dir, "beaten", look);
  return (["head", "eyes"] as const).map((part) =>
    asset(id, dir, part, "beaten", look, render),
  );
}
/** The faces only a finished match shows: a loser's, and a winner's at rest. */
export const endingAssets = (
  id: CharacterId,
  look: SkinLook | null,
  dir: Facing,
): RigAsset[] => [
  ...beatenAssets(id, look, dir),
  ...toldFaceAssets(id, look, dir, [{ mood: AT_REST }]),
];
/** Drawn once each: every pose of a comic asks for its own. */
const toldFaces = new Map<string, RigAsset[]>();
/** The story's faces of a look in one view: only its comics ask. */
export const toldFaceAssets = (
  id: CharacterId,
  look: SkinLook | null,
  dir: Facing,
  faces: readonly ToldFace[],
): RigAsset[] =>
  faces
    .filter((face) => dir !== "up" && !isEverydayFace(face))
    .flatMap((face) => {
      const key = moodKey(id, dir, face.mood, skinSuffix(id, look), face.gaze);
      const assets = toldFaces.get(key) ?? drawToldFace(id, look, dir, face);
      toldFaces.set(key, assets);
      return assets;
    });
function drawToldFace(
  id: CharacterId,
  look: SkinLook | null,
  dir: Facing,
  { mood, gaze }: ToldFace,
): RigAsset[] {
  const whole = [false, "rest", false] as const;
  const render = creatureSvgRenderer(id, dir, mood, look, ...whole, gaze);
  const parts: Part[] = isStoryMood(mood) ? ["head", "eyes"] : ["eyes"];
  return parts.flatMap((part) => {
    const face = asset(id, dir, part, mood, look, render, gaze);
    return [face, ...lumeAssets(face, lastSvg)];
  });
}
/**
 * Whether a view shows a part as another view's picture mirrored
 * (mirrored-art.ts), which it then notes down: only a redesigned champion's,
 * where nothing of a costume is on it (or the costume is tailored, and
 * mirrored with it) and the other view is in the set.
 */
function borrows(
  id: CharacterId,
  dir: Facing,
  part: Part,
  look: SkinLook | null,
  drawings: ReadonlyMap<Facing, ReturnType<typeof creatureSvgRenderer>>,
) {
  const other = MIRROR_OF[dir],
    tailored = !!tailoredFor(look?.skin);
  if (!other || !mayBorrow(dir, part, tailored) || !redesignOf(id))
    return false;
  const plain = drawings.get(other)?.(part),
    own = drawings.get(dir)!(part),
    worn = WORN.test(own);
  if (!plain || !isMirrorOf(own, plain, dir, other)) return false;
  if (!tailored && (worn || !holdsMirror(own))) return false;
  const suffix = skinSuffix(id, look),
    { box: b } = partLayout(id, part, other, look),
    { x, y } = partLayout(id, part, dir, look),
    ownKey = rigKey(id, dir, part, suffix);
  // It has no picture of its own, but the rig asks about it all the same.
  noteLayer(ownKey, own);
  mirroredArt.set(ownKey, {
    key: rigKey(id, other, part, suffix),
    width: b[2],
    height: b[3],
    // Both about this view's own joint: from behind a wing's is lower.
    originX: mirroredOrigin(b, x * 2 + 100),
    originY: (y * 2 + 130 - b[1]) / b[3],
    x,
    y,
    flipX: true,
  });
  return true;
}
/** The texture that shows an arm raised, and how the rig places it. */
export interface RaisedArt {
  key: string;
  flipX: boolean;
  origin: readonly [number, number];
}
/** Each arm that can be raised, by its `raisedKey`. */
export const raisedArt = new Map<string, RaisedArt>();
/** In profile the arm toward the viewer: the other keeps its resting drawing. */
const NEAR_ARM = "armR";
/**
 * Whether a look can show this raised drawing: what a skin puts on the arm
 * needs a place on it (a tailored sleeve is cut for the raised arm and has it),
 * and a paw that holds something up isn't raised (the Plaza's rig asks too,
 * plaza-rig.ts).
 */
export const raisedArmFits = (
  id: CharacterId,
  dir: Facing,
  arm: "armL" | "armR",
  svg: string,
) => {
  if (!WORN.test(svg)) return true;
  if (isHeldUp(svg)) return false;
  const asResting = redesignOf(id)?.raisedAsResting;
  if (asResting === "worn") return true;
  return svg.includes(TAILORED)
    ? !asResting || hasRaisedSleeve(svg)
    : !!armSeat(id, dir, arm);
};
/** The arms that rise in a view: in profile only the near one. */
export const risingArms = (id: CharacterId, dir: Facing) =>
  raisedArmsOf(id, dir).filter(
    (arm) => (dir !== "left" && dir !== "right") || arm === NEAR_ARM,
  );
/**
 * A redesigned champion's arms as they look raised. What a
 * skin puts on an arm goes up with it (skins/arm-seat.ts); a champion that
 * doesn't say where keeps the resting drawing that piece was fitted to. From the front and
 * the back the left arm is the right one mirrored, so they share a texture; in
 * profile only the near arm is raised, and the right view's is the left one's
 * mirrored where it is drawn so (`borrows` asks the same of a costume).
 */
function raisedArmAssets(
  id: CharacterId,
  look: SkinLook | null,
  directions: readonly Facing[],
  small: boolean,
): RigAsset[] {
  const suffix = skinSuffix(id, look);
  const tailored = tailoredFor(look?.skin);
  /** The near arm's drawing from the left, for the right view to borrow. */
  let fromLeft: { whole: string; originY: number } | undefined;
  return directions.flatMap((dir) => {
    const arms = risingArms(id, dir);
    if (!arms.length) return [];
    const render = handsFree(
      creatureSvgRenderer(id, dir, "normal", look, false, "raised", small),
    );
    // (A paw that holds a thing up at rest stays low: noteLayer has seen it.)
    const rising = arms.filter(
      (arm) => !holdsUp.has(rigKey(id, dir, arm, suffix)),
    );
    const free = rising.flatMap((arm) => {
      const drawn = asset(id, dir, arm, "normal", look, render);
      const worn = WORN.test(lastSvg) || holdsPiece(lastSvg);
      return raisedArmFits(id, dir, arm, lastSvg)
        ? [{ arm, drawn, worn, whole: render(arm) }]
        : [];
    });
    // Neither carries anything of its own: one drawing serves both.
    const shared =
      free.some(({ arm }) => arm === "armR") && !free.some((a) => a.worn);
    return free.flatMap(({ arm, drawn, worn, whole }) => {
      const own = raisedKey(id, dir, arm, suffix);
      if (shared && arm === "armL") {
        const { box: b } = partLayout(id, "armR", dir, look);
        raisedArt.set(own, {
          key: raisedKey(id, dir, "armR", suffix),
          flipX: true,
          origin: [mirroredOrigin(b, drawn.x * 2 + 100), drawn.originY],
        });
        return [];
      }
      if (
        dir === "right" &&
        fromLeft &&
        isMirrorOf(whole, fromLeft.whole, "right", "left")
      ) {
        const { box: b } = partLayout(id, arm, "left", look);
        raisedArt.set(own, {
          key: raisedKey(id, "left", arm, suffix),
          flipX: true,
          origin: [mirroredOrigin(b, drawn.x * 2 + 100), fromLeft.originY],
        });
        return [];
      }
      if (dir === "left" && (tailored || !worn))
        fromLeft = { whole, originY: drawn.originY };
      const origin = [drawn.originX, drawn.originY] as const;
      artWidths.set(own, drawn.width);
      artOrigins.set(own, origin);
      raisedArt.set(own, { key: own, flipX: false, origin });
      return { ...drawn, key: own };
    });
  });
}
/** The picture of what a costume has its champion hug, and how its paw has it. */
export interface HuggedArt {
  key: string;
  /** The soft light it lies on, which stays behind the arm: a picture of the
   *  same size. */
  light?: string;
  flipX: boolean;
  /** Its grip's point, as a fraction of the picture. */
  origin: readonly [number, number];
  grip: HuggedGrip;
}
const HUGGED = "~hugged";
/** Whether a picture is of such a thing, or of its light: no arm's. */
export const isHugged = (key: string) => key.includes(HUGGED);
/** Each such thing, by the key of the arm that hugs it. */
export const huggedArt = new Map<string, HuggedArt>();
/**
 * A hugged thing with an up is a picture of its own, which stays upright
 * (hugged-thing.ts), and its arm's pictures leave it out. It is cut to the
 * resting arm's box, which was measured with it. The right view turns the left
 * one's round, as its arm does.
 */
function huggedAssets(
  id: CharacterId,
  look: SkinLook | null,
  drawings: ReadonlyMap<Facing, ReturnType<typeof creatureSvgRenderer>>,
): RigAsset[] {
  const suffix = skinSuffix(id, look);
  let fromLeft: { key: string; light?: string; svg: string } | undefined;
  return [...drawings].flatMap(([dir, render]) => {
    const arm = huggingArm(dir);
    if (!arm || dir === "up") return [];
    const own = rigKey(id, dir, arm, suffix),
      svg = render(arm),
      lift = liftOfHugged(svg);
    huggedArt.delete(own);
    if (lift === undefined) return [];
    const layout = partLayout(id, arm, dir, look),
      joint = [layout.x * 2 + 100, layout.y * 2 + 130] as const,
      { armSeat, hugsHeld } = redesignOf(id) ?? {},
      paw = armSeat?.down?.rest,
      grip = huggedGrip(dir, joint, lift, paw && unframed(paw), hugsHeld),
      [gx, gy] = grip.at;
    const plain = onlyHugged(svg);
    if (fromLeft && isMirrorOf(plain, fromLeft.svg, dir, "left")) {
      const { box: b } = partLayout(id, arm, "left", look);
      huggedArt.set(own, {
        key: fromLeft.key,
        light: fromLeft.light,
        flipX: true,
        origin: [mirroredOrigin(b, gx), (gy - b[1]) / b[3]],
        grip,
      });
      return [];
    }
    const { box: b } = layout,
      key = own + HUGGED,
      origin = [(gx - b[0]) / b[2], (gy - b[1]) / b[3]] as const,
      drawn = huggedLayers(render(arm, b.join(" "))),
      light = drawn.light && `${key}-light`,
      picture = (key: string, art: string): RigAsset => ({
        key,
        url: "data:image/svg+xml;base64," + btoa(art),
        width: b[2],
        height: b[3],
        originX: origin[0],
        originY: origin[1],
        x: layout.x,
        y: layout.y,
      }),
      thing = picture(key, drawn.thing),
      made = drawn.light ? [thing, picture(light!, drawn.light)] : [thing];
    if (dir === "left") fromLeft = { key, light, svg: plain };
    for (const one of made) {
      artWidths.set(one.key, b[2]);
      artOrigins.set(one.key, origin);
    }
    huggedArt.set(own, { key, light, flipX: false, origin, grip });
    return [...made, ...lumeAssets(thing, drawn.thing)];
  });
}
/** The head top in art units, where skin effects take the head's place. */
export const HEAD_TOP_ART = 55;
/** A point of the creature art (200×190 canvas) in rig pixels from its root. */
export function rigPoint(part: Part, x: number, y: number) {
  const [px, py] = proportioned(part, x, y);
  return { x: (px - 100) * 0.5, y: (py - 130) * 0.5 };
}
