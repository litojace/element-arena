/**
 * What each of Stonewool Vale's trail scenes is made of (scene-item.ts says
 * how an item is laid along the road).
 */
import { far, near, type SceneItem } from "../scene-item";

/** Each of the Vale's scenes' items. */
export const VALE_SCENES = {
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
  // the Coliseum's colours (banner-post.ts).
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
  // the stop (coliseum.ts); pines past it to the east.
  coliseum: [
    far("coliseum", 0, 30, 1.05),
    far("pine", 330, 40, 1, "pines"),
    far("pine", 400, 20, 1.15, "pines"),
    far("pine", 470, 50, 0.9, "pines"),
  ],
  meadow: [far("pine", -160, 20, 0.9), near("bush", 150, 12, 0.9)],
} satisfies Record<string, readonly SceneItem[]>;
