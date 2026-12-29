/**
 * The burning chestnut goes off before the oven: a round, soft ball of fire
 * that comes at us, opens, and is torn to smoke that the oven draws in. It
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
/** Seconds: it has come at us; it opens and tears; nothing of it is left. */
const BLAST = { full: 0.16, opens: 0.12, gone: 0.52 } as const;
/** In through the mouth: where the air goes. */
const MOUTH: Place = {
  x: OVEN.face - 0.5,
  y: (OVEN.mouth.back + OVEN.mouth.front) / 2,
  up: BENCH.tall + 0.35,
};
/** From the outside in. Each puff has its own way, speed and end, so that no
 *  two drawings of it are alike: `far` and `size` in units, `leaves` when the
 *  first of the layer begins to go. */
const LAYERS = [
  { tones: SMOKE, count: 13, far: 0.62, size: 0.24, leaves: 0.3, seed: 5 },
  { tones: FLAME, count: 12, far: 0.46, size: 0.23, leaves: 0.17, seed: 23 },
  { tones: CORE, count: 7, far: 0.2, size: 0.22, leaves: 0.09, seed: 41 },
] as const;
/** Hot air goes up, and the oven draws it in. */
const RISES = 0.34,
  DRAWN_IN = 0.45;

export function createFireBurst() {
  const layers = LAYERS.map((layer) => {
    const luck = rng(layer.seed),
      art = paintPuffs(layer.tones, layer.seed);
    return Array.from({ length: layer.count }, (_, i) => ({
      way: (i / layer.count + luck() * 0.16) * Math.PI * 2,
      far: layer.far * (0.35 + 0.95 * luck()),
      size: layer.size * (0.55 + 0.85 * luck()),
      starts: 0.05 * luck(),
      leaves: layer.leaves + 0.1 * luck(),
      turns: 5 * (luck() - 0.5),
      art: art[i % art.length],
    }));
  });
  return {
    /** What it throws on everything about it. */
    light: (at: Place, age: number): Lit => ({
      ...{ at, color: [1.9, 0.95, 0.35], reach: 6.4 },
      power: bump(age, 0, BLAST.gone + 0.12) * 1.2,
    }),
    draw(c: CanvasRenderingContext2D, lens: Lens, at: Place, age: number) {
      if (age <= 0 || age >= BLAST.gone) return;
      const from = lands(lens, at),
        to = lands(lens, MOUTH),
        opens = ease(age, BLAST.opens, BLAST.gone),
        drawn = DRAWN_IN * opens ** 2;
      c.save();
      for (const puffs of layers)
        for (const it of puffs) {
          const own = age - it.starts;
          if (own <= 0) continue;
          // Out with a jerk, then on by itself; what is hot is gone first, from
          // the middle: the ball opens and tears.
          const out = it.far * (ease(own, 0, BLAST.full) + 0.55 * opens),
            goes = ease(age, it.leaves, it.leaves + 0.13),
            r =
              it.size *
              (0.35 + 0.65 * ease(own, 0, BLAST.full)) *
              (1 + 0.35 * opens) *
              (1 - 0.6 * goes) *
              from.size;
          c.globalAlpha = 1 - goes;
          c.save();
          c.translate(
            mix(from.x + Math.cos(it.way) * out * from.size, to.x, drawn),
            mix(
              from.y +
                (Math.sin(it.way) * out - RISES * opens ** 1.5) * from.size,
              ...([to.y, drawn] as const),
            ),
          );
          c.rotate(it.turns * age);
          c.drawImage(it.art, -r, -r, 2 * r, 2 * r);
          c.restore();
        }
      c.restore();
    },
  };
}
export type FireBurst = ReturnType<typeof createFireBurst>;
