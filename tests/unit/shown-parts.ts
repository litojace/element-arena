import type { CharacterId } from "@arena/shared";
import {
  partLayout,
  partsFor,
  rigAssets,
  rigKey,
  skinSuffix,
  type RigAsset,
} from "../../apps/client/src/animation/assets";
import { emptyArt } from "../../apps/client/src/animation/empty-art";
import { mirroredArt } from "../../apps/client/src/animation/mirrored-art";
import type { SkinLook } from "../../apps/client/src/creature-design";

const VIEWS = ["up", "down", "left", "right"] as const;
const HEAD = "data:image/svg+xml;base64,";

/** The parts a look has no texture of its own for: another view's, mirrored. */
export function borrowedParts(
  id: CharacterId,
  look: SkinLook | null = null,
): RigAsset[] {
  const made = new Map(rigAssets(id, look).map((a) => [a.key, a]));
  return VIEWS.flatMap((dir) =>
    partsFor(id).flatMap((part) => {
      const key = rigKey(id, dir, part, skinSuffix(id, look));
      if (made.has(key) || emptyArt.has(key)) return [];
      const { flipX: _, ...art } = mirroredArt.get(key)!;
      // Its picture says where in the art its crop lies: here, mirrored.
      const svg = atob(made.get(art.key)!.url.slice(HEAD.length)).replace(
        /viewBox="([\d.-]+) ([\d.-]+) ([\d.-]+)/,
        (_all, x, y, w) => `viewBox="${200 - +x - +w} ${y} ${w}`,
      );
      return [{ ...art, key, url: HEAD + btoa(svg) }];
    }),
  );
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
