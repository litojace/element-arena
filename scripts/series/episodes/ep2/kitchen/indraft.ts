/** The oven draws its breath: flour that hangs in the air streams into its
 *  mouth from all sides, quicker the nearer it is, and pulls the door along. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { bump, clamp, mix } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";

const WISPS = 34,
  /** How far off they come from, in units, and how long a wisp is. */
  REACH = [0.7, 1.9] as const,
  LONG = 0.16;
/** `k` from 0, the first pull, to 1, the door shut. */
export function drawIndraft(
  c: CanvasRenderingContext2D,
  lens: Lens,
  mouth: Place,
  k: number,
) {
  if (k <= 0 || k >= 1) return;
  const luck = rng(211);
  c.save();
  c.lineCap = "round";
  c.filter = "blur(2px)";
  for (let i = 0; i < WISPS; i++) {
    const way = luck() * 2 * Math.PI,
      from = mix(...REACH, luck()),
      late = luck() * 0.45,
      thick = 0.6 + luck(),
      own = clamp((k - late) / 0.55);
    if (own <= 0 || own >= 1) continue;
    // (Out on our side of the mouth, on a cone that closes on it.)
    const at = (far: number): Place => ({
      x: mouth.x + 0.75 * far,
      y: mouth.y + far * 0.8 * Math.cos(way),
      up: Math.max(0.02, mouth.up + far * 0.62 * Math.sin(way)),
    });
    const far = from * (1 - own ** 2),
      head = lands(lens, at(far)),
      tail = lands(lens, at(far + LONG * (0.5 + 2 * own)));
    const fades = c.createLinearGradient(head.x, head.y, tail.x, tail.y);
    fades.addColorStop(0, "rgba(255,250,242,.8)");
    fades.addColorStop(1, "rgba(255,250,242,0)");
    c.globalAlpha = bump(own, 0, 1);
    c.strokeStyle = fades;
    c.lineWidth = (thick * head.size) / 60;
    c.beginPath();
    c.moveTo(tail.x, tail.y);
    c.lineTo(head.x, head.y);
    c.stroke();
  }
  c.restore();
}
