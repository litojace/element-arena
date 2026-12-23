/**
 * Every trail scene's items, from each place's own scenes.ts
 * (scene-item.ts says how an item is laid along the road).
 */
import type { TrailSceneId } from "../trail-scenes";
import { GARDENS_SCENES } from "./gardens/scenes";
import { HEIGHTS_SCENES } from "./heights/scenes";
import type { SceneItem } from "./scene-item";
import { ROOTS_SCENES } from "./roots/scenes";
import { SHALLOWS_SCENES } from "./shallows/scenes";
import { VALE_SCENES } from "./vale/scenes";

export const SCENE_SPECS: Readonly<Record<TrailSceneId, readonly SceneItem[]>> =
  {
    ...VALE_SCENES,
    ...SHALLOWS_SCENES,
    ...GARDENS_SCENES,
    ...HEIGHTS_SCENES,
    ...ROOTS_SCENES,
  };
