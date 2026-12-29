/** In the page: the empty roof as pictures. For draw-roof.mts. */
import { FRAME } from "../../../engine/camera";
import { loadFonts, type FontUrls } from "../../../engine/fonts";
import { createLighting } from "../../../engine/light";
import { newCanvas } from "../../../engine/paint";
import { panned } from "../../ep2/kitchen/lens";
import { drawMarks } from "./marks";
import { drawRain } from "./rain";
import { createRoof } from "./roof";
import { VIEWS } from "./views";

/** A moment in the rain; any will do. */
const MOMENT = 3.2;

/** The named views, or all of them. */
export async function drawEmptyRoof(fonts: FontUrls, names: readonly string[]) {
  await loadFonts(fonts);
  const asked = VIEWS.filter(
    ({ name }) => !names.length || names.includes(name),
  );
  if (!asked.length)
    throw new Error(`Roof: no view called ${names.join(", ")}`);
  const roof = createRoof(),
    lighting = createLighting();
  return asked.map(({ name, lens, state, frames = 1, marked }) => {
    const whole = newCanvas(FRAME.width * frames, FRAME.height);
    for (let i = 0; i < frames; i++) {
      const { canvas, c } = newCanvas(FRAME.width, FRAME.height),
        from = panned(lens, i);
      roof.draw(c, lighting, from, state);
      drawRain(c, from, MOMENT, state.night.rain);
      if (marked) drawMarks(c, from);
      whole.c.drawImage(canvas, i * FRAME.width, 0);
    }
    return { name, url: whole.canvas.toDataURL("image/jpeg", 0.93) };
  });
}
