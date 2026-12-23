/**
 * What each of Dozy Heights' trail scenes is made of (scene-item.ts says
 * how an item is laid along the road). The places are the region's own
 * (docs/story/chapter-4.md on claude/story-design, "The region"), in the
 * order its stages cross it, from the airship's dock up to the Nest. Each
 * stands on a floating stone (stones.ts): its things keep to the turf.
 */
import { far, near, type SceneItem } from "../scene-item";

/** Facing the other way. */
const turned = (item: SceneItem): SceneItem => ({ ...item, flip: true });
/** In the gap between two scenes: beside its house, never behind it. */
const inGap = (item: SceneItem): SceneItem => ({ ...item, between: true });

export const HEIGHTS_SCENES = {
  // The dock: Skye's airship moored off it to two posts on its far edge
  // (moorings.ts), the first pillow roof.
  airDock: [
    far("airship", -345, 40, 0.95),
    far("bollard", -398, -8, 1, "moorings"),
    far("bollard", -292, -8, 1, "moorings"),
    far("barrel", -205, -12),
    far("barrel", -178, -10, 0.85, "cargo"),
    far("roseHouse", 182, 8, 1, "houses"),
    near("coil", -160, -4),
    near("crystals", 150, 12, 0.8),
  ],
  // The street: round houses, everyone asleep mid-errand.
  pillowPort: [
    far("mintHouse", -182, 6, 1, "houses"),
    // One tree for this house and the dock's, between the two, clear of
    // the nightcap on the dock's chimney.
    inGap(far("puffTree", -246, 80, 0.56)),
    far("puffTree", 134, 14, 0.9),
    // Set down on the way home, and slept on the spot.
    near("barrel", -164, 14, 1.15),
  ],
  // A stone between two bridges; Auralynx's perch and its cairn.
  bridgeStone: [
    far("puffTree", -128, 10, 0.8),
    far("perch", 252, 52, 1.1),
    turned(far("streetLamp", 142, 8, 0.95)),
    near("crystals", -142, 12, 0.9),
  ],
  // Sheep clouds asleep, every face showing. East of the stop the comic
  // "Wide Awake" sits on the road (its ring as big as a stop's), where you
  // come out of Lotus' dream: the pond it dreamt lies before it, the
  // flock and the shepherd's crook on its fence behind, all clear of its ring.
  sheepField: [
    far("cloudSheep", -138, 38, 0.75),
    turned(far("cloudSheep", 188, 34, 0.95, "flock")),
    far("pasture", 188, 71, 0.76, "flock"),
    near("pond", 181, 76),
  ],
  // The five dreams that blew over the edge float over the bridge east of
  // it, where the comic about bringing them back is read.
  shepherds: [
    far("lilacHouse", -182, 8, 1),
    inGap(far("puffTree", -246, 76, 0.62)),
    turned(far("streetLamp", 142, 8, 0.95)),
    near("crystals", 146, 12, 0.8),
    far("lostDreams", 252, 46),
  ],
  // The dome and its telescope.
  observatory: [
    far("streetLamp", -146, 8, 0.95),
    far("observatory", 182, 8, 1),
    near("crystals", 146, 12, 0.85),
  ],
  starGarden: [
    far("puffTree", -200, 14, 1, "trees"),
    far("starGlobe", -154, 10, 1),
    far("streetLamp", 142, 8, 0.95),
    near("crystals", -146, 12, 0.8),
  ],
  // The mortar on the grass where the way up starts.
  nestFoot: [
    turned(far("streetLamp", -142, 8, 0.95)),
    far("mortar", 160, 10, 1.1, "yard"),
    far("puffTree", 206, 40, 0.8, "yard"),
    near("pillows", 139, 34, 0.6),
  ],
  // The nest itself, cushions fallen from it on the turf.
  cloudNest: [
    far("nest", 0, 30, 0.95),
    near("pillows", -136, 34, 0.6),
    near("pillows", 182, 30, 0.8),
    far("puffTree", 318, 2, 1, "trees"),
    far("puffTree", 372, 18, 0.85, "trees"),
    // The lookout past it, where the last comics are read.
    turned(far("streetLamp", 622, 8, 0.95)),
  ],
} satisfies Record<string, readonly SceneItem[]>;
