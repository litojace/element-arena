/**
 * What each of Prism Promenade's trail scenes is made of (scene-item.ts
 * says how an item is laid along the road). The places are the region's own
 * (docs/story/chapter-5.md on claude/story-design, section 2), in the order
 * its stages cross it, from the West Arch to the Sun Atrium.
 */
import { far, near, type SceneItem } from "../scene-item";

/** Facing the other way. */
const turned = (item: SceneItem): SceneItem => ({ ...item, flip: true });

/**
 * A box of flowers on the near paving, clear of the runway's border and
 * midway between a stage and the next comic: a chosen stop's ring reaches
 * far, and none may stand in one. Where two comics follow each other there
 * is no room for one.
 */
const flowers = (side: "west" | "east") =>
  near("planter", side === "west" ? -156 : 156, 36);

export const PROMENADE_SCENES = {
  // The way in: the arch over the road, and the town's first palms.
  westArch: [
    near("westGate", -330, 14),
    far("palm", -205, 22),
    far("cypress", 146, 30, 1, "trees"),
    far("cypress", 178, 38, 0.9, "trees"),
    near("planter", -165, 36),
  ],
  // The free sunglasses, and the lamp Lumoth can't pass.
  sunStall: [
    far("sunStall", -180, 12),
    far("giltLamp", 144, 6),
    flowers("east"),
  ],
  // Eight glasshouses, every curtain shut; Madame Sunny's is the last.
  glasshouseRow: [
    far("peachGlasshouse", -214, 30),
    turned(far("butterGlasshouse", 214, 30)),
    flowers("west"),
  ],
  // Gilt mirrors on posts among clipped trees.
  mirrorGarden: [
    far("mirror", -164, 12),
    far("topiary", 150, 12, 1, "mirrors"),
    turned(far("mirror", 182, 20, 1, "mirrors")),
    flowers("west"),
  ],
  // Everyone here walks to be seen: the photo spot, a fountain.
  runway: [
    far("photoSpot", -181, 10),
    far("fountain", 181, 12),
    flowers("east"),
  ],
  // The marble floor under the lawn, a lance at each corner of its rail.
  lancersCourt: [far("lancersCourt", -181, 12), flowers("west")],
  // The long way to the doors.
  longColonnade: [
    far("colonnade", -251, 14),
    far("giltLamp", 144, 6),
    flowers("west"),
  ],
  trinkets: [far("lilacGlasshouse", -228, 30), far("giltLamp", 144, 6)],
  // The Sun Atrium, its doors ajar.
  sunAtrium: [
    far("sunAtrium", 0, 34),
    far("planter", -204, 16),
    far("planter", 204, 16),
    turned(far("crystalBird", 318, 12)),
    turned(far("palm", 408, 20)),
    far("giltLamp", 470, 6),
  ],
} satisfies Record<string, readonly SceneItem[]>;
