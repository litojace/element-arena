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

/**
 * Low things on the plain in front of the road, well below the stop's
 * stars: every scene has some, so the near ground is never bare.
 */
const foreground = (flip = 1): SceneItem[] => [
  near("bush", -95 * flip, 150, 1.1),
  near("flowers", -30 * flip, 120, 1.4, "flowers"),
  near("flowers", 0, 135, 1.2, "flowers"),
  near("rock", 70 * flip, 165, 1.1),
  near("flowers", 115 * flip, 125, 1.3, "flowers"),
];

const SCENES: Readonly<Record<TrailSceneId, readonly SceneItem[]>> = {
  // Where the road begins: a stand of pines, the blank signpost.
  trailhead: [
    far("pine", -330, 40, 1.05, "pines"),
    far("pine", -270, 14, 1.2, "pines"),
    far("pine", -205, 30, 0.95, "pines"),
    far("signpost", -140, 6),
    near("bush", -170, 10, 1),
    near("rock", -125, 14, 0.8),
    near("flowers", -150, 34),
  ],
  // Terradon asleep: a boulder on the road's far shoulder, east.
  boulder: [
    far("pine", -180, 20, 0.85, "pines"),
    far("pine", -140, 46, 0.85, "pines"),
    far("boulder", 175, 2, 0.52),
    near("rock", 150, 10, 0.8),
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
    far("amber", 195, 30, 0.9),
    near("amber", 135, 10, 0.8),
    near("rock", -150, 10, 0.9),
  ],
  // The Old Columns, flanking the road like an avenue.
  columns: [
    far("column", -185, 14, 0.85, "columns"),
    far("brokenColumn", -125, 6, 0.85, "columns"),
    far("brokenColumn", 125, 6, 0.8, "columns"),
    far("column", 185, 14, 0.85, "columns"),
    near("drum", 150, 12, 0.9),
    near("rock", -150, 12, 0.7),
  ],
  // The Gladiators' Camp: tents along the far shoulder, the dummy, a
  // fence along the near one.
  camp: [
    far("tent", -175, 26, 0.75, "tents"),
    far("tent", -125, 4, 0.8, "tents"),
    far("dummy", 120, 44, 0.85),
    far("tent", 180, 14, 0.8, "tents"),
    near("fence", 150, 6, 0.8),
    near("bush", -150, 14, 0.8),
  ],
  // The canyon path: red walls rise either side of the road, the far one
  // tall and stepped back, the near side only fallen rock.
  canyon: [
    far("cliff", -165, 64, 0.52, "walls"),
    far("cliff", -150, 8, 0.64, "walls"),
    far("cliff", 150, 12, 0.62, "walls"),
    far("cliff", 170, 72, 0.5, "walls"),
    near("rock", -150, 10, 1, "scree"),
    near("scree", -120, 26, 1, "scree"),
    near("rock", 140, 12, 0.85, "scree"),
    near("scree", 175, 30, 1, "scree"),
  ],
  // The Coliseum Gate: its wall west, the one pillar with the ring east.
  gate: [
    far("gateWall", -180, 10, 0.62),
    far("ringPillar", 150, 8, 0.85),
    near("rock", 150, 12, 0.8),
    near("bush", -150, 12, 0.85),
  ],
  // The Keeper's lair: the Coliseum standing behind the stop at the
  // road's end, its gate straight above it; pines past it to the east.
  coliseum: [
    far("coliseum", 0, 120, 1.38),
    far("pine", 330, 40, 1, "pines"),
    far("pine", 400, 20, 1.15, "pines"),
    far("pine", 470, 50, 0.9, "pines"),
    near("rock", -150, 14, 0.9),
    near("rock", 175, 12, 0.8),
  ],
  meadow: [far("pine", -160, 20, 0.9), near("bush", 150, 12, 0.9)],
};

/** Each scene's items, its foreground scatter included (mirrored in turn). */
export const SCENE_SPECS: Readonly<Record<TrailSceneId, readonly SceneItem[]>> =
  Object.fromEntries(
    Object.entries(SCENES).map(([id, items], i) => [
      id,
      [...items, ...foreground(i % 2 ? -1 : 1)],
    ]),
  ) as unknown as Record<TrailSceneId, readonly SceneItem[]>;
