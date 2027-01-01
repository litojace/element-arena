/** Voltkit's Static Glide: the blue streak that stays for a moment along the
 *  way it came, thickest where it is. */
import { clamp, ease } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";
import type { Pen } from "./materials";

/** Seconds a piece of it is seen, and how many pieces that is. */
const LIVES = 0.24,
  PIECES = 26;
/** From its edge to its heart: how wide, in units, what color, and how soft
 *  its edge is, in units. */
const LAYERS = [
  [0.4, "rgba(64, 168, 250, .4)", 0.06],
  [0.24, "rgba(104, 214, 255, .7)", 0.03],
  [0.08, "rgba(244, 253, 255, .95)", 0.008],
] as const;
/** Once it stands, the streak is gone in so many seconds; and it always begins
 *  so long behind it, not over it. */
const GOES = 0.14,
  BEHIND = 0.08;
/** How thick it is, `k` of the way back: it swells out of a tip behind Voltkit
 *  and runs out into another. */
const taper = (k: number) => ease(k, 0, 0.18) * (1 - k);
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
  const newest = Math.min(t, until) - BEHIND,
    oldest = Math.max(from, t - LIVES);
  if (newest <= oldest) return;
  const spots = Array.from({ length: PIECES + 1 }, (_, i) => {
    const place = at(newest + (oldest - newest) * (i / PIECES));
    return lands(lens, { ...place, up: place.up + 0.36 });
  });
  c.save();
  // (It thins out as it dies.)
  c.globalAlpha =
    clamp((newest - oldest) / (0.5 * LIVES)) *
    (1 - ease(t, until, until + GOES));
  for (const [wide, color, soft] of LAYERS) {
    c.filter = `blur(${soft * spots[0].size}px)`;
    const edge = (side: 1 | -1) =>
      spots.map((spot, i) => {
        const [a, b] = [spots[Math.max(0, i - 1)], spots[i + 1] ?? spot],
          long = Math.hypot(b.x - a.x, b.y - a.y) || 1,
          half = 0.5 * wide * spot.size * taper(i / PIECES) * side;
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
