import type { G } from "../fx-kits";

/** What a soft heap is made of: its ink, its shaded body, its lit tops. */
export interface FluffTones {
  ink: number;
  shade: number;
  top: number;
}

/**
 * Round heads in one soft heap (foam, down, flour): the ink and the shade of
 * them all first, then their lit tops, so they are one thing and not balls.
 * Fading, the ink goes first, or it would show through and turn it grey.
 */
export function fluff(
  g: G,
  heads: { x: number; y: number; r: number }[],
  tones: FluffTones,
  alpha = 1,
) {
  if (alpha <= 0) return;
  for (const h of heads)
    g.fillStyle(tones.ink, alpha ** 2).fillCircle(h.x, h.y, h.r + 1.4);
  for (const h of heads)
    g.fillStyle(tones.shade, alpha).fillCircle(h.x, h.y, h.r);
  for (const h of heads)
    g.fillStyle(tones.top, alpha).fillCircle(
      h.x - h.r * 0.18,
      h.y - h.r * 0.22,
      h.r * 0.7,
    );
}
