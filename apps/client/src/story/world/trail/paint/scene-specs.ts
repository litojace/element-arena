/**
 * Every trail scene's items, from each place's own scenes.ts
 * (scene-item.ts says how an item is laid along the road).
 */
import type { TrailSceneId } from "../trail-scenes";
import { HEIGHTS_SCENES } from "./heights/scenes";
import { PROMENADE_SCENES } from "./promenade/scenes";
import type { SceneItem } from "./scene-item";
import { VALE_SCENES } from "./vale/scenes";

export const SCENE_SPECS: Readonly<Record<TrailSceneId, readonly SceneItem[]>> =
  { ...VALE_SCENES, ...HEIGHTS_SCENES, ...PROMENADE_SCENES };
