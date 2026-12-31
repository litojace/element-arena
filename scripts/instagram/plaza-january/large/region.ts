/** The part of the Plaza both films show, painted with more pixels. */
import { BAKED } from "../patches";
import { OUT } from "../view";

export const REGION = {
  x0: 640,
  y0: -120,
  x1: 1720,
  y1: 1080,
  scale: BAKED,
};
export const LARGE = `${OUT}/large`;
export const GROUND = "ground.png";
/** Which file is which sprite, by its GFX key. */
export const INDEX = "index.json";
