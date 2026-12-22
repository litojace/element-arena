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
  mirrorGarden: [
    far("cypress", -143, 20, 1, "trees"),
    far("cypress", -170, 26, 1.1, "trees"),
    far("crystalBird", 160, 8),
  ],
  // Everyone here walks to be seen: fountains, crystal, the photo spot.
  runway: [
    far("fountain", -182, 12),
    far("photoSpot", 182, 10),
    near("planter", 160, 14),
  ],
  lancersCourt: [far("palm", -176, 20), far("crystalBird", 160, 8)],
  // The long way to the doors.
  longColonnade: [
    far("colonnade", -184, 14),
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
    far("palm", 352, 14),
    far("giltLamp", 420, 6),
  ],
} satisfies Record<string, readonly SceneItem[]>;
