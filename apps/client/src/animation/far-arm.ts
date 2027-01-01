/**
 * The far arm of a champion whose side drawings have only the near one
 * (Astrabun, Mossloth), for when it holds something in both paws
 * (hugging-arms.ts). It is the near arm's own drawing on the other shoulder,
 * so its color, line, claws and sleeve are the champion's own. Only a story
 * comic makes it: in a fight the far arm stays out of sight.
 */
import { artOrigins, artWidths, type RigAsset } from "./assets";
import { emptyArt } from "./empty-art";

const SVG = "data:image/svg+xml;base64,";
/** The near arm in a side view, own look or worn; not its copy for a mallet's
 *  swing (held-mallet.ts). */
const NEAR =
  /^(?!.*~put-away)(rig-[a-z]+-(?:left|right)-)armR((?:~[a-z0-9-]+){0,2})$/;
/** What an arm that still holds its own thing has in its drawing: it has no
 *  paw free. */
const HOLDS = "data-held=";

/** The key of the far arm made from the near arm `key`; it is named as an
 *  armL, or a thing in hand would be laid under it (cast/champion.ts). */
export const farArmKey = (key: string) =>
  key.replace(NEAR, "$1armL$2~from-near");

/** A far arm for each side view of `assets` that has none. */
export const farArmAssets = (assets: readonly RigAsset[]): RigAsset[] =>
  assets.flatMap((near) => {
    const side = NEAR.exec(near.key)?.[1];
    if (!side || !emptyArt.has(`${side}armL`)) return [];
    if (atob(near.url.slice(SVG.length)).includes(HOLDS)) return [];
    const key = farArmKey(near.key);
    artWidths.set(key, near.width);
    artOrigins.set(key, [near.originX, near.originY]);
    return [{ ...near, key }];
  });
