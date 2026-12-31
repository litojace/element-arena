/**
 * A Reel's edit, frame by frame (README.md here): which tick of the fight each
 * frame of the Reel shows, and how it got there.
 */
import { FPS } from "./plan";
import type { Piece } from "./reel";

export type Shown = {
  /** The round's tick in the picture. */
  tick: number;
  /** played: the fight goes on; held: a photo of it (photo.ts); back: it runs backwards. */
  how: "played" | "held" | "back";
};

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
    }));
  const [from, to] = piece.rewind;
  if (to >= from || piece.by < 1)
    throw new Error(
      `edit: rewind ${from} to ${to} by ${piece.by} goes nowhere`,
    );
  const frames: Shown[] = [];
  for (let tick = from; tick > to; tick -= piece.by)
    frames.push({ tick: Math.round(tick), how: "back" });
  return frames;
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
