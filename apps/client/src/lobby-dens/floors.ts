import type { DenId } from "../../../../packages/shared/src/lobby-dens";
import type { Point } from "./camera";

/**
 * The middle of each den's floor, in drawing units: the middle of the rug,
 * mat or pad the party stands on (its `.den-rug`). The Lobby's camera keeps
 * it under the party's feet (camera.ts denCamera). A new den, or a rug
 * redrawn, says so here: tests/visual/lobby-floor-camera.spec.ts holds each
 * to the drawing.
 */
export const DEN_FLOOR: Record<DenId, Point> = {
  club: { x: 800, y: 610 },
  locker: { x: 800, y: 605 },
  tree: { x: 800, y: 600 },
  dojo: { x: 800, y: 605 },
  beach: { x: 800, y: 601 },
  cabin: { x: 800, y: 600 },
  roof: { x: 800, y: 600 },
  space: { x: 800, y: 600 },
};
