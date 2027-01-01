/**
 * The lances' light on the Lancer's Court (chapter 5, panel 9), painted by
 * scripts/story-paint at the Vale's frame. The court itself is modeled in
 * scripts/comic-blender/lancers_court.
 *
 * - `lancers-court-lanes`: the prism lances' crossed lanes on its floor.
 */
import { COURT_BOXES } from "../lancers-court-places";
import { lanesOfLight } from "./lancers-court-floor";
import { DEN_SCALE, type ScenePicture, type ScenerySet } from "./scene-picture";

const inBox = (
  { w, h }: { w: number; h: number },
  paint: ScenePicture["paint"],
): ScenePicture => ({ w, h, scale: DEN_SCALE, paint });

export const LANCERS_COURT_SET = {
  id: "lancers-court",
  pictures: {
    "lancers-court-lanes": inBox(COURT_BOXES.lanes, lanesOfLight),
  },
} satisfies ScenerySet;
