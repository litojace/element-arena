/*
 * How strong the still things' cast shade lies on the Plaza's ground
 * (docs/plaza-paint.md, "Shadows"). The cast shade is its own painted
 * picture, laid over the ground canvas when the ground is put together
 * (plaza-painted.ts paintGround). It follows the sun: full by day, gone at
 * night (no sun casts it; docs/scenery-style.md part 3), while the contact
 * shade where each thing meets the ground stays baked in the ground.
 *
 * It fades over minutes as the device's clock turns, never as a switch: its
 * strength moves in small steps (STEP), and the ground is put together
 * again at most once a minute (EVERY_MS). A jump in the time of day you ask
 * for (the clock's tap) lands at once, as the rest of the light does.
 */

/** The strength's steps: 1/40 of full, about 2.5% each. */
const STEP = 1 / 40;
/** The ground is put together again at most this often for the fade. */
export const EVERY_MS = 60_000;
/** A change this big is a jump (the clock's tap), not the clock turning. */
const JUMP = 0.25;

/** The cast shade's strength for how far into the night it is (0 day, 1 night). */
export const castAlpha = (night: number) =>
  Math.round(Math.max(0, Math.min(1, 1 - night)) / STEP) * STEP;

/**
 * Whether to put the ground together again now: the strength has moved a
 * step, and a minute has gone since the last time, or it jumped.
 */
export function castShadeDue(
  painted: number,
  wanted: number,
  paintedAt: number,
  now: number,
) {
  if (wanted === painted) return false;
  return Math.abs(wanted - painted) >= JUMP || now - paintedAt >= EVERY_MS;
}

/**
 * The ground's cast shade as laid, for one scene: `lay()` puts the ground
 * together at the strength `night()` asks for (`paint(strength)`), and
 * `tick(now)` each frame does it again when castShadeDue says so.
 */
export function castShadeLayer(
  night: () => number,
  paint: (strength: number) => void,
) {
  let laid = 1,
    laidAt = 0;
  const lay = () => {
    laid = castAlpha(night());
    laidAt = performance.now();
    paint(laid);
  };
  return {
    lay,
    tick(now: number) {
      if (castShadeDue(laid, castAlpha(night()), laidAt, now)) lay();
    },
  };
}
