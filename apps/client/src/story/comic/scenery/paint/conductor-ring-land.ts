/**
 * The land south of the Conductor Ring at dawn (chapter 7, panel 17): folds
 * of grass one behind another with mist lying between them, the road out over
 * the last one, and groves on their slopes. The sun is low in the east, so
 * east slopes and leaves are lit and every shade falls west.
 */
import { FRAME, HORIZON } from "../vale-frame";
import {
  clamp01,
  fbm,
  grain,
  hex,
  mix,
  rng,
  valueNoise,
  type Ctx,
  type RGB,
} from "./brush";
import { stormShade } from "./coilworks-form";
import { shrub, type Crown } from "./gardens-plants";

const { w: W, h: H } = FRAME;
const HY = H * HORIZON;

/** The land's colors: quiet, so the fighters in front stay clear. */
const LAND = {
  far: hex("#b0909a"),
  grass: hex("#6d7079"),
  green: hex("#66766c"),
  shade: hex("#474a6b"),
  lit: hex("#e9bd94"),
  mist: hex("#d3a7ab"),
  road: hex("#b79c92"),
  rut: hex("#7d6f7d"),
  leaf: {
    deep: hex("#2f4152"),
    mid: hex("#47674f"),
    lit: hex("#a3a96e"),
  },
};

/** One fold of the land: where its crest lies, how high it rolls, its seed. */
interface Fold {
  y: number;
  roll: number;
  long: number;
  seed: number;
}
const FOLDS: readonly Fold[] = [
  { y: HY - 24, roll: 62, long: 560, seed: 71 },
  { y: HY + 26, roll: 58, long: 430, seed: 96 },
  { y: HY + 84, roll: 74, long: 500, seed: 123 },
  { y: HY + 168, roll: 84, long: 620, seed: 158 },
];
const crest = ({ y, roll, long, seed }: Fold, x: number) =>
  y - (fbm(x / long, seed * 0.7, seed, 2) - 0.5) * 2 * roll;

/** How near the eye the ground at `y` is: 0 at the hills, 1 at the foot. */
const nearness = (y: number) => clamp01((y - HY + 40) / (H - HY + 40));

/** The road's far end: on the last fold's crest, where it goes over. */
const ROAD_END = 2736;
const ROAD_FROM = crest(FOLDS[0], ROAD_END);

/** How far (x, y) is from the road's middle, in half-widths of it. */
function fromRoad(x: number, y: number) {
  if (y < ROAD_FROM) return Infinity;
  const t = ((y - ROAD_FROM) / (H - ROAD_FROM)) ** (1 / 1.5);
  const middle = ROAD_END + Math.sin(t * 7.4) * 330 * t ** 0.9 + 124 * t;
  return Math.abs(x - middle) / (3 + 112 * t ** 1.6);
}

/** Packed earth between grassy edges, two ruts worn along it. */
function roadAt(x: number, y: number, u: number): RGB {
  const rut = clamp01(1 - Math.abs(u - 0.48) / 0.16);
  const grit = fbm(x / 26, y / 7, 41, 3) - 0.5;
  return mix(LAND.road, LAND.rut, clamp01(0.18 + rut * 0.6 + grit * 0.7));
}

/** Grass: clumps in rows, `size` of them on this fold, greener in patches. */
function grassOn(x: number, y: number, size: number): RGB {
  const clumps = fbm(x / (size * 1.7), y / (size * 0.7), 17, 4) - 0.5;
  const blades = valueNoise(x / (size * 0.3), y / (size * 0.5), 19) - 0.5;
  const patch = fbm(x / 300, y / 70, 23, 3);
  const base = mix(LAND.grass, LAND.green, clamp01((patch - 0.4) * 3));
  const v = clumps * 0.75 + blades * 0.16;
  return mix(base, v > 0 ? LAND.lit : LAND.shade, Math.abs(v) * 0.7);
}

/** Fold `i` of the land at (x, y), `tops` being every fold's crest at x. */
function foldAt(i: number, x: number, y: number, tops: readonly number[]): RGB {
  const near = nearness(y);
  let col = grassOn(x, y, 4 + nearness(FOLDS[i].y) * 12);
  // Its slope: lit where it falls away to the east, shaded to the west.
  const fall = (crest(FOLDS[i], x + 16) - crest(FOLDS[i], x - 16)) / 32;
  const reach = 40 + near * 80;
  const light = clamp01(1 - (y - tops[i]) / reach) * (fall * 2.4 + 0.14);
  col = mix(
    col,
    light > 0 ? LAND.lit : LAND.shade,
    Math.min(0.6, Math.abs(light)),
  );
  const u = fromRoad(x, y);
  const ragged = u + (fbm(x / 7, y / 3, 47, 3) - 0.5) * 0.34;
  col = mix(col, roadAt(x, y, u), clamp01((1.02 - ragged) * 3.4));
  // Mist in the hollow, up to the crest of the fold in front.
  const hollow = Math.min(...tops.slice(i + 1).map((top) => top - y));
  const mist = clamp01(1 - hollow / (26 + near * 50));
  col = mix(col, LAND.mist, mist * 0.55 * (1 - near * 0.6));
  return mix(col, LAND.far, (1 - near) ** 2 * 0.72);
}

/** How soft a crest's edge is, in the picture's pixels. */
const EDGE = 3;

/** The ground at (x, y), see-through over the hills. */
function groundAt(x: number, y: number): [number, number, number, number] {
  const tops = FOLDS.map((fold) => crest(fold, x));
  // Back to front, each fold over the ones behind it.
  let col: RGB | undefined;
  let seen = 0;
  for (const [i, top] of tops.entries()) {
    const cover = clamp01((y - top) / EDGE);
    if (!cover) continue;
    if (cover < 1 || !tops.slice(i + 1).some((t) => y - t >= EDGE)) {
      const fold = foldAt(i, x, y, tops);
      col = col ? mix(col, fold, cover) : fold;
    }
    seen = Math.max(seen, cover);
  }
  return col ? [...col, 255 * seen] : [0, 0, 0, 0];
}

/** One grove: `n` bushes and small trees standing close, along the slope. */
interface Grove {
  x: number;
  y: number;
  /** Half a bush's width there: smaller with distance. */
  s: number;
  n: number;
  seed: number;
}

/** East of the stair's head: west of it the deck and its rail would cut them. */
const OPEN_FROM = 2470;
/** Nearer than the far slopes, only past the stair: Cindrake's flames stand
 * before the land between. */
const PAST_STAIR = { x: 2700, y: HY + 60 };

/** Groves clear of the road and of each other, the far ones first. */
function groves(): Grove[] {
  const r = rng(904);
  const out: Grove[] = [];
  for (let i = 0; i < 500 && out.length < 19; i++) {
    const x = OPEN_FROM + r() * (W - OPEN_FROM),
      y = HY + 10 + r() ** 1.2 * 240,
      s = 7 + nearness(y) * 30,
      n = 2 + Math.floor(r() * 6);
    const half = s * n * 0.62;
    const apart = out.every(
      (o) =>
        Math.abs(o.x - x) > half + o.s * o.n * 0.62 + s ||
        Math.abs(o.y - y) > (o.s + s) * 1.3,
    );
    const clear = [-1, -0.5, 0, 0.5, 1].every(
      (at) => fromRoad(x + at * (half + s), y) > 1.15,
    );
    const behindStair = y > PAST_STAIR.y && x - half < PAST_STAIR.x;
    if (apart && clear && !behindStair) out.push({ x, y, s, n, seed: 300 + i });
  }
  return out.sort((a, b) => a.y - b.y);
}

function grove(c: Ctx, { x, y, s, n, seed }: Grove) {
  const r = rng(seed);
  const far = (1 - nearness(y)) * 0.55;
  const pale = (col: RGB) => mix(col, LAND.far, far);
  const crown: Crown = {
    deep: pale(LAND.leaf.deep),
    mid: pale(LAND.leaf.mid),
    lit: pale(LAND.leaf.lit),
  };
  // Tall and low, big and small, their feet a little apart; near ones last.
  const bushes = Array.from({ length: n }, (_, k) => ({
    x: x + ((k - (n - 1) / 2) * 1.24 + (r() - 0.5) * 0.6) * s,
    y: y + (r() - 0.5) * s * 0.5,
    s: s * (0.6 + r() * 0.65),
    tall: 1 + (r() > 0.55 ? r() * 0.7 : 0),
  })).sort((a, b) => a.y - b.y);
  c.save();
  c.globalAlpha = 1 - far * 0.7;
  stormShade(
    c,
    (g) => {
      for (const b of bushes) {
        g.beginPath();
        g.ellipse(
          b.x - b.s * 0.55 * b.tall,
          b.y,
          b.s * 1.3,
          b.s * 0.2,
          0,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
    },
    Math.max(2, s * 0.14),
  );
  c.restore();
  // The shrub's painter lights it from the west: turned round, from the east.
  for (const [k, b] of bushes.entries()) {
    c.save();
    c.translate(b.x, b.y);
    c.scale(-1, b.tall);
    shrub(c, 0, 0, b.s, seed + k, crown);
    c.restore();
  }
}

export function southLand(c: Ctx) {
  const top = HY - 100;
  c.beginPath();
  c.rect(0, top, W, H - top);
  grain(c, { x: 0, y: top, w: W, h: H - top }, 1.5, groundAt);
  for (const one of groves()) grove(c, one);
}
