/**
 * The burning chestnut goes off in the oven: the game's molten fire rolls out
 * of the mouth, licks up, throws sparks and turns to smoke, which the oven
 * draws in again. Light and fire swell and fade; nothing flashes.
 */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { bump, clamp, ease, mix } from "../../../engine/time";
import type { Fire, Flame } from "../../../props/fire/flames";
import { lands, type Lens, type Place } from "./lens";
import { paintPuffs } from "./puffs";
import type { Lit } from "./surfaces";

type C = CanvasRenderingContext2D;
/** Seconds: it has rolled out; the fire is out; the last smoke is in again. */
const BLAST = { full: 0.17, out: 0.5, gone: 0.86 } as const;
/** Blown out of the mouth: which way, in radians from up, and how far, in
 *  units. */
const BREATHS = [
  { turn: -0.75, far: 0.95, wide: 1.25, late: 0.02 },
  { turn: 0.95, far: 0.85, wide: 1.1, late: 0.03 },
  { turn: 0.2, far: 1.3, wide: 1.45, late: 0 },
] as const;
/** How tall they are, downward and upward, in units. */
const FLAMES = { count: 13, low: 0.4, high: 0.95, seed: 61 } as const,
  /** Round heads of fire that roll outward before the flames. */
  ROLLS = { count: 11, far: 0.52, big: 0.4, seed: 47 } as const,
  LOOSE = { count: 5, lasts: 0.36, seed: 23 } as const,
  SPARKS = { count: 34, falls: 3.4, seed: 17 } as const,
  SMOKE = {
    count: 16,
    far: 0.5,
    size: 0.34,
    rises: 0.62,
    aside: -0.16,
    seed: 5,
  } as const;
const SOOT = { shade: "62,52,56", lit: "138,118,112", firm: 0.3 } as const;

function glow(c: C, x: number, y: number, r: number, power: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,236,170,${0.95 * power})`);
  g.addColorStop(0.3, `rgba(255,176,70,${0.55 * power})`);
  g.addColorStop(1, "rgba(255,90,30,0)");
  c.save();
  c.globalCompositeOperation = "lighter";
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  c.restore();
}
export function createFireBurst({ molten }: Fire) {
  const some = <T>(
    count: number,
    seed: number,
    make: (i: number, luck: () => number) => T,
  ) => {
    const luck = rng(seed);
    return Array.from({ length: count }, (_, i) => make(i, luck));
  };
  const puffs = paintPuffs(SOOT, SMOKE.seed),
    smoke = some(SMOKE.count, SMOKE.seed, (i, luck) => ({
      way: (i / SMOKE.count + 0.1 * luck()) * Math.PI * 2,
      far: SMOKE.far * (0.3 + 0.9 * luck()),
      size: SMOKE.size * (0.7 + 0.6 * luck()),
      starts: 0.1 + 0.1 * luck(),
      turns: 2.4 * (luck() - 0.5),
      art: puffs[i % puffs.length],
    })),
    // Out of one heart to all sides, highest upward: their feet meet in it,
    // under the ones before them.
    flames = some(FLAMES.count, FLAMES.seed, (i, luck) => {
      const way = (((i * 7) % FLAMES.count) / FLAMES.count - 0.5) * 2 * Math.PI,
        up = (1 + Math.cos(way)) / 2;
      return {
        way: way + 0.25 * (luck() - 0.5),
        tall: mix(FLAMES.low, FLAMES.high, up) * (0.75 + 0.5 * luck()),
        starts: 0.045 * luck(),
        lasts: 0.36 + 0.16 * luck(),
        seed: 100 + i * 5,
      };
    }),
    rolls = some(ROLLS.count, ROLLS.seed, (i, luck) => {
      const way = ((i + 0.9 * luck()) / ROLLS.count) * 2 * Math.PI;
      return {
        way,
        // (Short to the right: there Cindrake's face is.)
        far:
          ROLLS.far * (0.45 + 0.8 * luck()) * (Math.sin(way) > 0.2 ? 0.5 : 1),
        big: ROLLS.big * (0.6 + 0.75 * luck()),
        starts: 0.02 + 0.06 * luck(),
        lasts: 0.3 + 0.14 * luck(),
        seed: 500 + i * 7,
        behind: i % 2 === 0,
      };
    }),
    // Then flames of their own let go, and rise.
    loose = some(LOOSE.count, LOOSE.seed, (i, luck) => ({
      x: (i / (LOOSE.count - 1) - 0.5) * 1.3 + 0.2 * (luck() - 0.5),
      up: 0.1 + 0.45 * luck(),
      tall: 0.24 + 0.22 * luck(),
      starts: 0.16 + 0.14 * luck(),
      seed: 300 + i * 3,
    })),
    sparks = some(SPARKS.count, SPARKS.seed, (_, luck) => ({
      way: (luck() - 0.42) * 3.6,
      fast: 1.2 + 2.6 * luck(),
      lasts: 0.35 + 0.45 * luck(),
      big: 0.009 + 0.011 * luck(),
    }));
  function drawSmoke(c: C, x: number, y: number, size: number, age: number) {
    const drawn = ease(age, BLAST.out - 0.08, BLAST.gone) ** 2;
    for (const it of smoke) {
      const own = age - it.starts;
      if (own <= 0) continue;
      const out = it.far * (1 - (1 - clamp(own / 0.4)) ** 2),
        r =
          it.size *
          size *
          (0.4 + 0.75 * ease(own, 0, 0.45)) *
          (1 - 0.75 * drawn);
      c.save();
      c.globalAlpha =
        0.62 *
        ease(own, 0, 0.14) *
        (1 - ease(age, BLAST.gone - 0.16, BLAST.gone));
      c.translate(
        x +
          (Math.cos(it.way) * out + SMOKE.aside * ease(own, 0, 0.2)) *
            size *
            (1 - drawn),
        y +
          (Math.sin(it.way) * out * 0.8 - SMOKE.rises * ease(own, 0, 0.6)) *
            size *
            (1 - drawn),
      );
      c.rotate(it.turns * age);
      c.drawImage(it.art, -r, -r, 2 * r, 2 * r);
      c.restore();
    }
  }
  function drawFire(c: C, x: number, y: number, size: number, age: number) {
    for (const { turn, far, wide, late } of BREATHS) {
      const own = age - late,
        goes = 1 - (1 - clamp(own / BLAST.full)) ** 2;
      if (own <= 0) continue;
      molten.breath(c, {
        ...{ x, y: y + 0.12 * size, t: age, turn, seed: turn * 9 },
        ...{ wide: wide * goes * size * 0.5, tall: far * goes * size },
        alpha: 1 - ease(own, 0.14, 0.28),
      });
    }
    const burning = flames.flatMap((it): Flame[] => {
      const k = clamp((age - it.starts) / it.lasts);
      if (k <= 0 || k >= 0.86) return [];
      const lives =
        (1 - (1 - clamp(k / 0.3)) ** 2.5) * (1 - ease(k, 0.45, 1) ** 1.5);
      return [
        {
          ...{ x, y: y - 0.25 * k * size, t: age, seed: it.seed },
          // (They are blown out, and then only rise.)
          turn: it.way * (1 - 0.45 * ease(k, 0.2, 1)),
          wide: 0.62 * size * (0.3 + 0.7 * lives),
          tall: it.tall * size * lives,
        },
      ];
    });
    const roll = (it: (typeof rolls)[number]) => {
      const k = clamp((age - it.starts) / it.lasts);
      if (k <= 0 || k >= 0.9) return;
      const out = it.far * (1 - (1 - clamp(k / 0.55)) ** 2.4),
        lives = Math.min(1, k / 0.18) * (1 - ease(k, 0.5, 1));
      // (Its head is ahead, and it streams back into the heart.)
      molten.tail(c, {
        x: x + Math.sin(it.way) * out * size,
        y: y - (Math.cos(it.way) * out * 0.85 + 0.22 * k * k) * size,
        ...{ t: age, seed: it.seed, turn: it.way + Math.PI },
        wide: it.big * size * lives,
        tall: (0.25 + out) * size * lives,
      });
    };
    rolls.filter(({ behind }) => behind).forEach(roll);
    molten.together(c, burning);
    rolls.filter(({ behind }) => !behind).forEach(roll);
    for (const it of loose) {
      const k = clamp((age - it.starts) / LOOSE.lasts),
        lives = Math.sin(Math.PI * k ** 0.7);
      // (Round below: nothing holds them.)
      molten.tail(c, {
        ...{ t: age, seed: it.seed, turn: 0.35 * it.x },
        x: x + it.x * (1 + 0.3 * k) * size,
        y: y - (it.up + 0.5 * k) * size,
        wide: 0.36 * it.tall * size * lives,
        tall: it.tall * size * lives,
      });
    }
  }
  function drawSparks(c: C, x: number, y: number, size: number, age: number) {
    const at = (it: (typeof sparks)[number], t: number) => ({
      x: x + Math.sin(it.way) * it.fast * size * t * (1 - 0.35 * t),
      y: y - (Math.cos(it.way) * it.fast * t - SPARKS.falls * t ** 2) * size,
    });
    c.save();
    c.globalCompositeOperation = "lighter";
    c.lineCap = "round";
    for (const it of sparks) {
      const k = age / it.lasts;
      if (k >= 1) continue;
      const head = at(it, age),
        end = at(it, Math.max(0, age - 0.045));
      for (const [wide, color] of [
        [2.6, `rgba(255,120,30,${0.5 * (1 - k)})`],
        [1, `rgba(255,232,160,${1 - k ** 2})`],
      ] as const) {
        c.lineWidth = it.big * size * wide * (1 - 0.5 * k);
        c.strokeStyle = color;
        c.beginPath();
        c.moveTo(end.x, end.y);
        c.lineTo(head.x, head.y);
        c.stroke();
      }
    }
    c.restore();
  }
  return {
    /** What it throws on everything about it. */
    light: (at: Place, age: number): Lit => ({
      ...{ at, color: [1.9, 0.95, 0.35], reach: 6.4 },
      power: bump(age, 0, BLAST.out + 0.14) * 1.2,
    }),
    /** `from`: where it rolls out of the mouth. */
    draw(c: C, lens: Lens, from: Place, age: number) {
      if (age <= 0 || age >= BLAST.gone) return;
      const { x, y, size } = lands(lens, from),
        shines = ease(age, 0, 0.08) * (1 - ease(age, 0.12, BLAST.out));
      drawSmoke(c, x, y, size, age);
      glow(c, x, y, mix(0.7, 1.7, ease(age, 0, 0.15)) * size, 0.8 * shines);
      drawFire(c, x, y, size, age);
      glow(c, x, y, 0.85 * size, shines);
      drawSparks(c, x, y, size, age);
    },
  };
}
export type FireBurst = ReturnType<typeof createFireBurst>;
