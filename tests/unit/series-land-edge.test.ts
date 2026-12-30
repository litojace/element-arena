import { describe, expect, it } from "vitest";
import { cameraAt } from "../../scripts/series/engine/camera";
import type { SceneScript } from "../../scripts/series/engine/scene";
import { NINE_IT_IS } from "../../scripts/series/episodes/ep1/nine";
import { ON_THE_ROAD } from "../../scripts/series/episodes/ep1/on-the-road";
import { SECOND_STEP } from "../../scripts/series/episodes/ep1/second-step";
import { SLOTH_TIME } from "../../scripts/series/episodes/ep1/sloth-time";
import { THE_EYE } from "../../scripts/series/episodes/ep1/the-eye";
import { LAND } from "../../scripts/series/places/woods-ground";

const FRAME_WIDE = 1080,
  FPS = 30;

/** Past the painted land there is only black (8e's mends, 1:55). */
describe("no camera looks past the end of the painted land", () => {
  const scenes: SceneScript[] = [
    ...[ON_THE_ROAD, SLOTH_TIME, SECOND_STEP],
    ...[NINE_IT_IS, THE_EYE],
  ];
  it.each(scenes.map((scene) => [scene.name, scene] as const))(
    "%s",
    (_, { camera, seconds }) => {
      for (let frame = 0; frame < seconds * FPS; frame++) {
        const { x, zoom } = cameraAt(frame / FPS, camera),
          half = FRAME_WIDE / zoom / 2;
        expect(x - half, `left at ${frame / FPS}`).toBeGreaterThanOrEqual(
          LAND.from,
        );
        expect(x + half, `right at ${frame / FPS}`).toBeLessThanOrEqual(
          LAND.from + LAND.wide,
        );
      }
    },
  );
});
