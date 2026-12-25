import { mixColour } from "../../animation/colour-cycle";
import type { G } from "../../fx-kits";
import type { WingLook } from "../../ultimate-fx/moth-wings";

/** The tones of what Lumoth makes: its own colour, dark-edged, lit with gold. */
const GOLD = 0xffd35a,
  WHITE = 0xffffff;
export const mothLook = (color: number): WingLook => ({
  ink: mixColour(color, 0x07261f, 0.86),
  wing: color,
  light: WHITE,
  gold: GOLD,
});

/**
 * An eyespot that opens like an eye: a dark lid line, the gold ring, the
 * pupil and its shine. `open` 0 is shut, 1 is round.
 */
export function eyespot(
  g: G,
  x: number,
  y: number,
  r: number,
  open: number,
  look: WingLook,
  alpha: number,
) {
  if (alpha <= 0 || r <= 0) return;
  const tall = Math.max(0.08, open);
  for (const [k, tone] of [
    [1.18, look.ink],
    [1, look.light],
    [0.8, look.gold],
    [0.5, look.ink],
  ])
    g.fillStyle(tone, alpha).fillEllipse(x, y, 2 * r * k, 2 * r * k * tall, 28);
  if (open > 0.4)
    g.fillStyle(look.light, alpha).fillCircle(
      x - r * 0.18,
      y - r * 0.2,
      r * 0.17,
    );
}
