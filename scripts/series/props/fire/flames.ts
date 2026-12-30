/**
 * The game's own fire for the film (apps/client/src/fire): its painted shapes,
 * its colors and its beat, on a 2D canvas. `molten` is Cindrake's and the
 * oven's, `coals` Pyranda's. Sizes in the canvas's own units; turns in radians,
 * 0 burns up, clockwise.
 */
import {
  BEATS,
  BREATH,
  SHAPES,
  TAIL,
} from "../../../../apps/client/src/fire/shapes";
import {
  COALS,
  FIRE,
  type FireTones,
} from "../../../../apps/client/src/fire/tones";
import { newCanvas } from "../../engine/paint";
import { PICTURES, type FilmBurns } from "./baked";
import coalsCells from "./coals.json";
import coalsUrl from "./coals.webp";
import moltenCells from "./molten.json";
import moltenUrl from "./molten.webp";

type C = CanvasRenderingContext2D;
type Cell = readonly number[];
/** The game's edge is dark so that a small fire reads on a bright court. As
 *  large as the film shows it, the same edge would be a hard rim: here it is a
 *  dim ember, and the heart is whiter. */
const EDGE = 0xa82a0c,
  HEART = 0xfff6cf;
const SHEETS: Readonly<
  Record<
    FilmBurns,
    { url: string; cells: Readonly<Record<string, Cell>>; tones: FireTones }
  >
> = {
  molten: {
    url: moltenUrl,
    cells: moltenCells,
    tones: { ...FIRE, ink: EDGE, pale: HEART },
  },
  coals: {
    url: coalsUrl,
    cells: coalsCells,
    tones: { ...COALS, ink: EDGE, pale: HEART },
  },
};

export interface Flame {
  x: number;
  y: number;
  wide: number;
  tall: number;
  /** In seconds. */
  t: number;
  /** Where in its loop it began, and which way round it is. */
  seed?: number;
  turn?: number;
  alpha?: number;
}
const share = (seed: number) => {
  const v = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return v - Math.floor(v);
};
/** The heat painted in grays, in the colors of `tones` from its edge to its
 *  heart, as the game does it behind its loading screen. */
async function colored(url: string, tones: FireTones) {
  const image = new Image();
  image.src = url;
  await image.decode();
  const { canvas, c } = newCanvas(image.width, image.height);
  c.drawImage(image, 0, 0);
  const heat = c.getImageData(0, 0, canvas.width, canvas.height),
    { data } = heat,
    ramp = [tones.ink, tones.deep, tones.body, tones.gold, tones.pale].map(
      (it) => [it >> 16, (it >> 8) & 255, it & 255],
    ),
    table = Uint8ClampedArray.from({ length: 256 * 3 }, (_, i) => {
      const at = (Math.floor(i / 3) / 255) * 4,
        low = Math.min(3, Math.floor(at)),
        [from, to] = [ramp[low][i % 3], ramp[low + 1][i % 3]];
      return from + (to - from) * (at - low);
    });
  for (let i = 0; i < data.length; i += 4)
    for (let k = 2; k >= 0; k--) data[i + k] = table[data[i] * 3 + k];
  c.putImageData(heat, 0, 0);
  return canvas;
}
async function loadBurns(burns: FilmBurns) {
  const { url, cells, tones } = SHEETS[burns],
    sheet = await colored(url, tones),
    { lick, run, clumps, rate } = SHAPES[burns];
  /** `half` and `tall`: the shape as it is painted, in the game's px. */
  const put = (
    c: C,
    name: string,
    [half, tall]: readonly [number, number, ...number[]],
    { x, y, t, seed = 0, turn = 0, alpha = 1, ...size }: Flame,
  ) => {
    if (alpha <= 0.01 || size.tall <= 0 || size.wide <= 0) return;
    const at = Math.floor(((t * rate) / BEATS + share(seed)) * PICTURES),
      n = ((at % PICTURES) + PICTURES) % PICTURES,
      [sx, sy, w, h, ax, ay, dense] = cells[`${name}-${n}`],
      way = share(seed * 1.7 + 3) < 0.5 ? -1 : 1;
    c.save();
    c.globalAlpha *= alpha;
    c.translate(x, y);
    c.rotate(turn);
    c.scale((way * size.wide) / (2 * half) / dense, size.tall / tall / dense);
    c.drawImage(sheet, sx, sy, w, h, -ax, -ay, w, h);
    c.restore();
  };
  return {
    /** On its own, its line round all of it. */
    lick: (c: C, it: Flame) => put(c, "lick", lick, it),
    /** The low fire between flames. */
    run: (c: C, it: Flame) => put(c, "run", run, it),
    /** Streams from a round head at its place. */
    tail: (c: C, it: Flame) => put(c, "tail", [TAIL.head, TAIL.long], it),
    /** Many that burn as one, the furthest first: one dark edge round all. */
    together(c: C, flames: readonly Flame[]) {
      for (const end of ["-ink", ""])
        for (const it of flames) {
          const n = share((it.seed ?? 0) * 2.3) < 0.5 ? 0 : 1;
          put(c, `clump-${"ab"[n]}${end}`, clumps[n], it);
        }
    },
    /** Blown out of a mouth at its place; `wide` over its far end. */
    breath: (c: C, it: Flame) =>
      put(
        c,
        "breath",
        [BREATH.reach * Math.sin(BREATH.spread), BREATH.reach],
        it,
      ),
  };
}
export async function loadFire() {
  const [molten, coals] = await Promise.all([
    loadBurns("molten"),
    loadBurns("coals"),
  ]);
  return { molten, coals };
}
export type Fire = Awaited<ReturnType<typeof loadFire>>;
/** How bright a fire is at `t`, about 1: it breathes and never flickers hard. */
export const breathes = (t: number, seed = 0) =>
  1 +
  0.07 * Math.sin(t * 8.1 + seed) +
  0.05 * Math.sin(t * 13.7 + 2 * seed + 1);
