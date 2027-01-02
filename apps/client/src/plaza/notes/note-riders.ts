/**
 * The notes the fountain's jets carry (docs/keeper-notes.md, "What you see").
 * Each floats just over its crest, whole and over all the water: it grows and
 * fades in once the jet has lifted it clear of the notes on the rim, and
 * shrinks and fades out before the falling jet would lay it on them.
 *
 * Reduce motion: the note stands over its light and fades.
 */
import { NOTE_IDS } from "../../../../../packages/shared/src/keeper-notes";
import { fadeInOut, smoothstep } from "../../animation/fade-curves";
import {
  type Basin,
  jetPlace,
  NOTE_FOOT,
  NOTE_HEAD,
  rimClear,
} from "./note-places";
import { jetRise, LEAP_S, type Spout, waver } from "./note-jets";
import { drawMark, type NoteLook, type NoteMark } from "./notes-art";

type G = CanvasRenderingContext2D;

/** Its foot over the crest, and how far it dips and lifts there (px). */
const AFLOAT = { over: 3, bob: 1.4 };
/** Its size as it comes and as it goes. */
const LEAST = 0.55;

/** The top of the highest note a jet of `height` carries: the scale's ends
 * stand farthest up the screen. */
export const jetsTop = (F: Basin, height: number) =>
  jetPlace(F, NOTE_IDS[0]!).y -
  height -
  (AFLOAT.over + AFLOAT.bob + NOTE_FOOT + NOTE_HEAD);

/** A riding note now: its foot, its size and how plainly it is seen. */
export function riderAt(F: Basin, p: Spout, time: number) {
  const clear = rimClear(F, p.id) + AFLOAT.bob - AFLOAT.over,
    seen = Math.max(
      ...p.leaps.map(({ age, height }) =>
        smoothstep(clear, height * 0.94, height * jetRise(age)),
      ),
    );
  return {
    x: p.x + waver(1, time, p.seed),
    foot: p.y - p.h - AFLOAT.over + Math.sin(time * 8) * AFLOAT.bob,
    size: LEAST + (1 - LEAST) * seen,
    seen,
  };
}

/** Every riding note, from left to right: no note's flag covers the next
 * one's. Drawn after all the water and the notes on the rim; returns them as
 * they were drawn. */
export function drawRiders(
  g: G,
  F: Basin,
  spouts: readonly Spout[],
  time: number,
  o: NoteLook,
): NoteMark[] {
  const marks = spouts.map((p) =>
    o.reduced ? stillRider(F, p) : ridingMark(F, p, time),
  );
  for (const mark of marks) drawMark(g, mark, o);
  return marks;
}
function ridingMark(F: Basin, p: Spout, time: number): NoteMark {
  const { x, foot, size, seen } = riderAt(F, p, time);
  return { id: p.id, x, y: foot - NOTE_FOOT * size, alpha: seen, size };
}
function stillRider(F: Basin, p: Spout): NoteMark {
  const seen = Math.max(
    ...p.leaps.map(({ age }) => fadeInOut(age / LEAP_S, 0.2, 0.4)),
  );
  return {
    id: p.id,
    x: p.x,
    y: p.y - rimClear(F, p.id) - NOTE_FOOT,
    alpha: seen,
    size: 1,
  };
}
