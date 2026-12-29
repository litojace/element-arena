// The last lantern's smoke: one thin thread, straight at first, then curling
// wider as it climbs into the dark.
type Seen = { x: number; y: number; unit: number };
const PALE = "206 192 226",
  WARM = "255 190 120";
/** How high it goes, in the scene's units, and how far it drifts. */
const RISES = 4.2,
  DRIFTS = 0.7;
const STEPS = 140;

export function smoke(c: CanvasRenderingContext2D, { x, y, unit }: Seen) {
  c.save();
  for (const [strand, strong] of [
    [0, 0.26],
    [1, 0.15],
  ] as const)
    for (let i = 0; i <= STEPS; i++) {
      const k = i / STEPS,
        sway = Math.sin(k * 8.5 + strand * 1.3) * 0.3 * k,
        at = {
          x: x + unit * (sway + DRIFTS * k * k),
          y: y - unit * RISES * k * (1 - 0.14 * strand),
        },
        r = unit * (0.035 + 0.17 * k),
        thick = strong * (1 - k) ** 1.1 * Math.min(1, k * 16 + 0.25),
        color = k < 0.12 ? WARM : PALE,
        soft = c.createRadialGradient(at.x, at.y, 0, at.x, at.y, r);
      soft.addColorStop(0, `rgb(${color} / ${thick})`);
      soft.addColorStop(1, `rgb(${color} / 0)`);
      c.fillStyle = soft;
      c.fillRect(at.x - r, at.y - r, r * 2, r * 2);
    }
  c.restore();
}
