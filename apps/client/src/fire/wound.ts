// Fire that winds up round a funnel, one long strip of the painted sheet bent
// to its shape (fire-sheet.ts, "wound").
import type { Fx } from "../fx-engine";
import { STRIP_PAIRS, stripNumbers } from "../battle/fx-strips";
import type { Pt } from "../ultimate-fx/solids";
import { firePicture } from "./fire-sheet";
import { BEATS, WOUND } from "./shapes";
import type { FireTones } from "./tones";

export interface Wound {
  /** Its foot and its top, over the floor (px). */
  low: number;
  high: number;
  /** Its middle at a height, and half its width there without its licks. */
  middle: (h: number) => Pt;
  half: (h: number) => number;
  /** Over so much from its foot (px) it comes to its full strength. */
  melts: number;
  /** ms; 0 for still fire. */
  time: number;
  /** Which one it is: where in the loop it began. */
  seed: number;
  tones: FireTones;
  alpha: number;
  depth: number;
}
/** Pictures a second of its loop. It climbs one stretch in all of them. */
const RATE = 11;
/** From one pair of corners to the next (px), and the most of them: the rest
 * is for the seams, which take two. */
const STEP = 12,
  RUNGS = STRIP_PAIRS - 14;
/** A wide stretch is painted wide, but not as much taller: up there it would
 * climb too fast. At least this much of the size it was painted. */
const LEAST_TALL = 0.8;
const tallAt = (half: number) =>
  WOUND.lap * Math.sqrt(Math.max(LEAST_TALL, half / WOUND.solid));

const corners = stripNumbers(),
  spots = stripNumbers(),
  strengths = new Float32Array(STRIP_PAIRS);

export function fireWound(fx: Fx, w: Wound) {
  const beats = (w.time / 1000) * RATE + (w.seed % BEATS),
    beat = Math.floor(beats),
    name = `wound-${((beat % BEATS) + BEATS) % BEATS}`,
    { texture, cell } = firePicture(w.tones, name),
    [, , across, down, ax, ay, density] = cell,
    // How far out its painted edges are, for each px of half its width.
    left = -ax / density / WOUND.solid,
    right = (across - ax) / density / WOUND.solid,
    n = Math.min(RUNGS, Math.max(2, Math.ceil((w.high - w.low) / STEP))),
    step = (w.high - w.low) / n;
  let pairs = 0,
    // It goes on climbing between two pictures.
    lap = 1 - (beats - beat) / BEATS;
  const put = (h: number, up: number) => {
    const { x, y } = w.middle(h),
      half = w.half(h),
      i = pairs * 4,
      from = (ay - up * WOUND.lap * density) / down;
    strengths[pairs++] = Math.min(1, (h - w.low) / w.melts);
    corners[i] = x + left * half;
    corners[i + 1] = corners[i + 3] = y;
    corners[i + 2] = x + right * half;
    spots[i] = 0;
    spots[i + 1] = spots[i + 3] = from;
    spots[i + 2] = 1;
  };
  put(w.low, lap % 1);
  lap %= 1;
  for (let i = 0; i < n && pairs < STRIP_PAIRS - 2; i++) {
    const from = w.low + i * step,
      grows = step / tallAt(w.half(from + step / 2)),
      next = lap + grows;
    if (next < 1) {
      put(from + step, (lap = next));
      continue;
    }
    // Where the picture ends it begins again.
    const seam = from + (step * (1 - lap)) / grows;
    put(seam, 1);
    put(seam, 0);
    put(from + step, (lap = next - 1));
  }
  fx.strip({
    ...{ texture, frame: name, pairs, corners, spots, strengths },
    ...{ alpha: w.alpha, depth: w.depth },
  });
}
