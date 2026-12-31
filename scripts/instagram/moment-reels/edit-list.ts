/**
 * A Reel's edit, frame by frame (README.md here): which tick of the fight each
 * frame of the Reel shows, and how it got there.
 */
import { FPS } from "./plan";
import type { Close, Piece } from "./reel";

export type Shown = {
  /** The round's tick in the picture. */
  tick: number;
  /** played: the fight goes on; held: a photo of it (photo.ts); back: it runs backwards. */
  how: "played" | "held" | "back";
  /** Held closer than it was filmed. */
  close?: Close;
};

/** Frames a rewind stays at one place before it leaps further back: with a new
 * place on every frame it flickers. */
const PLACE = 4;

/** Back through the fight in leaps, `by` ticks a frame on average, running
 * backwards tick by tick at each place. */
function rewound(from: number, to: number, by: number): Shown[] {
  const places = Math.max(1, Math.floor((from - to) / (by * PLACE)));
  return Array.from({ length: places * PLACE }, (_, i) => ({
    tick: from - Math.floor(i / PLACE) * by * PLACE - (i % PLACE),
    how: "back",
  }));
}

function framesOf(piece: Piece): Shown[] {
  if ("play" in piece) {
    const [from, to] = piece.play;
    if (to <= from) throw new Error(`edit: play ${from} to ${to} is no time`);
    return Array.from({ length: to - from }, (_, i) => ({
      tick: from + i,
      how: "played",
    }));
  }
  if ("photo" in piece)
    return Array.from({ length: Math.round(piece.seconds * FPS) }, () => ({
      tick: piece.photo,
      how: "held",
      ...(piece.close && { close: piece.close }),
    }));
  const [from, to] = piece.rewind;
  if (to >= from || piece.by < 1)
    throw new Error(
      `edit: rewind ${from} to ${to} by ${piece.by} goes nowhere`,
    );
  return rewound(from, to, piece.by);
}

export const shownFrames = (edit: Piece[]) => edit.flatMap(framesOf);

/** The stretches of the fight a Reel plays, in order, each once. */
export function playedRuns(edit: Piece[]): [from: number, to: number][] {
  const plays = edit
    .flatMap((piece) => ("play" in piece ? [[...piece.play]] : []))
    .sort(([a], [b]) => a - b) as [number, number][];
  const runs: [number, number][] = [];
  for (const [from, to] of plays) {
    const last = runs.at(-1);
    if (last && from <= last[1]) last[1] = Math.max(last[1], to);
    else runs.push([from, to]);
  }
  return runs;
}

/** The Reel's frames on which a tick of the fight is played. */
export const playedOn = (shown: Shown[], tick: number) =>
  shown.flatMap((s, f) => (s.how === "played" && s.tick === tick ? [f] : []));

/** The Reel's first frame that shows a tick, held or played: never one of the
 * rewind's. -1 when none does. */
export const comesOn = (shown: Shown[], tick: number) =>
  shown.findIndex((s) => s.how !== "back" && s.tick === tick);

/** Cuts inside the fight: frames whose picture does not follow on. */
export const jumpsOf = (shown: Shown[]) =>
  shown.flatMap((s, f) => {
    const before = shown[f - 1];
    if (!before || s.how === "back" || before.how === "back") return [];
    const step = s.tick - before.tick;
    return step === 0 || step === 1 ? [] : [f];
  });
