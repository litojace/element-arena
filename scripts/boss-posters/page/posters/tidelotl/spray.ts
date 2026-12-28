// What the wind tears off a wave's crest (canvas): fine mist drawn out the way
// it blows, and a few drops, each long along its own path. No line of its own.
import type { See, Vec } from "../../poster";

const random = (seed: number) => {
  const v = Math.sin(seed * 91.7) * 43758.5453;
  return v - Math.floor(v);
};
export interface Spray {
  /** The crest it comes off, from end to end. */
  crest: [Vec, Vec];
  /** Which way it blows, and how far it gets. */
  wind: Vec;
  mist: number;
  drops: number;
}
const WHITE = "240, 254, 252";
const FLECK = `rgba(${WHITE}, 0.92)`;
/** Out of focus: no edge of its own. */
function mistOf(c: CanvasRenderingContext2D, long: number) {
  const soft = c.createRadialGradient(0, 0, 0, 0, 0, long);
  soft.addColorStop(0, `rgba(${WHITE}, 0.75)`);
  soft.addColorStop(1, `rgba(${WHITE}, 0)`);
  return soft;
}
/** A drop large enough to see into: lit from above, the sea's blue in its body. */
function water(c: CanvasRenderingContext2D, long: number) {
  const body = c.createLinearGradient(0, -long, 0, long);
  body.addColorStop(0.1, `rgba(${WHITE}, 1)`);
  body.addColorStop(0.5, "rgba(176, 236, 244, 0.95)");
  body.addColorStop(0.85, "rgba(66, 172, 206, 0.95)");
  body.addColorStop(1, "rgba(150, 226, 236, 0.95)");
  return body;
}
/** How many places of the crest throw drops. */
const BURSTS = 6;
/** An oval lying along a path from one place of the picture to the next. */
function along(
  c: CanvasRenderingContext2D,
  from: { x: number; y: number },
  to: { x: number; y: number },
  thick: number,
  fill: (long: number) => string | CanvasGradient,
) {
  const long = Math.hypot(to.x - from.x, to.y - from.y) / 2;
  c.save();
  c.translate((from.x + to.x) / 2, (from.y + to.y) / 2);
  c.rotate(Math.atan2(to.y - from.y, to.x - from.x));
  c.scale(1, thick / long);
  c.fillStyle = fill(long);
  c.beginPath();
  c.arc(0, 0, long, 0, Math.PI * 2);
  c.fill();
  c.restore();
}
export function spray(
  c: CanvasRenderingContext2D,
  see: See,
  { crest: [a, b], wind, mist, drops }: Spray,
) {
  /** A place `k` of the way along the crest, `out` of the way down the wind. */
  const place = (k: number, out: number, lift: number): Vec => [
    a[0] + (b[0] - a[0]) * k + wind[0] * out,
    a[1] + (b[1] - a[1]) * k + wind[1] * out + lift,
    a[2] + (b[2] - a[2]) * k + wind[2] * out,
  ];
  for (let i = 0; i < mist; i++) {
    const k = random(i),
      lift = 0.9 * (random(i + 0.2) - 0.3),
      start = 0.4 * random(i + 0.4) - 0.2,
      from = see(place(k, start, lift)),
      to = see(place(k, start + 0.4 + 0.6 * random(i + 0.6), lift + 0.25)),
      strong = 0.14 + 0.16 * random(i + 0.8);
    along(c, from, to, from.unit * (0.1 + 0.28 * random(i + 0.5)), (long) => {
      const soft = c.createRadialGradient(0, 0, 0, 0, 0, long);
      soft.addColorStop(0, `rgba(${WHITE}, ${strong})`);
      soft.addColorStop(0.5, `rgba(${WHITE}, ${strong * 0.45})`);
      soft.addColorStop(1, `rgba(${WHITE}, 0)`);
      return soft;
    });
  }
  for (let i = 0; i < drops; i++) {
    // Torn off in bursts, each from one place of the crest and one way.
    const burst = Math.floor(BURSTS * random(i + 40)),
      k = (burst + 0.2 + 0.6 * random(burst + 60)) / BURSTS,
      // A third drip from the curtains instead, before the water's face.
      drips = i % 3 === 0,
      fast = 0.35 + 0.65 * random(i + 40.7),
      steep = 0.9 + 1.5 * random(burst + 60.3) + 1.1 * (random(i + 40.2) - 0.5),
      flown = drips ? 0 : random(i + 40.3) ** 2.4,
      // Many small ones, a few great; the great ones get the least far.
      great = random(i + 40.9) ** 4 * (1 - flown),
      thick = 0.012 + 0.018 * random(i + 40.5) + 0.05 * great,
      start = 0.75 * random(i + 41.4),
      at = (t: number) =>
        drips
          ? place(0.75 * random(i + 41), 0.06, -1.6 - 3.2 * start - t)
          : place(
              k,
              0.9 * fast * t,
              0.55 + 1.7 * fast * steep * t - 2.2 * t * t,
            ),
      from = see(at(flown)),
      to = see(at(flown + 0.03 + 1.1 * thick));
    const blurred = random(i + 41.7) < 0.3;
    along(c, from, to, from.unit * thick * (blurred ? 1.9 : 1), (long) =>
      blurred
        ? mistOf(c, long)
        : thick > 0.026 && !drips
          ? water(c, long)
          : FLECK,
    );
  }
}
