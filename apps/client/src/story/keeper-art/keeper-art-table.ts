/**
 * The Keepers whose art is shipped painted (keeper-art.ts), each added with
 * the chapter that first draws it. (Not the Storm Twins: a few shapes,
 * painted in no time.)
 */

import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";

interface KeeperArt {
  /** Its raid id: a boss drawn in its 2.0 design needs none of this. */
  boss: RaidBossId;
  /** Where its rig looks for it (boss-prepaint.ts). */
  key: string;
  /** Its rig's file, in apps/client/src. */
  rig: string;
  /** The rig's function that paints it ahead, and what for. */
  paint: readonly [name: string, ...of: unknown[]];
}

export const KEEPER_ART = {
  cragmuff: {
    boss: "grumblecrag",
    key: "grumblecrag:story",
    rig: "boss-cragmuff-rig",
    paint: ["prepaintAtlas", "story"],
  },
  tidelotl: {
    boss: "tidewyrm",
    key: "tidewyrm:1",
    rig: "boss-tidelotl-rig",
    paint: ["prepaintAtlas"],
  },
  inkpurr: {
    boss: "gloomshade",
    key: "gloomshade",
    rig: "boss-inkpurr-rig",
    paint: ["prepaintAtlas"],
  },
} satisfies Record<string, KeeperArt>;

export type KeeperArtId = keyof typeof KEEPER_ART;
export const KEEPER_ART_IDS = Object.keys(KEEPER_ART) as KeeperArtId[];
