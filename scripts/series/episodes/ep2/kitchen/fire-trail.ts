/**
 * The fire behind something that burns as it flies, along its real way through
 * the room: it is where that was over the last moments, each bit through the
 * camera by itself, so that it comes broad toward us when the thing leaves us
 * and short when it falls away. Each bit rises and wavers where it was left.
 */
import { clamp, ease, mix } from "../../../engine/time";
import { cloudTile, paintHeat, patchRound } from "./heat";
import { lands, type Lens, type Place } from "./lens";

/** Seconds a bit burns; how many bits; half as wide as the fire is at its
 *  thickest, and how fast it rises, in units; the steps its heat goes in, as
 *  the game paints it. */
export const TRAIL = {
  ...{ lasts: 0.32, bits: 28, half: 0.15, rises: 0.5, tones: 5 },
} as const;
const cloud = cloudTile(83);

/** Heat in steps with soft edges. */
function inTones(heat: number) {
  const at = heat * TRAIL.tones,
    step = Math.floor(at);
  return mix(heat, (step + ease(at - step, 0.35, 0.65)) / TRAIL.tones, 0.7);
}

export interface TrailLook {
  /** Where it was so many seconds ago. */
  was: (ago: number) => Place;
  /** Seconds it has been flying. */
  since: number;
  t: number;
  /** Only what is so much nearer to us than the thing, in units. */
  nearer?: number;
}
/** Painted in the picture's own pixels, and where its corner is. */
export function paintFireTrail(
  lens: Lens,
  { was, since, t, nearer }: TrailLook,
) {
  const long = Math.min(TRAIL.lasts, since),
    here = lands(lens, was(0)),
    bits = Array.from({ length: TRAIL.bits }, (_, i) => {
      const ago = (long * i) / (TRAIL.bits - 1),
        // (Drawn out to a point however short it is yet.)
        u = i / (TRAIL.bits - 1),
        place = was(ago),
        { x, y, size, far } = lands(lens, {
          ...place,
          up: place.up + TRAIL.rises * ago,
        }),
        sways = 0.09 * u * (cloud(40 + (t - ago) * 150, t * 60) - 0.5) * 2;
      return {
        ...{ u, far, x: x + sways * size, y: y - 0.4 * sways * size },
        r: size * TRAIL.half * mix(0.86, 1, ease(u, 0, 0.15)) * (1 - u) ** 0.85,
      };
    }).filter(({ far }) => !nearer || here.far - far > nearer);
  if (bits.length < 2) return undefined;
  const patch = patchRound(bits, here.size * 0.05 + 3),
    foot = bits[bits.length - 1],
    [wayX, wayY] = [foot.x - bits[0].x, foot.y - bits[0].y],
    far = Math.hypot(wayX, wayY) || 1,
    // Clouds as large beside the fire wherever it is, longer along its way.
    grain = 26 / Math.max(...bits.map(({ r }) => r)),
    canvas = paintHeat(patch, (px, py) => {
      let [best, u, r] = [-1e9, 0, 1];
      for (let i = 1; i < bits.length; i++) {
        const [a, b] = [bits[i - 1], bits[i]],
          [bx, by] = [b.x - a.x, b.y - a.y],
          along = clamp(
            ((px - a.x) * bx + (py - a.y) * by) / (bx * bx + by * by || 1),
          ),
          half = mix(a.r, b.r, along),
          deep =
            1 -
            Math.hypot(px - a.x - bx * along, py - a.y - by * along) /
              (half || 1);
        if (deep <= best) continue;
        best = deep;
        u = mix(a.u, b.u, along);
        r = half;
      }
      if (best < -0.4) return undefined;
      // (They stay where they are in the picture: the thing flies out of them.)
      const down = ((px * wayX + py * wayY) / far) * grain * 0.34 - t * 60,
        over = ((py * wayX - px * wayY) / far) * grain,
        broad = cloud(down, over),
        fine = cloud(down * 2.1 + 90, over * 2 + t * 95),
        burns =
          best +
          2.2 * (broad - 0.5) * (0.3 + u) +
          1.1 * (fine - 0.5) * (0.35 + u) -
          0.5 * u * u;
      if (burns <= 0) return undefined;
      return {
        heat: inTones(
          0.1 +
            1.02 * Math.min(1, burns * 1.05) ** 0.8 * (1 - 0.55 * u) +
            0.5 * (fine - 0.5) * Math.min(1, burns * 2),
        ),
        seen: clamp((burns * r) / 2.2) * (1 - ease(u, 0.9, 1)),
      };
    });
  return { canvas, patch };
}
