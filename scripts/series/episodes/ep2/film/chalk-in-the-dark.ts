/** Something writes in the dark: each stroke of the chalk as a small word in the
 *  captions' hand, low by the box, with a few specks of its dust sinking there. */
import { rng } from "../../../../../apps/client/src/lobby-dens/kit";
import { drawCaptions } from "../../../engine/captions";
import { ease } from "../../../engine/time";
import { BENCH, BOX_LAST } from "../kitchen-map";
import { lands, type Lens } from "../kitchen/lens";
import type { Pen } from "../kitchen/materials";

/** Fainter than what is said: it is barely heard. */
const WORD = { text: "scritch...", size: 50, faint: 0.75 } as const;
/** Where each stands from the box's side, in the picture's pixels. */
const PLACES = [
  { x: -40, y: 118 },
  { x: 60, y: 166 },
] as const;
const luck = rng(59),
  SPECKS = Array.from({ length: 16 }, (_, i) => ({
    ...{ stroke: i % 2, late: 0.08 + 0.5 * luck(), x: 150 * (luck() - 0.5) },
    ...{ falls: 60 + 50 * luck(), big: 1.6 + 1.6 * luck() },
  }));
const SINKS = 1;

/** The place all eyes go to: the box's side to us. */
const theChalk = (lens: Lens) =>
  lands(lens, { ...BOX_LAST, x: BOX_LAST.x + 0.3, up: BENCH.tall + 0.2 });

/** `strokes`: from when to when each of them is heard. */
export function drawChalkInTheDark(
  c: Pen,
  t: number,
  lens: Lens,
  strokes: readonly (readonly [from: number, to: number])[],
) {
  const { x, y } = theChalk(lens);
  c.save();
  drawCaptions(
    c,
    t,
    strokes.map(([from, to], i) => ({
      ...{ text: WORD.text, from, to, y: y + PLACES[i].y },
      sound: {
        x: x + PLACES[i].x,
        size: WORD.size,
        tilt: 0,
        faint: WORD.faint,
      },
    })),
  );
  c.fillStyle = "#f4f1ea";
  for (const { stroke, late, x: aside, falls, big } of SPECKS) {
    const age = t - strokes[stroke][0] - late;
    if (age <= 0 || age >= SINKS) continue;
    c.globalAlpha = 0.85 * ease(age, 0, 0.15) * (1 - ease(age, 0.6, SINKS));
    c.beginPath();
    c.arc(
      x + aside + 5 * Math.sin(5 * age + aside),
      y + 45 + falls * age,
      big,
      0,
      7,
    );
    c.fill();
  }
  c.restore();
}
