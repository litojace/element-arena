/** Embers that stay behind somebody whose leap burns: they glow, sink a little
 *  and go out. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { clamp } from "../../../engine/time";
import type { Pen } from "./materials";
import { lands, type Lens, type Place } from "./lens";

const LIVES = 0.5,
  EVERY = 0.012;
/** `at` says where it was at any second, `until` when it lands. */
export function drawEmbers(
  c: Pen,
  lens: Lens,
  t: number,
  {
    at,
    from,
    until,
  }: { at: (t: number) => Place; from: number; until: number },
) {
  const luck = rng(23);
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let born = from; born < Math.min(t, until); born += EVERY) {
    const [aside, high, big] = [luck() - 0.5, luck(), luck()],
      age = (t - born) / LIVES;
    if (age >= 1) continue;
    const place = at(born),
      { x, y, size } = lands(lens, {
        ...place,
        x: place.x + 0.3 * aside,
        up: place.up + 0.1 + 0.4 * high - 0.12 * age,
      }),
      r = size * (0.018 + 0.05 * big) * (1 - 0.6 * age),
      g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,236,150,1)");
    g.addColorStop(0.4, "rgba(255,140,40,.85)");
    g.addColorStop(1, "rgba(255,80,20,0)");
    c.globalAlpha = clamp((1 - age) * 1.4);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  c.restore();
}
