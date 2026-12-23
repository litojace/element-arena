/**
 * The Keepers whose art is shipped painted (keeper-art.ts), each added with
 * the chapter that first draws it. (Not the Storm Twins: a few shapes,
 * painted in no time.)
 */
import type { RaidBossId } from "../../../../../packages/shared/src/raid-roster";

interface KeeperArt {
  /** Its id in the raids: a redesign ships its own page (boss-redesign/). */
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
  // (Its close view: the raid paints a smaller one.)
  prismell: {
    boss: "prismatail",
    key: "prismatail:close",
    rig: "boss-prismell-rig",
    paint: ["prepaintCloseAtlas"],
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
  // (Seen close, in a comic; its raid paints a smaller one.)
  snoozaku: {
    boss: "somnara",
    key: "somnara:close",
    rig: "boss-snoozaku-rig",
    paint: ["prepaintCloseAtlas"],
  },
  lumiwick: {
    boss: "emberwing",
    key: "emberwing",
    rig: "boss-lumiwick-rig",
    paint: ["prepaintLumiwick"],
  },
} satisfies Record<string, KeeperArt>;

export type KeeperArtId = keyof typeof KEEPER_ART;
export const KEEPER_ART_IDS = Object.keys(KEEPER_ART) as KeeperArtId[];
