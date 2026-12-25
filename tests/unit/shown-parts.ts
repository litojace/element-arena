import type { CharacterId } from "@arena/shared";
import {
  partsFor,
  rigAssets,
  rigKey,
  skinSuffix,
  type RigAsset,
} from "../../apps/client/src/animation/assets";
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
      if (made.has(key)) return [];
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

/** Every part a rig shows, a borrowed one under its own view's key. */
export const shownParts = (id: CharacterId, look: SkinLook | null = null) => [
  ...rigAssets(id, look),
  ...borrowedParts(id, look),
];
