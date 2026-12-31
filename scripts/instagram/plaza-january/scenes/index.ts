/** The Reels' scenes, by name. */
import type { Scene } from "../scene";
import { lights } from "./lights";
import { photo } from "./photo";

export const SCENES: Record<string, Scene> = { lights, photo };
