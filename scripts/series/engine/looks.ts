/**
 * A cast in costume. A film gives each of its cast one look for all of it, so
 * its pictures go by the champion's plain names: whatever asks the rig for a
 * part finds the dressed one, and a film without looks is the same as before.
 */
import type { CharacterId } from "@arena/shared";
import {
  artOrigins,
  artWidths,
  earsOverHat,
  holdsUp,
  hungOverTail,
  partsFor,
  rigAssets,
  rigKey,
  skinSuffix,
  toldFaceAssets,
  wornLayers,
  type RigAsset,
} from "../../../apps/client/src/animation/assets";
import type { Facing } from "../../../apps/client/src/animation/controller";
import { emptyArt } from "../../../apps/client/src/animation/empty-art";
import type { ToldFace } from "../../../apps/client/src/art/story-faces";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import type { Sleeve } from "../props/sleeve";

/** One costume of the game, and what a film must know of it to draw on. */
export interface Worn extends SkinLook {
  /** It has a coat on: an arm the scene bends is in this sleeve, legs come out
   *  from under its hem, and its side is the coat's. */
  sleeve?: Sleeve;
}
/** What each of the cast wears all film long; who is not in it, its own. */
export type Looks = Partial<Record<CharacterId, Worn>>;

const VIEWS: readonly Facing[] = ["up", "down", "left", "right"];
/** A second, glowing picture over a part: no costume of a film has one yet. */
const GLOWS = "~lume-";

/** What the game notes down about a picture goes by its name too. */
function renamed(asset: RigAsset, suffix: string): RigAsset {
  const key = asset.key.replace(suffix, "");
  for (const notes of [wornLayers, holdsUp, earsOverHat])
    if (notes.has(asset.key)) notes.add(key);
    else notes.delete(key);
  artWidths.set(key, asset.width);
  artOrigins.set(key, [asset.originX, asset.originY]);
  return { ...asset, key };
}
/** What makes such notes again what they are now. */
function noted<T>(notes: Map<string, T>) {
  const was = [...notes];
  return () => {
    notes.clear();
    for (const [key, value] of was) notes.set(key, value);
  };
}
function listed(notes: Set<string>) {
  const was = [...notes];
  return () => {
    notes.clear();
    for (const key of was) notes.add(key);
  };
}
/** The game's pictures of `id` without a costume, to be read, not worn: asking
 *  for them notes their sizes down under the names that one in costume goes by
 *  here, and its body would then be drawn as small as a bare one. */
function readingOnly(id: CharacterId): readonly RigAsset[] {
  const putBack = [
    ...[noted(artWidths), noted(artOrigins), noted(emptyArt)],
    ...[wornLayers, holdsUp, earsOverHat, hungOverTail].map(listed),
  ];
  // (Views of its own to ask for: then the game makes a set for this alone, and
  // whoever draws the champion later still has its sizes noted down.)
  const own = rigAssets(id, null, VIEWS);
  for (const back of putBack) back();
  return own;
}
/** One of them, by the game's name for it. */
export function ownPart(id: CharacterId, key: string): RigAsset {
  const asset = readingOnly(id).find((it) => it.key === key);
  if (!asset) throw new Error(`${id}: the game has no drawing named "${key}"`);
  return asset;
}
/** The parts its costume leaves empty, and no longer those of its own look. */
function noteEmpty(id: CharacterId, suffix: string) {
  for (const view of VIEWS)
    for (const part of partsFor(id)) {
      const key = rigKey(id, view, part),
        empty = emptyArt.get(key + suffix);
      if (empty) emptyArt.set(key, { ...empty, key });
      else emptyArt.delete(key);
    }
}
/** The game's pictures of all its parts, dressed as this film has it. */
export function partsInLook(
  id: CharacterId,
  look?: SkinLook,
): readonly RigAsset[] {
  if (!look) return rigAssets(id, null);
  const suffix = skinSuffix(id, look);
  if (!suffix) throw new Error(`${id}: the game has no look "${look.skin}"`);
  // (A view at a time: asked for all, the game shows a costume's right side as
  // its left one mirrored, and a head that speaks needs a picture of its own.)
  const dressed = VIEWS.flatMap((view) => rigAssets(id, look, [view]));
  const glows = dressed.find(({ key }) => key.includes(GLOWS));
  if (glows)
    throw new Error(`${glows.key}: the film can't draw a costume that glows`);
  noteEmpty(id, suffix);
  return dressed.map((asset) => renamed(asset, suffix));
}
/** Its story faces in one view, under the hood or the hat it wears. */
export const facesInLook = (
  id: CharacterId,
  look: SkinLook | undefined,
  view: Facing,
  faces: readonly ToldFace[],
): RigAsset[] => {
  const told = toldFaceAssets(id, look ?? null, view, faces);
  if (!look) return told;
  const suffix = skinSuffix(id, look);
  return told.map((asset) => renamed(asset, suffix));
};
