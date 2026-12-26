import type { CharacterId } from "@arena/shared";
import {
  partLayout,
  partsFor,
  raisedArt,
  raisedKey,
  rigAssets,
  rigKey,
  risingArms,
  skinSuffix,
  type RigAsset,
} from "../../apps/client/src/animation/assets";
import { emptyArt } from "../../apps/client/src/animation/empty-art";
import {
  mirroredArt,
  type MirroredArt,
} from "../../apps/client/src/animation/mirrored-art";
import type { SkinLook } from "../../apps/client/src/creature-design";

const VIEWS = ["up", "down", "left", "right"] as const;
const HEAD = "data:image/svg+xml;base64,";

/** The parts a look has no texture of its own for: another view's, mirrored. */
export function borrowedParts(
  id: CharacterId,
  look: SkinLook | null = null,
): RigAsset[] {
  const made = new Map(rigAssets(id, look).map((a) => [a.key, a])),
    suffix = skinSuffix(id, look);
  /** The picture a part borrows, as a part of its own: turned round. */
  const turned = (key: string, { flipX: _, ...art }: MirroredArt) => {
    // Its picture says where in the art its crop lies: here, mirrored.
    const svg = atob(made.get(art.key)!.url.slice(HEAD.length)).replace(
      /viewBox="([\d.-]+) ([\d.-]+) ([\d.-]+)/,
      (_all, x, y, w) => `viewBox="${200 - +x - +w} ${y} ${w}`,
    );
    return { ...art, key, url: HEAD + btoa(svg) };
  };
  return VIEWS.flatMap((dir) => [
    ...partsFor(id).flatMap((part) => {
      const key = rigKey(id, dir, part, suffix);
      return made.has(key) || emptyArt.has(key)
        ? []
        : [turned(key, mirroredArt.get(key)!)];
    }),
    // A tailored costume's near arm, raised, in the other profile's picture.
    ...risingArms(id, dir).flatMap((arm) => {
      const key = raisedKey(id, dir, arm, suffix),
        lent = raisedArt.get(key);
      if (made.has(key) || !lent || lent.key.includes(`-${dir}-`)) return [];
      const [originX, originY] = lent.origin,
        { x, y, width, height } = made.get(lent.key)!;
      return [
        turned(key, {
          key: lent.key,
          flipX: true,
          originX,
          originY,
          x: -x,
          y,
          width,
          height,
        }),
      ];
    }),
  ]);
}

/** The parts a look puts nothing on: a place on the rig, and no texture. */
export function emptyParts(
  id: CharacterId,
  look: SkinLook | null = null,
): RigAsset[] {
  rigAssets(id, look);
  return VIEWS.flatMap((dir) =>
    partsFor(id).flatMap((part) => {
      const art = emptyArt.get(rigKey(id, dir, part, skinSuffix(id, look)));
      if (!art) return [];
      const { box } = partLayout(id, part, dir, look);
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}"></svg>`;
      return [{ ...art, url: HEAD + btoa(svg) }];
    }),
  );
}

/**
 * Every part of a rig, each under its own view's key: with a texture of its
 * own, with another view's, or with nothing on it.
 */
export const allParts = (id: CharacterId, look: SkinLook | null = null) => [
  ...rigAssets(id, look),
  ...borrowedParts(id, look),
  ...emptyParts(id, look),
];
