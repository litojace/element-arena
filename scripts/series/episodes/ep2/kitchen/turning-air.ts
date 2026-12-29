/** Behind something that turns in the air: a few soft streaks of light, each
 *  thinning out the way it came from. Never closed into a ring. */
import { mix } from "../../../engine/time";
import type { Pen } from "./materials";
import { lands, type Lens, type Place } from "./lens";

/** How far out from its middle in units, where its near end is and how long it
 *  is in degrees, and how wide at that end in units. */
const STREAKS = [
  { out: 0.25, behind: 20, long: 74, wide: 0.03 },
  { out: 0.18, behind: 26, long: 48, wide: 0.02 },
  { out: 0.24, behind: 200, long: 52, wide: 0.022 },
] as const;
const STEPS = 22,
  COLOR = "255,233,184";

/** Round `at`, whose far end points up at 0 and is now turned by `turn`
 *  degrees, to the right. */
export function drawTurningAir(
  c: Pen,
  lens: Lens,
  at: Place,
  turn: number,
  seen: number,
) {
  if (seen <= 0) return;
  const { x, y, size } = lands(lens, at),
    way = (degrees: number) => ((degrees - 90) * Math.PI) / 180;
  c.save();
  c.lineCap = "butt";
  for (const { out, behind, long, wide } of STREAKS)
    for (let i = 0; i < STEPS; i++) {
      const k = i / STEPS,
        from = turn - behind - long * k;
      c.strokeStyle = `rgba(${COLOR},${0.75 * seen * (1 - k) ** 1.4})`;
      c.lineWidth = size * mix(wide, wide * 0.15, k);
      c.beginPath();
      c.arc(x, y, out * size, way(from - long / STEPS), way(from));
      c.stroke();
    }
  c.restore();
}
