import { mixColour } from "../animation/colour-cycle";
import { passingLight, smoothstep } from "../animation/fade-curves";
import { EIGHTH_COLOUR, NOTE_COLOURS } from "../story/octave/note-colours";
import { auraTurn } from "./aura-turn";
import { leafNote } from "./leaf-note";
import type { Ctx, G } from "./raid-aura-fx";
import { disc } from "./signature/shapes";

/**
 * The Eighth Note aura (the story's finale, "The Eighth Note"): seven thin
 * lines round the feet, one in each Keeper's colour, that draw together and
 * meet in one green line. Seven lights climb over them like a scale, and
 * where the lines meet stands the eighth note, its flag a new leaf.
 *
 * The scale plays without a sound: a light passes from the lowest to the
 * highest, crossfading (never a blink), and when it reaches the eighth the
 * green runs out along all seven lines. Low keeps the lines, the lights and
 * the note; Reduce motion holds them still. These are its Mythical finish, in
 * place of the generic flourish.
 */
export const EIGHTH_NOTE_AURA_ID = "eighth-note-aura";
const TAU = Math.PI * 2;
/** The band of lines: how far out, and how far apart they lie at its widest. */
const RADIUS = 51,
  APART = 2.7;
const NOTES = NOTE_COLOURS.length + 1;
/** The scale's eight beats, ms, with a rest after the last. */
const BEAT = 620,
  BEATS = NOTES + 2;
const CORNERS = 44;
/** How many short strokes the green thins over, to each side. */
const MEET = 9;
const INK = 0x1b1626;

/** How far apart the lines lie at angle `a` from where they meet, 0 to 1. */
export const spreadAt = (a: number) => {
  const off = Math.abs(((((a + Math.PI) % TAU) + TAU) % TAU) - Math.PI);
  return smoothstep(0.12, 2.1, off);
};
/** How brightly note `i` (0 to 7) sounds at `now`, 0 to 1. */
export const sounding = (now: number, i: number) =>
  passingLight((now / BEAT) % BEATS, i, BEATS);

/** One light of the scale: a small lit ball in its colour. */
function light(
  g: G,
  x: number,
  y: number,
  r: number,
  colour: number,
  a: number,
) {
  g.fillStyle(INK, 0.85 * a);
  disc(g, x, y, r + 1.1);
  g.fillStyle(mixColour(colour, INK, 0.22), a);
  disc(g, x, y, r);
  g.fillStyle(colour, a);
  disc(g, x - r * 0.12, y - r * 0.14, r * 0.8);
  g.fillStyle(0xffffff, 0.85 * a);
  disc(g, x - r * 0.32, y - r * 0.36, r * 0.32);
}

/** Draw the Eighth Note aura (the Ctx every aura gets, collection-fx.ts). */
export function drawEighthNoteAura(c: Ctx, now: number, lavish: boolean) {
  const { g, x, y, flat, reduced } = c;
  const rich = lavish && !reduced,
    turn = auraTurn(c.t) + Math.PI * 0.3,
    /** The green running out from the eighth, 0 to 1. */
    together = reduced ? 0 : sounding(now, NOTES - 1);
  const on = (a: number, r: number) => ({
    x: x + Math.cos(turn + a) * r,
    y: y + Math.sin(turn + a) * r * flat,
  });
  // The dark under the lines, so they read on a light court too: one band,
  // out along its outer edge and back along its inner one.
  const edge = (way: number) =>
    Array.from({ length: CORNERS + 1 }, (_, k) => {
      const a = (k / CORNERS) * TAU;
      return on(a, RADIUS + way * (2.4 + 3.4 * APART * spreadAt(a)));
    });
  g.fillStyle(INK, 0.42).fillPoints([...edge(1), ...edge(-1).reverse()], true);
  // The seven lines.
  NOTE_COLOURS.forEach((colour, i) => {
    const lit = Math.max(reduced ? 0 : sounding(now, i), together);
    g.lineStyle(1.7 + 0.7 * lit, colour, 0.78 + 0.22 * lit).strokePoints(
      Array.from({ length: CORNERS }, (_, k) => {
        const a = (k / CORNERS) * TAU;
        return on(a, RADIUS + (3 - i) * APART * spreadAt(a));
      }),
      true,
    );
  });
  // Where they meet they are one, in the eighth's green.
  for (let i = -MEET; i < MEET; i++) {
    const a = i / MEET,
      p = on(a * 0.95, RADIUS),
      q = on((a + 1 / MEET) * 0.95, RADIUS);
    g.lineStyle(
      3.8,
      EIGHTH_COLOUR,
      1 - smoothstep(0.25, 1, Math.abs(a + 0.5 / MEET)),
    );
    g.lineBetween(p.x, p.y, q.x, q.y);
  }
  // The scale, climbing from the lowest light to the eighth.
  for (let i = 0; i < NOTES; i++) {
    const a = ((i + 1) / NOTES) * TAU,
      near = Math.sin(turn + a),
      layer = c.front && near > 0 ? c.front : g,
      d = 1 + 0.16 * near,
      f = 0.86 + 0.14 * near,
      lit = reduced ? 0 : sounding(now, i),
      floor = on(a, RADIUS),
      up = c.lift + 5 + i * 3.4 + 2.5 * lit;
    if (rich && lit > 0.02) {
      const k = 0.4 + 0.6 * lit;
      g.lineStyle(1.8, NOTE_COLOURS[i] ?? EIGHTH_COLOUR, 0.8 * lit);
      g.strokeEllipse(floor.x, floor.y, 30 * k, 30 * k * flat, 24);
    }
    if (i < NOTES - 1)
      light(
        layer,
        floor.x,
        floor.y - up,
        (3.7 + 1.2 * lit) * d,
        NOTE_COLOURS[i],
        f,
      );
    else {
      leafNote(layer, floor.x, floor.y - up * 0.5, (6.6 + 1.2 * lit) * d, f, {
        sway: reduced ? 0 : 0.07 * Math.sin(now / 700),
      });
    }
  }
  return true;
}
