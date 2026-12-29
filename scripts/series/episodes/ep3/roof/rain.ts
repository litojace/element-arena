/**
 * Steady rain: streaks at three depths and small rings where drops land. All
 * worked out from the time alone, so that any frame can be drawn by itself.
 */
import { hash01 } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { lands, type Lens } from "../../ep2/kitchen/lens";
import { OPEN_FLOOR } from "../roof-map";

/** Far rain is fine and slow, near rain long, fast and rare. */
const LAYERS = [
  { drops: 210, long: 34, wide: 1, speed: 1300, shows: 0.2 },
  { drops: 95, long: 74, wide: 1.7, speed: 2300, shows: 0.22 },
  { drops: 22, long: 170, wide: 2.8, speed: 3900, shows: 0.15 },
] as const;
/** How far a drop drifts to the left for each pixel it falls. */
const SLANT = 0.12;
const RINGS = 70,
  RING_LASTS = 0.42;

/** The falling threads alone, for a picture without the roof's floor. */
export function drawThreads(
  c: CanvasRenderingContext2D,
  t: number,
  amount: number,
) {
  if (amount <= 0) return;
  c.save();
  c.lineCap = "round";
  LAYERS.forEach((it, layer) => {
    const span = FRAME.height + it.long * 2;
    c.lineWidth = it.wide;
    c.strokeStyle = `rgba(206,216,255,${it.shows * amount})`;
    c.beginPath();
    for (let i = 0; i < it.drops * amount; i++) {
      const start = hash01(i, layer * 7 + 1) * span,
        fallen = start + t * it.speed * (0.9 + 0.2 * hash01(i, layer + 40)),
        round = Math.floor(fallen / span),
        y = (fallen % span) - it.long,
        x =
          hash01(i + round * 977, layer * 7 + 2) * (FRAME.width + 240) -
          y * SLANT;
      c.moveTo(x, y);
      c.lineTo(x - it.long * SLANT, y + it.long);
    }
    c.stroke();
  });
  c.restore();
}
export function drawRain(
  c: CanvasRenderingContext2D,
  lens: Lens,
  t: number,
  amount: number,
) {
  if (amount <= 0) return;
  drawThreads(c, t, amount);
  c.save();
  for (let i = 0; i < RINGS * amount; i++) {
    const clock = t / RING_LASTS + hash01(i, 71),
      round = Math.floor(clock),
      k = clock - round;
    const spread = OPEN_FLOOR.x1 - OPEN_FLOOR.x0,
      at = lands(lens, {
        x: OPEN_FLOOR.x0 + hash01(i, round * 3 + 72) * spread,
        y: -1.6 + hash01(i, round * 3 + 73) * 6,
        up: 0,
      });
    if (at.far < 1 || at.x < 0 || at.x > FRAME.width) continue;
    const reach = at.size * 0.075 * k;
    c.strokeStyle = `rgba(214,222,255,${0.42 * (1 - k) * amount})`;
    c.lineWidth = Math.max(0.8, at.size * 0.004);
    c.beginPath();
    c.ellipse(at.x, at.y, reach, reach * 0.24, 0, 0, 7);
    c.stroke();
  }
  c.restore();
}
