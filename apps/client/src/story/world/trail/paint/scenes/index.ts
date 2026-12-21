/**
 * Every trail scene's painter, by its id (trail-scenes.ts names which
 * stop sits in which). A new place adds its painter here.
 */
import type { TrailSceneId } from "../../trail-scenes";
import { camp } from "./camp-scene";
import { canyon, dig } from "./rock-scenes";
import type { ScenePainter } from "./scene-kit";
import { coliseumScene, columns, gate } from "./stone-scenes";
import { boulder, meadow, trailhead, village } from "./vale-scenes";

export const SCENE_PAINTERS: Readonly<Record<TrailSceneId, ScenePainter>> = {
  trailhead,
  boulder,
  village,
  dig,
  columns,
  camp,
  canyon,
  gate,
  coliseum: coliseumScene,
  meadow,
};
