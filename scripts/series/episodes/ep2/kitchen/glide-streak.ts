/** Voltkit's Static Glide: the blue streak that stays for a moment along the
 *  way it came, thickest where it is. */
import { clamp } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";

/** Seconds a piece of it is seen, and how many pieces that is. */
const LIVES = 0.24,
  PIECES = 26;
/** From its edge to its heart: how wide, in units, and what color. */
const LAYERS = [
  [0.52, "rgba(64, 168, 250, .42)"],
  [0.34, "rgba(104, 214, 255, .7)"],
  [0.13, "rgba(244, 253, 255, .95)"],
] as const;
/** `at`: where it was at any second; it glides from `from` until `until`. */
export function drawGlideStreak(
  c: Pen,
  lens: Lens,
  t: number,
  {
    at,
    from,
    until,
  }: { at: (t: number) => Place; from: number; until: number },
) {
  // (It begins behind Voltkit, not over it.)
  const newest = Math.min(t - 0.05, until),
    oldest = Math.max(from, t - LIVES);
  if (newest <= oldest) return;
  const spots = Array.from({ length: PIECES + 1 }, (_, i) => {
    const place = at(newest + (oldest - newest) * (i / PIECES));
    return lands(lens, { ...place, up: place.up + 0.36 });
  });
  c.save();
  // (It thins out as it dies.)
  c.globalAlpha = clamp((newest - oldest) / (0.5 * LIVES));
  for (const [wide, color] of LAYERS) {
    const edge = (side: 1 | -1) =>
      spots.map((spot, i) => {
        const [a, b] = [spots[Math.max(0, i - 1)], spots[i + 1] ?? spot],
          long = Math.hypot(b.x - a.x, b.y - a.y) || 1,
          half = 0.5 * wide * spot.size * (1 - i / PIECES) * side;
        return [
          spot.x - ((b.y - a.y) / long) * half,
          spot.y + ((b.x - a.x) / long) * half,
        ] as const;
      });
    c.fillStyle = color;
    c.beginPath();
    for (const [x, y] of [...edge(1), ...edge(-1).reverse()]) c.lineTo(x, y);
    c.fill();
  }
  c.restore();
}
