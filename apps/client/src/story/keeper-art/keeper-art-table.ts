/**
 * The Keepers whose art is shipped painted (keeper-art.ts), each added with
 * the chapter that first draws it. (Not the Storm Twins: a few shapes,
 * painted in no time.)
 */

interface KeeperArt {
  /** Where its rig looks for it (boss-prepaint.ts). */
  key: string;
  /** Its rig's file, in apps/client/src. */
  rig: string;
  /** The rig's function that paints it ahead, and what for. */
  paint: readonly [name: string, ...of: unknown[]];
}

export const KEEPER_ART = {
  cragmuff: {
    key: "grumblecrag:story",
    rig: "boss-cragmuff-rig",
    paint: ["prepaintAtlas", "story"],
  },
  tidelotl: {
    key: "tidewyrm:1",
    rig: "boss-tidelotl-rig",
    paint: ["prepaintAtlas"],
  },
  inkpurr: {
    key: "gloomshade",
    rig: "boss-inkpurr-rig",
    paint: ["prepaintAtlas"],
  },
  // (Seen close, in a comic; their raids paint a smaller one.)
  snoozaku: {
    key: "somnara:close",
    rig: "boss-snoozaku-rig",
    paint: ["prepaintCloseAtlas"],
  },
  // (Its close view: the raid paints a smaller one.)
  prismell: {
    key: "prismatail:close",
    rig: "boss-prismell-rig",
    paint: ["prepaintCloseAtlas"],
  },
  lumiwick: {
    key: "emberwing",
    rig: "boss-lumiwick-rig",
    paint: ["prepaintLumiwick"],
  },
  // As in their raids: the Octave has them all in one room.
  cragmuffRaid: {
    key: "grumblecrag",
    rig: "boss-cragmuff-rig",
    paint: ["prepaintAtlas", "raid"],
  },
  snoozakuRaid: {
    key: "somnara",
    rig: "boss-snoozaku-rig",
    paint: ["prepaintAtlas"],
  },
  prismellRaid: {
    key: "prismatail",
    rig: "boss-prismell-rig",
    paint: ["prepaintAtlas"],
  },
} satisfies Record<string, KeeperArt>;

export type KeeperArtId = keyof typeof KEEPER_ART;
export const KEEPER_ART_IDS = Object.keys(KEEPER_ART) as KeeperArtId[];
