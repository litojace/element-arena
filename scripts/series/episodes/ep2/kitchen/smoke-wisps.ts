/** Thin smoke the oven draws back into its mouth once it has blown. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { clamp, ease, mix } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";

type C = CanvasRenderingContext2D;
/** Seconds from the blast; sizes in units. */
const WISPS = {
  ...{ count: 7, seed: 5, from: 0.3, takes: 0.42, late: 0.12 },
  ...{ long: 0.5, half: 0.05, dots: 26, alpha: 0.3 },
} as const;
const wisps = (() => {
  const luck = rng(WISPS.seed);
  return Array.from({ length: WISPS.count }, (_, i) => ({
    side: (i / (WISPS.count - 1) - 0.62) * 1.5,
    up: 0.35 + 0.65 * luck(),
    curls: (luck() - 0.5) * 0.7,
    late: WISPS.late * luck(),
  }));
})();
export const SMOKE_GONE = WISPS.from + WISPS.takes + WISPS.late;

export function drawSmokeWisps(c: C, lens: Lens, mouth: Place, age: number) {
  c.save();
  for (const it of wisps) {
    const k = (age - WISPS.from - it.late) / WISPS.takes;
    if (k <= 0 || k >= 1) continue;
    // Its head is drawn in first, faster and faster; the rest follows.
    for (let i = 0; i < WISPS.dots; i++) {
      const along = i / (WISPS.dots - 1),
        away = clamp(1 - (k * (1 + WISPS.long)) ** 1.8 + WISPS.long * along),
        bend = Math.sin(Math.PI * away),
        { x, y, size } = lands(lens, {
          x: mouth.x + 0.35 * bend,
          y: mouth.y - (it.side * away + it.curls * bend * 0.4),
          up: mouth.up + it.up * away + 0.18 * bend,
        }),
        thin = Math.sin(Math.PI * mix(0.08, 0.92, along)),
        r = WISPS.half * size * (0.5 + 1.1 * away) * (0.4 + thin),
        seen =
          WISPS.alpha *
          thin *
          ease(k, 0, 0.25) *
          clamp(away * 5) *
          (1 - ease(k, 0.8, 1)),
        g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(104,88,88,${seen})`);
      g.addColorStop(1, "rgba(104,88,88,0)");
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
  }
  c.restore();
}
