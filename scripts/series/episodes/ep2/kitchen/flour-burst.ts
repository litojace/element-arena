/**
 * The sack bursts: flour rolls out of it in round puffs, lit from above, until
 * the whole picture is white, and thins out again. One flash of white, that
 * comes and goes softly, in no more than one a second.
 */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { FRAME } from "../../../engine/camera";
import { newCanvas } from "../../../engine/paint";
import { bump, clamp, ease } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";

const PUFFS = 64;
/** Seconds from the bang: all white from, until, and all of it down. */
export const BURST = { white: 0.42, thins: 0.85, gone: 2.4 } as const;
const PUFF = 220;

/** A few shapes of one: lumps fused into one ball, white where the lamps reach
 *  it and in its own shade below, its rim soft. */
function paintPuffs() {
  const luck = rng(12);
  const lump = (
    c: CanvasRenderingContext2D,
    { x, y, r }: { x: number; y: number; r: number },
    [middle, rim]: readonly [string, string],
    solid: number,
  ) => {
    const g = c.createRadialGradient(x, y, r * solid, x, y, r);
    g.addColorStop(0, middle);
    g.addColorStop(1, rim);
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  };
  return Array.from({ length: 5 }, () => {
    const { canvas, c } = newCanvas(PUFF * 2, PUFF * 2);
    const lumps = Array.from({ length: 8 }, (_, i) => {
      const way = (i / 8) * Math.PI * 2 + luck() * 0.6,
        off = PUFF * (0.3 + luck() * 0.2);
      return {
        x: PUFF + Math.cos(way) * off,
        y: PUFF + Math.sin(way) * off * 0.85,
        r: PUFF * (0.34 + luck() * 0.14),
      };
    }).sort((a, b) => a.y - b.y);
    const SHADE = ["rgb(224,220,231)", "rgba(224,220,231,0)"] as const,
      LIT = ["rgba(255,255,254,.95)", "rgba(255,255,254,0)"] as const;
    lump(c, { x: PUFF, y: PUFF, r: PUFF * 0.66 }, SHADE, 0.6);
    for (const it of lumps) lump(c, it, SHADE, 0.62);
    // Only on the ball itself: light from above on each lump of it.
    c.globalCompositeOperation = "source-atop";
    for (const it of lumps)
      lump(c, { ...it, y: it.y - it.r * 0.3, r: it.r * 1.05 }, LIT, 0.1);
    lump(c, { x: PUFF, y: PUFF * 0.72, r: PUFF * 0.6 }, LIT, 0);
    return canvas;
  });
}
export function createFlourBurst() {
  const puffs = paintPuffs(),
    luck = rng(47),
    flying = Array.from({ length: PUFFS }, (_, i) => ({
      way: -Math.PI * (0.02 + 0.96 * luck()) + (i % 5 ? 0 : Math.PI * luck()),
      far: 0.5 + luck() * 1.9,
      late: luck() * 0.12,
      size: 0.55 + luck() * 0.75,
      turns: luck() * 6,
      thins: luck() * 0.6,
      art: puffs[i % puffs.length],
    }));
  /** `age` seconds after the bang, at `from` in the room. */
  return (
    c: CanvasRenderingContext2D,
    lens: Lens,
    from: Place,
    age: number,
  ) => {
    if (age <= 0 || age >= BURST.gone) return;
    const { x, y, size } = lands(lens, from);
    c.save();
    for (const it of flying) {
      const own = age - it.late;
      if (own <= 0) continue;
      const out = 1 - Math.exp(-own * 5.5),
        r = size * it.size * (0.18 + 0.82 * out),
        leaves = BURST.thins + it.thins,
        // It slows in the air, then sinks.
        sinks = 0.16 * Math.max(0, own - 0.4) ** 1.4;
      c.globalAlpha =
        ease(own, 0, 0.07) * (1 - ease(own, leaves, leaves + 0.85));
      c.save();
      c.translate(
        x + Math.cos(it.way) * it.far * out * size,
        y + (Math.sin(it.way) * it.far * 0.95 * out + sinks) * size,
      );
      // (It hardly turns: its light stays above it.)
      c.rotate(0.16 * Math.sin(it.turns + own));
      c.drawImage(it.art, -r, -r, r * 2, r * 2);
      c.restore();
    }
    c.globalAlpha =
      0.97 *
      ease(age, BURST.white * 0.35, BURST.white) *
      (1 - ease(age, BURST.thins, BURST.thins + 0.7));
    c.fillStyle = "#faf9f8";
    c.fillRect(0, 0, FRAME.width, FRAME.height);
    c.restore();
  };
}
/** Fine flour still coming down, `much` 0 to 1. */
export function drawFlourFalling(
  c: CanvasRenderingContext2D,
  t: number,
  much: number,
) {
  if (much <= 0) return;
  const luck = rng(90);
  c.save();
  c.fillStyle = "#fffdfa";
  for (let i = 0; i < 90; i++) {
    const x = luck() * FRAME.width,
      lasts = 1.8 + luck() * 1.6,
      k = (t / lasts + luck()) % 1,
      r = 1.6 + luck() * 3.4;
    c.globalAlpha = clamp(much) * 0.8 * bump(k, 0, 1);
    c.beginPath();
    c.arc(
      x + Math.sin(t * 1.3 + i) * 12,
      FRAME.height * (0.2 + 0.65 * k),
      r,
      0,
      7,
    );
    c.fill();
  }
  c.restore();
}
