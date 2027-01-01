/**
 * The burning chestnut goes off in the oven: one ball of fire rolls out of the
 * mouth, throws sparks and glowing crumbs and tears to smoke, which the oven
 * draws in again. Light and fire swell and fade; nothing flashes.
 */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { bump, ease, mix } from "../../../engine/time";
import { createFireball } from "./fireball";
import { drawGlowingCrumbs } from "./glowing-crumbs";
import { lands, type Lens, type Place } from "./lens";
import { drawSmokeWisps } from "./smoke-wisps";
import type { Lit } from "./surfaces";

type C = CanvasRenderingContext2D;
/** Seconds: the fire is out. */
const OUT = 0.5;
const SPARKS = { count: 34, falls: 3.4, seed: 17 } as const;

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
export function createFireBurst() {
  const ball = createFireball(),
    luck = rng(SPARKS.seed),
    sparks = Array.from({ length: SPARKS.count }, () => ({
      way: (luck() - 0.42) * 3.6,
      fast: 1.2 + 2.6 * luck(),
      lasts: 0.35 + 0.45 * luck(),
      big: 0.009 + 0.011 * luck(),
    }));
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
      power: bump(age, 0, OUT + 0.14) * 1.2,
    }),
    /** `from`: where it rolls out of the mouth. */
    draw(c: C, lens: Lens, from: Place, age: number) {
      if (age <= 0) return;
      const { x, y, size } = lands(lens, from),
        shines = ease(age, 0, 0.08) * (1 - ease(age, 0.12, OUT));
      drawSmokeWisps(c, lens, from, age);
      glow(c, x, y, mix(0.7, 1.7, ease(age, 0, 0.15)) * size, 0.8 * shines);
      drawGlowingCrumbs(c, lens, from, age);
      ball.draw(c, lens, from, age);
      glow(c, x, y, 0.8 * size, 0.6 * shines);
      drawSparks(c, x, y, size, age);
    },
  };
}
export type FireBurst = ReturnType<typeof createFireBurst>;
