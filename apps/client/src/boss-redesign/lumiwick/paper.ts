// Lumiwick's paper: crumpled, seamed, and lit by the fire inside it. The
// angrier it is, the more its own fire eats at it.
import { clamp, rgb, smooth, type Rgb } from "../kit/color";
import type { Wall } from "../kit/lathe";
import { noise, rough } from "../kit/noise";
import { blend, tones } from "../kit/solid";
import { vec, type Vec } from "../kit/view";
import { L_BOT, L_TOP, lanternR } from "../../boss-lumiwick-shape";
import type { Materials } from "./palette";
import { BAND, STUDS } from "./shape";

/** Calm; its hem singed; burning through; its flame gone out. */
export const MOODS = ["calm", "singed", "burning", "dim"] as const;
export type Mood = (typeof MOODS)[number];

const over = (p: Vec, k: number, by = 0) =>
  vec(p.x / k + by, p.y / k + by, p.z / k);
const SEAM = Math.PI / 4;

/** How far the char has crept up from the band, and the holes burned through. */
const BURNS: Partial<
  Record<
    Mood,
    { up: number; ragged: number; holes: [number, number, number][] }
  >
> = {
  singed: { up: 1, ragged: 17, holes: [] },
  burning: {
    up: 4,
    ragged: 34,
    holes: [
      [-1.1, 46, 9],
      [1.22, 18, 8],
      [-1.75, 6, 10],
      [2.3, 44, 11],
      [2.9, -8, 9],
      [-2.6, 30, 8],
      [0.62, 70, 7],
    ],
  },
};
interface Edge {
  /** From here to the fire's edge: above zero is paper, below is burned. */
  left: number;
  /** Is it a hole's edge, with the fire showing through? */
  hole: boolean;
}
const WHOLE: Edge = { left: Infinity, hole: false };
function unburned(mood: Mood, { p, around }: Wall): Edge {
  const burn = BURNS[mood];
  if (!burn) return WHOLE;
  const ring = vec(Math.sin(around) * 3.4, 0, Math.cos(around) * 3.4),
    crept =
      burn.up +
      burn.ragged * Math.pow(noise(ring, 7), 1.7) +
      3 * noise(over(p, 4), 9);
  let left = p.y - BAND.top - crept,
    hole = false;
  for (const [phi, y, r] of burn.holes) {
    const turn = Math.atan2(Math.sin(around - phi), Math.cos(around - phi)),
      away = Math.hypot(turn * lanternR(p.y), (p.y - y) * 0.8);
    const near = away - r * (0.55 + 0.9 * noise(askew(p, 6), 11));
    if (near < left) [left, hole] = [near, true];
  }
  return { left, hole };
}

/** A point turned any way, so the noise's own grid never shows. */
const askew = ({ x, y, z }: Vec, k: number) =>
  vec(
    (0.74 * x + 0.52 * y - 0.43 * z) / k,
    (-0.28 * x + 0.81 * y + 0.51 * z) / k,
    (0.61 * x - 0.26 * y + 0.75 * z) / k,
  );
/** How high the crumpled paper stands at a point: folds, and finer ones. */
function folds(p: Vec) {
  const pull = 7 * (noise(askew(p, 13), 3) - 0.5),
    at = vec(p.x + pull, p.y - pull, p.z + pull),
    fold = (k: number, salt: number) =>
      Math.abs(2 * noise(askew(at, k), salt) - 1);
  return 0.6 * fold(11, 5) + 0.3 * fold(5, 13) + 0.1 * fold(2.4, 23);
}
/** Toward the light, a short step: a fold's near side is lit, its far side not. */
const TOWARD = vec(-0.7, 0.9, 0.5);
function crinkle(p: Vec) {
  const here = folds(p);
  return {
    lean: here - folds(vec(p.x + TOWARD.x, p.y + TOWARD.y, p.z + TOWARD.z)),
    /** 1 down in a fold. */
    fold: 1 - smooth(0, 0.16, here),
  };
}

export function paperOf(m: Materials, mood: Mood) {
  const dim = mood === "dim",
    hot = mood === "burning",
    paper = tones(dim ? m.dim : hot ? m.blazing : m.paper),
    band = tones(dim ? m.dimBand : m.band),
    gold = tones(dim ? m.dimGold : m.gold),
    fire = tones(m.fire),
    char = tones(m.char),
    crown = rgb(m.crown),
    seamInk = rgb(m.seam);

  function sheet(at: Wall): Rgb {
    const { p, seen, light, around } = at,
      up = (p.y - L_BOT) / (L_TOP - L_BOT),
      square = clamp(seen.z);
    // The fire stands in the hem: the paper glows low down and square to us.
    const through =
      clamp(1.1 - Math.pow(up, 1.15) * 1.16) *
      (0.22 + 0.78 * Math.pow(square, 1.1));
    const { lean, fold } = crinkle(p);
    let t = dim
      ? 0.32 + 0.55 * light - 0.2 * up
      : 0.2 + through * 0.74 + (light - 0.5) * 0.16;
    if (hot) t = 0.5 + (t - 0.42) * 1.12;
    t += lean * 0.95 - fold * 0.05 + (rough(over(p, 9), 5) - 0.5) * 0.08;
    // Between the seams the paper bellies out.
    const nearest = Math.round(around / SEAM),
      off = Math.abs(around - nearest * SEAM) * lanternR(p.y),
      // None down the middle of its face.
      seam = nearest === 0 ? smooth(0.74, 0.84, up) : 1;
    t -= 0.1 * seam * (1 - smooth(0, 9, off));
    let c = paper(clamp(t, 0.04, 1));
    c = blend(c, crown, (dim ? 0.12 : 0.6) * smooth(0.5, 1, up));
    // Its sides turn away from the fire.
    if (!dim) c = blend(c, crown, 0.42 * (1 - smooth(0.1, 0.62, square)));
    if (off < 2.4) {
      const ink = 1 - smooth(0.7, 1.5, off),
        shine = smooth(1, 1.6, off) * (1 - smooth(1.7, 2.4, off));
      c = hot
        ? blend(c, fire(0.72), seam * ink * (0.5 + 0.4 * (1 - up)))
        : blend(c, seamInk, seam * ink * 0.62);
      c = blend(c, paper(clamp(t + 0.22)), seam * shine * 0.7);
    }
    return c;
  }
  /** Red cloth between a gold cord and a gilt rim, gold studs round it. */
  function hem({ p, light, around, seen }: Wall): Rgb {
    const lit = 0.18 + 0.78 * light * (0.55 + 0.45 * clamp(seen.z));
    if (p.y < BAND.rim) {
      const round = (p.y - (L_BOT + BAND.rim) / 2) / ((BAND.rim - L_BOT) / 2);
      return gold(lit + 0.26 * round + 0.12 * Math.sin(around * 30) ** 8);
    }
    if (p.y > BAND.cord)
      return gold(lit + 0.12 + 0.22 * Math.sin(around * 58 + p.y * 1.6));
    const k = Math.round(around / STUDS.every - 0.5) + 0.5,
      x = (around - k * STUDS.every) * lanternR(p.y),
      y = p.y - STUDS.y,
      r = Math.hypot(x, y) / STUDS.r;
    if (r < 1)
      return gold(0.62 + (-x * 0.5 + y * 0.8) / (STUDS.r * 2.4) - 0.3 * r ** 6);
    const weave = (rough(over(p, 5), 21) - 0.5) * 0.16;
    return blend(band(lit + weave), band(0), 0.55 * (1 - smooth(1, 1.5, r)));
  }
  /** Inside: a bowl of fire, its far rim gilt. */
  function within({ p, light }: Wall): Rgb {
    if (p.y < L_BOT + 2.6) return gold(0.5 + 0.4 * light);
    if (dim) return char(0.35 + 0.3 * light);
    const flick = rough(over(p, 13), 31);
    return fire(clamp(0.95 - (p.y - L_BOT) / 34 + (flick - 0.5) * 0.5));
  }
  /** The edge the fire is eating, and what it leaves. */
  function burned(c: Rgb, { left, hole }: Edge, p: Vec): Rgb {
    if (left > 12) return c;
    if (hole) {
      // A dark singed lip, and the blaze behind it.
      if (left > 2.2)
        return blend(c, char(0.7), 0.8 * (1 - smooth(2.2, 10, left)));
      if (left > 0) return char(0.2 + 0.3 * smooth(0, 2.2, left));
      return fire(
        clamp(0.5 + 0.09 * -left + 0.35 * (noise(askew(p, 5), 19) - 0.5)),
      );
    }
    if (left > 1.3)
      return blend(c, char(0.75), 0.75 * (1 - smooth(1.3, 12, left)) ** 1.6);
    if (left > -1.5)
      return fire(0.62 + 0.38 * smooth(1.4, 0, Math.abs(left + 0.1)));
    const spark = smooth(0.66, 0.86, noise(over(p, 3.4), 17));
    return blend(
      char(0.18 + 0.3 * noise(over(p, 5), 19)),
      fire(0.4),
      spark * 0.8,
    );
  }
  return (at: Wall): Rgb => {
    if (at.within) return within(at);
    if (at.p.y < BAND.top) return hem(at);
    return burned(sheet(at), unburned(mood, at), at.p);
  };
}
