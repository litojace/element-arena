/** A thing of the library as a picture for a film: in cm, its own middle at
 *  (0, 0). */
import type { Picture } from "../engine/paint";
import { pixelsOf } from "./engine/paint-pixels";
import type { Thing } from "./engine/thing";
import type { View } from "./engine/view";
import { THINGS, type ThingName } from "./library";

/** `dense` pixels to a cm. A thing that is not in the list as it is there (a
 *  door this far open) comes from its own module. */
export function thingArt(
  what: ThingName | Thing,
  view: View,
  dense = 10,
): Picture {
  const { data, wide, tall, ...at } = pixelsOf(
      typeof what === "string" ? THINGS[what] : what,
      view,
      dense,
    ),
    canvas = document.createElement("canvas");
  canvas.width = wide;
  canvas.height = tall;
  canvas.getContext("2d")!.putImageData(new ImageData(data, wide, tall), 0, 0);
  return { canvas, ...at };
}
