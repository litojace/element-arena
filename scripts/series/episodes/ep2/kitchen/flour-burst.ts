/**
 * The sack bursts: flour rolls out of it in round puffs, lit from above, until
 * the whole picture is white, and thins out again. One flash of white, that
 * comes and goes softly, in no more than one a second.
 */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { FRAME } from "../../../engine/camera";
import { bump, clamp, ease } from "../../../engine/time";
import { lands, type Lens, type Place } from "./lens";
import { paintPuffs, type PuffTones } from "./puffs";

const PUFFS = 64;
/** After the bang's first push it still rolls on, so much of its way a second:
 *  no picture of it stands still. */
const ROLLS_ON = 0.34;
/** Seconds from the bang: all white from, until, and all of it down. */
export const BURST = { white: 0.52, thins: 0.85, gone: 2.4 } as const;
const FLOUR: PuffTones = {
  // (Warm in its shade, its rim as soft as smoke's.)
  shade: "231,212,203",
  lit: "255,254,250",
  firm: 0.3,
};

export function createFlourBurst() {
  const puffs = paintPuffs(FLOUR, 12),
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
      const out = 1 - Math.exp(-own * 5.5) + ROLLS_ON * Math.min(own, 1),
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
      // (Not quite all of it: slow billows are seen in the white.)
      0.8 *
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
