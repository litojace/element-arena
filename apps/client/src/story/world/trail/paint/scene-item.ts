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
  /** Stands between two stops, as its kind may (trail-props.ts). */
  between?: boolean;
}

/** An item on the road's near shoulder. */
export const near = (
  kind: PropKind,
  along: number,
  setback = 8,
  size = 1,
  group?: string,
): SceneItem => ({ kind, along, side: "near", setback, size, group });
/** An item on its far shoulder. */
export const far = (
  kind: PropKind,
  along: number,
  setback = 10,
  size = 1,
  group?: string,
): SceneItem => ({ kind, along, side: "far", setback, size, group });
