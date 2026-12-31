/**
 * Steady rain: streaks at three depths, before everything, and small rings
 * where drops land, which are the floor's: under all that stands or lies on it
 * (the owner, 30 Dec). All worked out from the time alone, so that any frame
 * can be drawn by itself.
 */
import { hash01 } from "../../../../../apps/client/src/lobby-dens/paint-kit";
import { FRAME } from "../../../engine/camera";
import { lands, type Lens } from "../../ep2/kitchen/lens";
import {
  AIR_CONDITIONERS,
  footprint,
  HOUSE,
  OPEN_FLOOR,
  STAIRS,
  TANK,
  VENT_PIPE,
  type Spot,
} from "../roof-map";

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

/** The falling threads: before all that is in the picture. */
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
/** No drop lands on the floor there: something stands on it. */
const COVERED = [
  ...[HOUSE, STAIRS, ...Object.values(AIR_CONDITIONERS)],
  ...[TANK, VENT_PIPE].map(footprint),
];
export const openToRain = ({ x, y }: Spot) =>
  !COVERED.some((it) => x > it.x0 && x < it.x1 && y > it.back && y < it.front);
/** The rings on the wet floor, before anything is drawn that stands on it. */
export function drawRings(
  c: CanvasRenderingContext2D,
  lens: Lens,
  t: number,
  amount: number,
) {
  if (amount <= 0) return;
  c.save();
  for (let i = 0; i < RINGS * amount; i++) {
    const clock = t / RING_LASTS + hash01(i, 71),
      round = Math.floor(clock),
      k = clock - round;
    const spot = {
      x:
        OPEN_FLOOR.x0 +
        hash01(i, round * 3 + 72) * (OPEN_FLOOR.x1 - OPEN_FLOOR.x0),
      y: -1.6 + hash01(i, round * 3 + 73) * 6,
    };
    if (!openToRain(spot)) continue;
    const at = lands(lens, { ...spot, up: 0 });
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
