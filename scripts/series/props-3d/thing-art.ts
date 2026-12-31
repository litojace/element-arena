/** A thing of the library as a picture for a film: in cm, its own middle at
 *  (0, 0). */
import type { Picture } from "../engine/paint";
import { pixelsOf } from "./engine/paint-pixels";
import type { View } from "./engine/view";
import { THINGS, type ThingName } from "./library";

/** `dense` pixels to a cm. */
export function thingArt(name: ThingName, view: View, dense = 10): Picture {
  const { data, wide, tall, ...at } = pixelsOf(THINGS[name], view, dense),
    canvas = document.createElement("canvas");
  canvas.width = wide;
  canvas.height = tall;
  canvas.getContext("2d")!.putImageData(new ImageData(data, wide, tall), 0, 0);
  return { canvas, ...at };
}
