// A bubble's skin as it bursts: it tears into arcs that fly apart.
import type { Stage } from "./stage";
import { clamp, easeOut, hash, TAU } from "./motion";

/** How long the skin is seen once it has burst (s). */
const TEARS = 0.34;

export function drawTornFilm(
  { fx }: Stage,
  x: number,
  y: number,
  radius: number,
  age: number,
  look: { arcs: number; width: number; colors: readonly [number, number] },
  seed: number,
) {
  const u = clamp(age / TEARS);
  if (u >= 1) return;
  const r = radius * (1 + 0.55 * easeOut(u));
  for (let i = 0; i < look.arcs; i++) {
    const a = ((i + hash(seed + i * 3) * 0.7) / look.arcs) * TAU,
      long = (TAU / look.arcs) * (0.62 - 0.55 * u);
    fx.solid
      .lineStyle(
        look.width * (1 - 0.6 * u),
        look.colors[i % 3 ? 0 : 1],
        0.95 * (1 - u ** 2),
      )
      .beginPath()
      .arc(x, y, r, a, a + long, false)
      .strokePath();
  }
}
