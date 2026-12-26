/**
 * What each trail scene is made of and where it stands, as data (owner, 21
 * Dec: "thiết kế cảnh vật men theo con đường"): every item is laid along
 * the road, on its far shoulder (above it on the picture, where tall
 * things stand) or its near one (below it, kept low so it never hides the
 * road or a stop), set back from its edge, at an offset along the road
 * from its stop. trail-placement.ts turns these into places on the road's
 * own curve, sized by depth, so a scene follows the road wherever its stop
 * lands.
 *
 * Items of one `group` (a camp's tents, a stand of pines, a scree) may
 * overlap a little, nearer in front; anything else keeps clear.
 */
import type { TrailSceneId } from "../trail-scenes";
import type { PropKind } from "./trail-props";

export interface SceneItem {
  kind: PropKind;
  /** Along the road from the stop, in painting units (+ is east). */
  along: number;
  side: "far" | "near";
  /** How far back from the road's edge, at the picture's foot's scale. */
  setback: number;
  /** Its size against the kind's own (trail-props.ts). */
  size?: number;
  /** Items of one group may overlap a little. */
  group?: string;
  /** Faces west (left) instead of east. */
  flip?: boolean;
}

const near = (
  kind: PropKind,
  along: number,
  setback = 8,
  size = 1,
  group?: string,
): SceneItem => ({ kind, along, side: "near", setback, size, group });
const far = (
  kind: PropKind,
  along: number,
  setback = 10,
  size = 1,
  group?: string,
): SceneItem => ({ kind, along, side: "far", setback, size, group });

/** Each scene's items. */
export const SCENE_SPECS: Readonly<Record<TrailSceneId, readonly SceneItem[]>> =
  {
    // Where the road begins: a stand of pines, the blank signpost.
    trailhead: [
      far("pine", -345, 40, 1.05, "pines"),
      far("pine", -265, 14, 1.2, "pines"),
      far("pine", -190, 34, 0.95, "pines"),
      far("signpost", -140, 6),
      near("bush", -170, 10, 1),
      near("rock", -125, 14, 0.8),
      near("flowers", -150, 34),
    ],
    // Terradon asleep: a boulder on the road's far shoulder, east.
    boulder: [
      far("pine", -180, 20, 0.85, "pines"),
      far("pine", -140, 120, 0.8, "pines"),
      far("boulder", 170, 2, 0.55),
      near("rock", 205, 12, 0.7),
      near("bush", -150, 12, 0.9),
    ],
    // Pillarfoot: cottages behind the road, the well, the windmill back.
    village: [
      far("windmill", -150, 70, 1),
      far("cottage", -150, 6, 0.85),
      far("cottage", 150, 10, 0.9),
      near("well", 140, 8, 0.75),
      near("sheep", -150, 16, 1),
    ],
    // The Amber Dig: the tunnel in its hill west, the cart out east.
    dig: [
      far("tunnel", -180, 8, 0.6),
      far("cart", 150, 6, 1),
      near("amber", 135, 10, 0.8),
      near("rock", -150, 10, 0.9),
    ],
    // The Old Columns, flanking the road like an avenue.
    columns: [
      far("column", -215, 14, 0.85, "columns"),
      far("brokenColumn", -155, 6, 0.85, "columns"),
      far("brokenColumn", 125, 6, 0.8, "columns"),
      far("column", 185, 14, 0.85, "columns"),
      near("drum", 150, 12, 0.9),
      near("rock", -150, 12, 0.7),
    ],
    // The Gladiators' Camp: tents along the far shoulder, the dummy, a
    // fence along the near one.
    camp: [
      far("tent", -195, 95, 0.7, "tents"),
      far("tent", -165, 4, 0.75, "tents"),
      far("dummy", 128, 0, 0.8),
      far("tent", 200, 36, 0.75, "tents"),
      near("fence", 150, 6, 0.8),
      near("bush", -150, 14, 0.8),
    ],
    // The canyon path: red walls on the far shoulder either side of the
    // stop, the near side only fallen rock.
    canyon: [
      far("cliff", -150, 8, 0.64, "walls"),
      far("cliff", 150, 12, 0.62, "walls"),
      near("rock", -150, 10, 1, "scree"),
      near("scree", -120, 26, 1, "scree"),
      near("rock", 140, 12, 0.85, "scree"),
      near("scree", 175, 30, 1, "scree"),
    ],
    // The Coliseum Gate: pines west, a pair of banner posts east flying
    // the Coliseum's colours (props/banner-post.ts).
    gate: [
      far("pine", -185, 20, 0.85, "pines"),
      far("pine", -130, 70, 0.75, "pines"),
      far("bannerPost", 135, 6, 0.85, "banners"),
      far("bannerPost", 200, 24, 0.85, "banners"),
      near("rock", 150, 12, 0.8),
      near("bush", -150, 12, 0.85),
    ],
    // The Keeper's lair: the Coliseum standing behind the stop at the
    // road's end, the road running onto its apron and on to the gate east of
    // the stop (props/coliseum.ts); pines past it to the east.
    coliseum: [
      far("coliseum", 0, 30, 1.05),
      far("pine", 330, 40, 1, "pines"),
      far("pine", 400, 20, 1.15, "pines"),
      far("pine", 470, 50, 0.9, "pines"),
    ],
    meadow: [far("pine", -160, 20, 0.9), near("bush", 150, 12, 0.9)],
  };
