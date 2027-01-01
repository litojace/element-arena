/**
 * The clouds over Candlewax Peaks (chapter 6), soft fog in the hour's own
 * light: one picture an hour, drifting by before each place's far land
 * (modeled in scripts/comic-blender/hearth_skies).
 */
import type { ScenePiece } from "./backdrop";

const clouds = (picture: string): ScenePiece => ({
  picture,
  anchor: "top",
  motion: "drift",
});

export const DUSK_CLOUDS = clouds("peaks-clouds-dusk");
export const NIGHT_CLOUDS = clouds("peaks-clouds-night");
export const DAWN_CLOUDS = clouds("peaks-clouds-dawn");
