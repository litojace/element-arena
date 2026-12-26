/**
 * What the Plaza's stylesheet knows of the screen, set on its layer when it
 * opens and each time the window changes: `phone` (a short screen), `coarse`
 * (a touch screen), how big the controls you play with are and where they
 * stand (`plazaControls`; plaza.css has the sizes and the places).
 */
import {
  controlGrowth,
  controlShare,
  PHONE_CONTROLS,
} from "../input/control-growth";

/**
 * The variables plaza.css places and sizes the controls by. `--pz-grow` is
 * how far they are from a phone's size (0) to the largest tablet's (1).
 * `--pz-inset` and `--pz-lift` are how much further in and higher than a
 * phone's Dash and Jump stand: a fight's own numbers, so on a tablet or an
 * open fold the thumb rests in the same place in both (owner, 25 Dec 2026).
 * A phone and a computer get none of it.
 */
export function plazaControls(touch: boolean, width: number, height: number) {
  const { inset, lift } = touch ? controlGrowth(width, height) : PHONE_CONTROLS;
  return {
    "--pz-grow": String(touch ? controlShare(width, height) : 0),
    "--pz-inset": `${inset}px`,
    "--pz-lift": `${lift}px`,
  };
}

export function fitPlazaToScreen(layer: HTMLElement) {
  const touch = matchMedia("(pointer: coarse)").matches;
  layer.classList.toggle("phone", innerHeight < 500);
  layer.classList.toggle("coarse", touch);
  for (const [name, value] of Object.entries(
    plazaControls(touch, innerWidth, innerHeight),
  ))
    layer.style.setProperty(name, value);
}
