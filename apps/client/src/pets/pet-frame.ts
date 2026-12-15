/**
 * The room a pet's canvas gives it round its 100-unit art box (the ground at
 * y 92): enough for everything a pet draws, its Mythical rings, moons,
 * entrances and tap moves included, so nothing is cut by the canvas's edge
 * (owner, 15 Dec: "như có một hình chữ nhật limit vậy đó ... chứ ko được
 * unlimited như tướng"). One square, in the art's units, for every canvas
 * that draws a pet alone (the Lobby's, the Shop's and Pets stage's); the
 * Plaza and a fight draw into their whole scene and are never cut.
 * `tests/unit/pet-frame.test.ts` holds every Mythical's sprites inside it.
 */
export const PET_FX_FRAME = { x: -55, y: -80, size: 210 } as const;

/** The art box's ground line, in the art's units. */
const GROUND = 92;

/**
 * The frame as CSS custom properties, set on a pet's canvas so its CSS box
 * and its drawing share one source (the numbers live here only):
 * `--pet-fx-size` its side per art box, `--pet-fx-left` and `--pet-fx-top`
 * how far its corner lies outside the art box's, `--pet-fx-mid` and
 * `--pet-fx-ground` the art box's middle and ground from its corner, each
 * in art boxes.
 */
export function petFrameVars(el: HTMLElement) {
  const { x, y, size } = PET_FX_FRAME;
  el.style.setProperty("--pet-fx-size", String(size / 100));
  el.style.setProperty("--pet-fx-left", String(-x / 100));
  el.style.setProperty("--pet-fx-top", String(-y / 100));
  el.style.setProperty("--pet-fx-mid", String((50 - x) / 100));
  el.style.setProperty("--pet-fx-ground", String((GROUND - y) / 100));
}
