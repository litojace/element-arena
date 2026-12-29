/** In the page: one of the cast on the film's rig, dressed, from every side.
 *  For draw-on-the-rig.mts. */
import type { Mouth } from "../../../engine/talking-heads";
import { drawFromEverySide } from "../../../look-page";
import type { Who } from "./dressed";
import { filmLooks } from "./film-looks";

export const drawDressed = (who: Who, mouth: Mouth | "own") =>
  drawFromEverySide(who, { looks: filmLooks(), mouth });
