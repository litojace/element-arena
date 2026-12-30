/**
 * One ball of fire that rolls out of a mouth toward us. It is many round
 * billows that overlap, worked out dot by dot as one body: a white heart, an
 * orange rim, tongues that lean the way it goes, and at last it tears.
 */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { newCanvas } from "../../../engine/paint";
import { clamp, ease, mix } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";

type C = CanvasRenderingContext2D;
/** Seconds: it has rolled out; it begins to tear; nothing of it is left. */
const LIVES = { out: 0.2, tears: 0.2, gone: 0.46 } as const;
/** In units. `right`: how much of its way a billow goes to the right, where
 *  Cindrake's face is. */
const BILLOWS = {
  ...{ count: 44, seed: 71, far: 0.54, toUs: 0.6, right: 0.45 },
  ...{ big: [0.15, 0.32], rises: 0.6 },
} as const;
/** How far the rim's tongues reach, in units. */
const TONGUES = 0.3;
/** Then the oven draws it back in: when, how much of its way, and past the left
 *  of Cindrake, who comes before the mouth, in units. */
const DRAWN = { from: 0.2, to: 0.42, back: 0.5, left: 0.34 } as const;
/** Dots worked out for each of the picture's, along a side. */
const DENSE = 0.6;
/** From smoke to the heart: how hot, and its color. */
const HEAT: readonly (readonly [number, number, number, number])[] = [
  [0, 92, 70, 66],
  [0.1, 150, 62, 34],
  [0.22, 236, 84, 24],
  [0.42, 255, 134, 34],
  [0.64, 255, 194, 62],
  [0.84, 255, 238, 150],
  [1, 255, 252, 232],
];
const STEPS = 512;

/** Every heat's color, `STEPS` of them. */
function heatTable() {
  return Uint8ClampedArray.from({ length: STEPS * 3 }, (_, i) => {
    const heat = Math.floor(i / 3) / (STEPS - 1),
      above = Math.max(
        1,
        HEAT.findIndex(([at]) => at >= heat),
      ),
      [low, high] = [HEAT[above - 1], HEAT[above]];
    return mix(
      low[1 + (i % 3)],
      high[1 + (i % 3)],
      (heat - low[0]) / (high[0] - low[0]),
    );
  });
}
const TILE = 256;
/** Soft clouds from 0 to 1 on a tile that repeats. */
function cloudTile(seed: number) {
  const luck = rng(seed),
    sum = new Float32Array(TILE * TILE);
  for (const [cells, much] of [
    [8, 0.55],
    [16, 0.28],
    [32, 0.17],
  ] as const) {
    const knots = Array.from({ length: cells * cells }, () => luck()),
      knot = (x: number, y: number) => knots[(y % cells) * cells + (x % cells)],
      soft = (k: number) => k * k * (3 - 2 * k);
    for (let y = 0; y < TILE; y++)
      for (let x = 0; x < TILE; x++) {
        const [u, v] = [(x * cells) / TILE, (y * cells) / TILE],
          [i, j] = [Math.floor(u), Math.floor(v)],
          [p, q] = [soft(u - i), soft(v - j)];
        sum[y * TILE + x] +=
          much *
          mix(
            mix(knot(i, j), knot(i + 1, j), p),
            mix(knot(i, j + 1), knot(i + 1, j + 1), p),
            q,
          );
      }
  }
  const dot = (i: number, j: number) =>
    sum[(j & (TILE - 1)) * TILE + (i & (TILE - 1))];
  return (x: number, y: number) => {
    const [i, j] = [Math.floor(x), Math.floor(y)],
      [p, q] = [x - i, y - j];
    return (
      (dot(i, j) * (1 - p) + dot(i + 1, j) * p) * (1 - q) +
      (dot(i, j + 1) * (1 - p) + dot(i + 1, j + 1) * p) * q
    );
  };
}

export function createFireball() {
  const luck = rng(BILLOWS.seed),
    table = heatTable(),
    cloud = cloudTile(BILLOWS.seed + 1),
    billows = Array.from({ length: BILLOWS.count }, (_, i) => {
      const way = i * 2.39996,
        out = Math.sqrt((i + 0.5) / BILLOWS.count),
        side = Math.sin(way) * out;
      return {
        right: side * (side > 0 ? BILLOWS.right : 1),
        up: -Math.cos(way) * out * 0.85 + 0.16,
        // (The middle comes nearest to us.)
        toUs: (1 - out * out) * 0.8 + 0.2 * luck(),
        big: mix(BILLOWS.big[0], BILLOWS.big[1], luck()) * (1.1 - 0.35 * out),
        starts: 0.07 * luck(),
        cools: 0.75 + 0.5 * luck(),
      };
    });
  /** Where each is now, in dots; the ones that are nearer stand higher. */
  const placed = (lens: Lens, from: Place, age: number) =>
    billows.flatMap((it) => {
      const own = age - it.starts;
      if (own <= 0) return [];
      const drawn = ease(age, DRAWN.from, DRAWN.to),
        goes =
          (1 - (1 - clamp(own / LIVES.out)) ** 2.6) * (1 - DRAWN.back * drawn),
        at = lands(lens, {
          x: from.x + BILLOWS.toUs * it.toUs * goes,
          y: from.y - BILLOWS.far * it.right * goes + DRAWN.left * drawn,
          up:
            from.up +
            BILLOWS.far * it.up * goes +
            BILLOWS.rises * ease(own, 0.05, LIVES.gone) * own * 2,
        }),
        r = it.big * at.size * (0.35 + 0.65 * goes) * (1 + 0.3 * own) * DENSE;
      return [
        {
          ...{ x: at.x * DENSE, y: at.y * DENSE, r },
          near: it.toUs * goes * at.size * 0.5 * DENSE,
          cool: ease(own, 0.1, 0.46 * it.cools) * 0.95,
        },
      ];
    });
  return {
    draw(c: C, lens: Lens, from: Place, age: number) {
      if (age <= 0 || age >= LIVES.gone) return;
      const all = placed(lens, from, age);
      if (!all.length) return;
      const heart = lands(lens, from),
        unit = heart.size * DENSE,
        [hx, hy] = [heart.x * DENSE, (heart.y - 0.08 * heart.size) * DENSE],
        reach = TONGUES * unit * ease(age, 0, 0.12),
        room = 1.8 * reach + 0.12 * unit + 4,
        left = Math.floor(Math.min(...all.map((b) => b.x - b.r)) - room),
        top = Math.floor(Math.min(...all.map((b) => b.y - b.r)) - room),
        wide = Math.ceil(Math.max(...all.map((b) => b.x + b.r)) + room) - left,
        tall = Math.ceil(Math.max(...all.map((b) => b.y + b.r)) + room) - top,
        { canvas, c: own } = newCanvas(wide, tall),
        dots = own.createImageData(wide, tall),
        { data } = dots,
        grain = 95 / unit,
        torn = ease(age, LIVES.tears, LIVES.gone),
        white = 1 - ease(age, 0.1, 0.34);
      for (let j = 0; j < tall; j++)
        for (let i = 0; i < wide; i++) {
          const [px, py] = [left + i, top + j],
            [ox, oy] = [px - hx, py - hy],
            away = Math.hypot(ox, oy) || 1,
            // Tongues: here and there the rim is drawn out, away from the
            // heart and up, as it goes.
            pull =
              reach *
              Math.max(
                0,
                cloud(
                  (ox / away) * 38 + 90 + age * 40,
                  (oy / away) * 38 + away * grain * 0.22 - age * 130,
                ) *
                  2.5 -
                  0.95,
              ) *
              clamp((away / unit - 0.12) * 1.8),
            curl = (cloud(px * grain, py * grain + age * 200) - 0.5) * unit,
            qx = px - (ox / away) * pull * 0.75 + curl * 0.2,
            qy = py - (oy / away - 0.55) * pull + curl * 0.12;
          let [best, next] = [-1e9, -1e9],
            [round, cool, inside] = [0, 0, -1e9];
          for (const b of all) {
            const [dx, dy] = [qx - b.x, qy - b.y],
              d = (dx * dx + dy * dy) / (b.r * b.r);
            inside = Math.max(inside, (1 - d) * b.r * 0.5);
            if (d >= 1) continue;
            const up = Math.sqrt(1 - d),
              high = b.near + b.r * up;
            if (high > best) {
              next = best;
              best = high;
              round = up;
              cool = b.cool;
            } else if (high > next) next = high;
          }
          if (inside <= 0) continue;
          const fine = cloud(
              px * grain * 1.7 + 40,
              py * grain * 1.7 + age * 260,
            ),
            seam = clamp((best - next) / (0.09 * unit)),
            heat =
              0.2 +
              0.6 * round ** 0.9 * (0.82 + 0.18 * seam) +
              0.7 * white * Math.exp(-((away / (0.42 * unit)) ** 2)) +
              0.22 * (fine - 0.5) -
              cool * (0.62 + 0.5 * fine) -
              0.12 * clamp(away / unit - 0.4),
            // It tears where the clouds are thin, from the rim inward.
            holds = clamp(
              (fine +
                0.5 * round +
                0.12 -
                1.35 * torn -
                (1.6 * torn * pull) / (reach || 1)) *
                7,
            ),
            at = (j * wide + i) * 4,
            tone = Math.round(clamp(heat) * (STEPS - 1)) * 3,
            smokes = clamp(0.5 + heat * 4);
          for (let k = 0; k < 3; k++) data[at + k] = table[tone + k];
          data[at + 3] =
            255 * clamp(inside / 1.6) * holds * smokes * (1 - torn ** 3);
        }
      own.putImageData(dots, 0, 0);
      c.save();
      c.imageSmoothingQuality = "high";
      c.drawImage(
        canvas,
        ...([left / DENSE, top / DENSE] as const),
        ...([wide / DENSE, tall / DENSE] as const),
      );
      c.restore();
    },
  };
}
