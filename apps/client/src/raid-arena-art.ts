import { RULES, type Rect } from "@arena/shared";
import { paintKit } from "./arena-courts";
import type { RaidBossId } from "../../../packages/shared/src/raid-roster";
import { paintRingInlay } from "./raid-ring-pieces";
import { engravedRing } from "./raid-emberwing-terrace";
import { paintConstellationInlay } from "./raid-cloud-deck-pieces";
import { paintAtriumInlay } from "./raid-prismatail-atrium";
import { MODELED_RAID_RECT } from "./court-frame";
import {
  MODELED_ARENAS,
  paintModeledArena,
  paintModeledWorld,
} from "./courts/modeled-raid";
import {
  WORLD,
  finishPainting,
  paintRaidWorld,
  raidWorldPainter,
  type RaidWorldId,
} from "./world-art";

/**
 * The raid courts with their own world. One modeled in Blender is painted from
 * its pictures (courts/modeled-raid.ts), loaded behind the loading screen; any
 * other in code (world-art/), so nothing is downloaded and nothing waits.
 */
export type IllustratedRaidFloor = RaidWorldId;

/** Each boss's arena (Grumblecrag fights in the Coliseum). */
export const RAID_BOSS_ARENA: Record<RaidBossId, IllustratedRaidFloor> = {
  grumblecrag: "raid-coliseum",
  tidewyrm: "lagoon",
  gloomshade: "lantern-yard",
  somnara: "cloud-deck",
  prismatail: "sun-atrium",
  emberwing: "sky-terrace",
  "storm-twins": "conductor-ring",
};
const ARENAS = new Set<string>(Object.values(RAID_BOSS_ARENA));
export const isIllustratedRaidFloor = (
  id: string,
): id is IllustratedRaidFloor => ARENAS.has(id);

/** How far the world round an arena is painted (world px). */
export const raidWorldRect = (id: IllustratedRaidFloor): Rect =>
  MODELED_ARENAS[id]
    ? MODELED_RAID_RECT
    : { x: WORLD.x, y: WORLD.y, w: WORLD.width, h: WORLD.height };
/** The world round an arena, in world coordinates. */
export function paintIllustratedRaidWorld(
  c: CanvasRenderingContext2D,
  id: IllustratedRaidFloor,
) {
  const model = MODELED_ARENAS[id];
  if (model) paintModeledWorld(c, model);
  else paintRaidWorld(c, id, "all");
}
/** The color it ends in: the camera's background past it. */
export const raidWorldEdge = (id: IllustratedRaidFloor) =>
  MODELED_ARENAS[id]?.plain.wall ?? raidWorldPainter(id).edge;

/** An arena's floor painted in code. */
function paintRaidCourt(c: CanvasRenderingContext2D, id: IllustratedRaidFloor) {
  const { width: W, height: H } = RULES;
  paintRaidWorld(c, id, "court");
  // Keep white and cyan warnings readable over a bright floor.
  c.fillStyle = "#0c112317";
  c.fillRect(0, 0, W, H);
  // A little common material grain also stays crisp on dense-screen canvas bakes.
  paintKit.grain(c, 0, 0, W, H, 0.08, 731, [
    [70, 0.3],
    [4, 0.2],
  ]);
}

/** The court's painting, then the gameplay landmarks, in world coordinates. */
export function paintIllustratedRaidFloor(
  c: CanvasRenderingContext2D,
  id: IllustratedRaidFloor,
) {
  const { width: W, height: H } = RULES;
  c.save();
  c.globalAlpha = 1;
  c.globalCompositeOperation = "source-over";
  const model = MODELED_ARENAS[id];
  if (model) paintModeledArena(c, model);
  else paintRaidCourt(c, id);
  const ring = (x: number, y: number, r: number, color: string, width = 2) => {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.stroke();
  };
  if (id === "lagoon") {
    ring(800, 450, 150, "#c2f6ec55");
    ring(800, 450, 230, "#c2f6ec33");
  } else if (id === "lantern-yard") {
    // No board of Grasping Hands here: its straight tiles cut through the
    // slabs as seams. The attack brings its own (raid-gloomshade-art.ts).
    ring(800, 430, 120, "#c8b7ec55");
    ring(800, 430, 150, "#c8b7ec33");
  } else if (id === "sky-terrace") {
    // The ritual circle as a worn bronze inlay in the slabs.
    engravedRing(c, 800, 450, 260);
  } else if (id === "sun-atrium") {
    // Gold rings, glass and the mirrors' tracks (raid-prismatail-atrium.ts).
    paintAtriumInlay(c);
  } else if (id === "conductor-ring") {
    // The same rings at the same radii, inlaid: a riveted copper rail, the
    // live filament, a copper inlay and the etched inner circle.
    paintRingInlay(c);
  } else if (id === "cloud-deck") {
    // The constellation ring around the whale, as a gold inlay with star gems.
    paintConstellationInlay(c);
  }
  // A restrained rim makes the world boundary clear without hiding live warnings.
  c.strokeStyle = "#c7c1b444";
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(18, 18, W - 36, H - 36, 18);
  c.stroke();
  c.restore();
  // Done now, while the arena loads, not during the fight's first frames.
  finishPainting(c);
}
