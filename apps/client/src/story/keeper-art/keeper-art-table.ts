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
  // (Seen close, in a comic; their raids paint a smaller one.)
  snoozaku: {
    boss: "somnara",
    key: "somnara:close",
    rig: "boss-snoozaku-rig",
    paint: ["prepaintCloseAtlas"],
  },
  // (Its close view: the raid paints a smaller one.)
  prismell: {
    boss: "prismatail",
    key: "prismatail:close",
    rig: "boss-prismell-rig",
    paint: ["prepaintCloseAtlas"],
  },
  lumiwick: {
    boss: "emberwing",
    key: "emberwing",
    rig: "boss-lumiwick-rig",
    paint: ["prepaintLumiwick"],
  },
  // As in their raids: the Octave has them all in one room.
  cragmuffRaid: {
    boss: "grumblecrag",
    key: "grumblecrag",
    rig: "boss-cragmuff-rig",
    paint: ["prepaintAtlas", "raid"],
  },
  snoozakuRaid: {
    boss: "somnara",
    key: "somnara",
    rig: "boss-snoozaku-rig",
    paint: ["prepaintAtlas"],
  },
  prismellRaid: {
    boss: "prismatail",
    key: "prismatail",
    rig: "boss-prismell-rig",
    paint: ["prepaintAtlas"],
  },
} satisfies Record<string, KeeperArt>;

export type KeeperArtId = keyof typeof KEEPER_ART;
export const KEEPER_ART_IDS = Object.keys(KEEPER_ART) as KeeperArtId[];
