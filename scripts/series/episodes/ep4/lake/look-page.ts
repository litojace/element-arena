/** In the page: one empty view of the lake. For look.mts. */
import { FRAME } from "../../../engine/camera";
import { createLighting } from "../../../engine/light";
import { newCanvas } from "../../../engine/paint";
import { panned } from "../../ep2/kitchen/lens";
import { createLake } from "./lake";
import { VIEWS } from "./views";

export const viewNames = () => VIEWS.map(({ name }) => name);
export function drawView(name: string) {
  const view = VIEWS.find((it) => it.name === name);
  if (!view) throw new Error(`No view "${name}": ${viewNames().join(", ")}`);
  const { frames = 1, lens, hour } = view,
    lake = createLake(hour),
    lighting = createLighting(),
    whole = newCanvas(FRAME.width * frames, FRAME.height);
  for (let i = 0; i < frames; i++) {
    const one = newCanvas(FRAME.width, FRAME.height);
    lake.draw(one.c, lighting, panned(lens, i));
    whole.c.drawImage(one.canvas, i * FRAME.width, 0);
  }
  return whole.canvas.toDataURL("image/jpeg", 0.93);
}
