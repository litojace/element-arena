/**
 * What First Tussle draws round Fawnfare (docs/story/finale.md, "T5"),
 * every frame, through the effects engine, from the room's steps alone:
 *
 * - the seven notes of the Octave, held, on their spots;
 * - a hello star when you hit it, and stars round its fork while it is dizzy;
 * - bonk: a small ring where the two touch, and the gap at the top of the
 *   ring lights for the eighth note;
 * - the note: rings out through seven colours, coming back as one, green.
 *
 * Everything fades in and out. Reduce motion: the same marks, still, and no
 * shake.
 */
import {
  FIRST_TUSSLE,
  type TussleStep,
} from "../../../../../packages/shared/src/story/first-tussle";
import {
  OCTAVE_NOTES,
  noteSpot,
} from "../../../../../packages/shared/src/story/octave";
import type { Fx } from "../../fx-engine";
import type { BodyFrame } from "../bodies/body-drawing";
import { EIGHTH_COLOUR, NOTE_COLOURS } from "../octave/note-colours";
import { noteName } from "../octave/note-words";
import type { StepLine } from "./step-line";

/** Its numbers (s, world px). */
export const TUSSLE_FX = {
  spot: 44,
  bonkRing: { seconds: 0.45, from: 12, to: 46 },
  gap: { fadeIn: 0.6, breath: 1.6 },
  rings: { apart: 0.07, seconds: 0.9, reach: 420 },
  back: { at: 0.55, seconds: 0.85 },
  shake: [220, 0.003] as const,
};
const FLAT = 0.65;
const CREAM = 0xfff4d6;
/** Under a held note, so its colour reads on any floor. */
const BED = 0x1c1712;
const TAU = Math.PI * 2;
const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** Light over a life `u` (0–1): in over its first fifth, out over the rest. */
const fade = (u: number) =>
  u <= 0 || u >= 1 ? 0 : Math.min(1, u / 0.2, (1 - u) / 0.6);

interface Anchors {
  forkTip: { x: number; y: number };
}
/** The step a scene has already lettered (its own start). */
const lettered = new WeakMap<Fx, number>();
/** Where the words stand: over the two of you, clear of the health bar. */
const WORD_ABOVE = { bonk: 118, note: 150 };

export function drawTussle(
  frame: BodyFrame,
  line: StepLine<TussleStep>,
  anchors: Anchors | undefined,
) {
  const { fx, state, time, clock, reduced } = frame;
  const { now } = line.at(time);
  const age = Math.max(0, time - now.since);
  const beat = reduced ? 0.5 : 0.5 + 0.5 * Math.sin(clock * 1.6);
  OCTAVE_NOTES.forEach((_, i) => heldNote(fx, i, 0.75 + 0.25 * beat));
  if (now.step === "dizzy" && anchors)
    dizzyStars(fx, anchors.forkTip, age, reduced ? 0 : clock);
  if (now.step !== "bonk" && now.step !== "note") return;
  const you = state.players.find((p) => !p.body);
  if (!you) return;
  const touch = { x: (frame.x + you.x) / 2, y: (frame.y + you.y) / 2 };
  if (lettered.get(fx) !== now.since) {
    lettered.set(fx, now.since);
    firstFrame(frame, now.step, touch);
  }
  if (now.step === "bonk") {
    touchRing(fx, touch, age);
    gapLight(fx, age, clock, reduced);
  } else noteRings(fx, touch, age, reduced);
}

/** What happens once as the hit lands, and once as the note sounds. */
function firstFrame(
  { fx, reduced, word }: BodyFrame,
  step: "bonk" | "note",
  { x, y }: { x: number; y: number },
) {
  if (step === "note" && !reduced) fx.shake(...TUSSLE_FX.shake);
  word({
    look: step,
    text: step === "bonk" ? "bonk." : `${noteName(OCTAVE_NOTES.length)}!`,
    x,
    y: y - WORD_ABOVE[step],
  });
}

/** A lit spot: its colour on the floor, and a note head in it. */
function heldNote(fx: Fx, index: number, light: number) {
  const { x, y } = noteSpot(index),
    colour = NOTE_COLOURS[index],
    r = TUSSLE_FX.spot;
  const g = fx.floorSolid;
  // A dark bed first: DO's brown would be lost on a sandstone floor.
  g.fillStyle(BED, 0.42).fillEllipse(x, y, r * 2 + 6, r * 2 * FLAT + 6);
  g.fillStyle(colour, 0.2 * light).fillEllipse(x, y, r * 2, r * 2 * FLAT);
  g.lineStyle(3, colour, 0.8 * light).strokeEllipse(x, y, r * 2, r * 2 * FLAT);
  g.fillStyle(colour, 0.85 * light).fillEllipse(x - 4, y + 7, 17, 12);
  g.lineStyle(3, colour, 0.85 * light).lineBetween(x + 3, y + 6, x + 3, y - 15);
}

/** Three small stars going round its fork; still, they only fade. */
function dizzyStars(
  fx: Fx,
  at: { x: number; y: number },
  age: number,
  turn: number,
) {
  const { seconds } = FIRST_TUSSLE.dizzy;
  const light = Math.min(clamp(age / 0.2), clamp((seconds - age) / 0.25));
  for (let i = 0; i < 3; i++) {
    const a = turn * 4 + (i / 3) * TAU;
    star(
      fx,
      at.x + Math.cos(a) * 17,
      at.y - 3 + Math.sin(a) * 6,
      4.5,
      CREAM,
      light,
    );
  }
}
function star(
  fx: Fx,
  x: number,
  y: number,
  r: number,
  colour: number,
  alpha: number,
) {
  const points = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * TAU - Math.PI / 2,
      d = i % 2 ? r * 0.42 : r;
    return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d };
  });
  fx.solid.fillStyle(colour, alpha).fillPoints(points, true);
}

/** bonk. A small ring, once: then everything holds. */
function touchRing(fx: Fx, at: { x: number; y: number }, age: number) {
  const n = TUSSLE_FX.bonkRing;
  const u = age / n.seconds;
  const light = fade(u);
  if (light <= 0) return;
  const out = 1 - (1 - clamp(u)) ** 3;
  fx.solid
    .lineStyle(3, CREAM, 0.9 * light)
    .strokeCircle(at.x, at.y, n.from + (n.to - n.from) * out);
}

/** The top of the ring, where the eighth note belongs, asks for it. */
function gapLight(fx: Fx, age: number, clock: number, reduced: boolean) {
  const { x, y } = noteSpot(0),
    n = TUSSLE_FX.gap;
  const breath = reduced ? 1 : 0.7 + 0.3 * Math.sin((clock / n.breath) * TAU);
  const light = clamp(age / n.fadeIn) * breath;
  const r = TUSSLE_FX.spot + 12;
  fx.essential(() => fx.glow(x, y, r * 1.5, EIGHTH_COLOUR, 0.4 * light, true));
  fx.floorSolid
    .lineStyle(5, EIGHTH_COLOUR, 0.95 * light)
    .strokeEllipse(x, y, r * 2, r * 2 * FLAT);
}

/** DO! Out through the seven colours, and back as one. */
function noteRings(
  fx: Fx,
  at: { x: number; y: number },
  age: number,
  reduced: boolean,
) {
  const { rings, back } = TUSSLE_FX;
  [...NOTE_COLOURS].forEach((colour, i) => {
    const u = (age - i * rings.apart) / rings.seconds;
    const light = fade(u);
    if (light <= 0) return;
    // Still: each colour's ring at its own place, only its light moving.
    const k = reduced ? (i + 1) / 8 : 1 - (1 - clamp(u)) ** 2;
    ring(fx, at, 20 + rings.reach * k, colour, 6 - 3 * k, 0.9 * light);
  });
  const u = (age - back.at) / back.seconds;
  const light = fade(u);
  if (light <= 0) return;
  const k = reduced ? 0.3 : (1 - clamp(u)) ** 2;
  ring(fx, at, 30 + rings.reach * 0.8 * k, EIGHTH_COLOUR, 7, light);
  fx.glow(at.x, at.y, 90, EIGHTH_COLOUR, 0.45 * light);
}
function ring(
  fx: Fx,
  at: { x: number; y: number },
  radius: number,
  colour: number,
  width: number,
  alpha: number,
) {
  fx.floorSolid
    .lineStyle(width, colour, alpha)
    .strokeEllipse(at.x, at.y + 14, radius * 2, radius * 2 * FLAT);
}
