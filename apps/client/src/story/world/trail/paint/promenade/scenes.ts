/**
 * What each of Prism Promenade's trail scenes is made of (scene-item.ts
 * says how an item is laid along the road). The places are the region's own
 * (docs/story/chapter-5.md on claude/story-design, section 2), in the order
 * its stages cross it, from the West Arch to the Sun Atrium.
 */
import { far, near, type SceneItem } from "../scene-item";

/** Facing the other way. */
const turned = (item: SceneItem): SceneItem => ({ ...item, flip: true });

export const PROMENADE_SCENES = {
  // The way in: the arch over the road, and the town's first palms.
  westArch: [
    near("westGate", -330, 14),
    far("palm", -205, 22),
    far("cypress", 146, 30, 1, "trees"),
    far("cypress", 178, 38, 0.9, "trees"),
    near("planter", -165, 14),
  ],
  // The free sunglasses, and the lamp Lumoth can't pass.
  sunStall: [
    far("sunStall", -180, 12),
    far("giltLamp", 144, 6),
    near("planter", 160, 14),
  ],
  // Eight glasshouses, every curtain shut; Madame Sunny's is the last.
  glasshouseRow: [
    far("peachGlasshouse", -214, 30),
    turned(far("butterGlasshouse", 214, 30)),
    near("planter", -160, 14),
  ],
  // Gilt mirrors on posts among clipped trees.
  mirrorGarden: [
    far("mirror", -164, 12),
    far("topiary", 150, 12, 1, "mirrors"),
    turned(far("mirror", 182, 20, 1, "mirrors")),
    near("planter", -160, 14),
  ],
  // Everyone here walks to be seen: the photo spot, a fountain.
  runway: [
    far("photoSpot", -181, 10),
    far("fountain", 181, 12),
    near("planter", 160, 14),
  ],
  // The marble floor under the lawn, a lance at each corner of its rail.
  lancersCourt: [far("lancersCourt", -181, 12), near("planter", -160, 14)],
  // The long way to the doors.
  longColonnade: [
    far("colonnade", -251, 14),
    far("giltLamp", 144, 6),
    near("planter", 160, 14),
  ],
  trinkets: [
    far("lilacGlasshouse", -228, 30),
    far("giltLamp", 144, 6),
    near("planter", -160, 14),
  ],
  // The Sun Atrium, its doors ajar.
  sunAtrium: [
    far("sunAtrium", 0, 34),
    near("planter", -176, 18),
    near("planter", 176, 18),
    turned(far("crystalBird", 318, 12)),
    turned(far("palm", 408, 20)),
    far("giltLamp", 470, 6),
  ],
} satisfies Record<string, readonly SceneItem[]>;
