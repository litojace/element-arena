/** In the page: one of the cast on the film's rig, dressed for the lake, from
 *  every side. For draw-on-the-rig.mts. */
import type { CharacterId } from "@arena/shared";
import type { Mouth } from "../../../engine/talking-heads";
import { drawFromEverySide } from "../../../look-page";
import { lakeLooks } from "./film-looks";

export const drawDressed = (who: CharacterId, mouth: Mouth | "own") =>
  drawFromEverySide(who, { looks: lakeLooks(), mouth });
