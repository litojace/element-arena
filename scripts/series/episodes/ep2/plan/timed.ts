/** The shots with their recorded lines and their times in the film. */
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { fileURLToPath } from "node:url";
import { SHOTS, type Shot } from "./shots";

export interface Recorded {
  id: string;
  who: string;
  text: string;
  seconds: number;
}
const ORDER =
  "../../../../../docs/art/story-voices/film-elevenlabs/episode-2/order-final.json";
export const recorded: readonly Recorded[] = (
  JSON.parse(
    readFileSync(fileURLToPath(new URL(ORDER, import.meta.url)), "utf8"),
  ) as (Omit<Recorded, "id"> & { file: string })[]
).map((it) => ({ ...it, id: basename(it.file, ".mp3") }));

export interface TimedShot extends Omit<Shot, "lines"> {
  /** Counted from 1. */
  number: number;
  /** In seconds of the film. */
  at: number;
  lasts: number;
  /** When each line starts, in seconds of the shot. */
  lines: readonly (Recorded & { from: number })[];
}
/** Before a first word if the shot says nothing. */
const OPENS = 0.1;

export function timedShots(): TimedShot[] {
  let at = 0;
  return SHOTS.map((shot, i) => {
    let from = Math.min(shot.opens ?? OPENS, shot.quiet);
    const lines = (shot.lines ?? []).map((id) => {
      const line = recorded.find((it) => it.id === id);
      if (!line) throw new Error(`Shot ${i + 1}: no recording of "${id}"`);
      const placed = { ...line, from };
      from += line.seconds;
      return placed;
    });
    const lasts = shot.quiet + lines.reduce((sum, it) => sum + it.seconds, 0),
      timed = { ...shot, number: i + 1, at, lasts, lines };
    at += lasts;
    return timed;
  });
}
export const clock = (seconds: number) => {
  const s = Math.round(seconds * 10) / 10;
  return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`;
};
