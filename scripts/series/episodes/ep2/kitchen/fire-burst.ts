/**
 * The burning chestnut goes off before the oven: a round, soft ball of fire
 * that swells and is sucked back, smoke and all, into the oven's mouth. It
 * grows and fades, and never flashes.
 */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { bump, ease, mix } from "../../../engine/time";
import { BENCH, OVEN } from "../kitchen-map";
import { lands, type Lens, type Place } from "./lens";
import { paintPuffs, type PuffTones } from "./puffs";
import type { Lit } from "./surfaces";

const SMOKE: PuffTones = { shade: "92,62,66", lit: "176,132,120", firm: 0.93 },
  FLAME: PuffTones = { shade: "236,92,28", lit: "255,196,84", firm: 0.93 },
  CORE: PuffTones = { shade: "255,206,96", lit: "255,250,220", firm: 0.93 };
/** Seconds: as big as it gets, until it is sucked in, and all of it inside. */
export const BLAST = { full: 0.2, turns: 0.28, gone: 0.6 } as const;
/** From then on nothing of it is before the door: it can fall shut. */
export const SUCKED_IN = BLAST.gone;
/** In through the mouth: where the air goes. */
const MOUTH: Place = {
  x: OVEN.face - 0.5,
  y: (OVEN.mouth.back + OVEN.mouth.front) / 2,
  up: BENCH.tall + 0.35,
};
const LAYERS = [
  { tones: SMOKE, count: 11, far: 0.56, size: 0.42, seed: 5 },
  { tones: FLAME, count: 10, far: 0.36, size: 0.4, seed: 23 },
  { tones: CORE, count: 6, far: 0.15, size: 0.3, seed: 41 },
] as const;

const bigAt = (age: number) => ease(age, 0, BLAST.full);
const wentBack = (age: number) => ease(age, BLAST.turns, BLAST.gone) ** 1.4;

export function createFireBurst() {
  const layers = LAYERS.map((layer) => {
    const luck = rng(layer.seed),
      art = paintPuffs(layer.tones, layer.seed);
    return {
      ...layer,
      puffs: Array.from({ length: layer.count }, (_, i) => ({
        way: (i / layer.count) * Math.PI * 2 + luck() * 0.5,
        far: layer.far * (0.7 + 0.5 * luck()),
        size: layer.size * (0.8 + 0.4 * luck()),
        art: art[i % art.length],
      })),
    };
  });
  return {
    /** What it throws on everything about it. */
    light: (at: Place, age: number): Lit => ({
      ...{ at, color: [1.9, 0.95, 0.35], reach: 6.4 },
      power: bump(age, 0, BLAST.gone) * 1.2,
    }),
    draw(c: CanvasRenderingContext2D, lens: Lens, at: Place, age: number) {
      if (age <= 0 || age >= BLAST.gone) return;
      const from = lands(lens, at),
        to = lands(lens, MOUTH),
        goes = wentBack(age),
        x = mix(from.x, to.x, goes),
        y = mix(from.y, to.y, goes),
        big = bigAt(age) * mix(1, 0.14, goes) * from.size;
      c.save();
      layers.forEach(({ puffs }, layer) => {
        // The hottest goes first, the smoke last.
        const leaves = BLAST.gone - 0.04 * layer;
        c.globalAlpha = 1 - ease(age, leaves - 0.12, leaves);
        for (const it of puffs) {
          const r = it.size * big;
          c.drawImage(
            it.art,
            x + Math.cos(it.way) * it.far * big - r,
            y + Math.sin(it.way) * it.far * big - r,
            ...([2 * r, 2 * r] as const),
          );
        }
      });
      c.restore();
    },
  };
}
export type FireBurst = ReturnType<typeof createFireBurst>;
