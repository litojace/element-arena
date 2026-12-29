/**
 * A champion's own look under other names (altered-assets.ts,
 * redrawn-assets.ts): the parts it shows as another view's picture turned
 * round, and the places of its empty layers, follow it there.
 */
import type { CharacterId } from "@arena/shared";
import type { RigAsset } from "../../../animation/assets";
import { renameEmpty } from "../../../animation/empty-art";
import { renameMirrored } from "../../../animation/mirrored-art";

export function followNewNames(
  champion: CharacterId,
  own: readonly RigAsset[],
  suffix: string,
) {
  const renamed = (key: string) => key + suffix,
    ownLook = (key: string) =>
      key.startsWith(`rig-${champion}-`) && !key.includes("~");
  renameMirrored(own, renamed);
  renameEmpty(ownLook, renamed);
}
