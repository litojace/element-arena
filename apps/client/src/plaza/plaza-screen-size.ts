/**
 * What the Plaza's stylesheet knows of the screen, set on its layer when it
 * opens and each time the window changes: `phone` (a short screen), `coarse`
 * (a touch screen) and `--pz-grow`, how far the controls you play with are
 * from a phone's size (0) to the largest tablet's (1), the way a fight's
 * grow (input/control-growth.ts; plaza.css has the sizes).
 */
import { controlShare } from "../input/control-growth";

export function fitPlazaToScreen(layer: HTMLElement) {
  const touch = matchMedia("(pointer: coarse)").matches;
  layer.classList.toggle("phone", innerHeight < 500);
  layer.classList.toggle("coarse", touch);
  layer.style.setProperty(
    "--pz-grow",
    String(touch ? controlShare(innerWidth, innerHeight) : 0),
  );
}
