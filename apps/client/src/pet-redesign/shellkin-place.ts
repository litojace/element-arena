import type { BodyView } from "../pets/pet-bodies";
import { f } from "./kit";

/**
 * Where Shellkin's shell, legs and head are in each view: the body
 * (shellkin.ts) and what it wears (worn/shellkin.ts) are both placed by it.
 */
/** The shell and the shadow in each view: as wide and as high as version 1's. */
export const SHELL = {
  front: { x: 50, half: 34.4, top: 36.2 },
  turned: { x: 54.6, half: 31.6, top: 40.2 },
  side: { x: 62.4, half: 30.8, top: 41.4 },
};
/** What the shell's plates are drawn on: a shell this wide and high. */
export const DRAWN = { x: 50, half: 31.4, top: 28 };
/** Where the dome meets the rim. */
export const BASE = 74;
export type Seen = keyof typeof SHELL;
/** The shell the legs and the shadow below were drawn under. */
const STOOD: Record<Seen, { x: number; half: number }> = {
  front: { x: 50, half: 31.4 },
  turned: { x: 56, half: 30 },
  side: { x: 63.6, half: 29.4 },
};
/** How much wider the shell is than that one. */
export const wide = (view: Seen) => SHELL[view].half / STOOD[view].half;
/** Where a leg drawn at `x` stands: spread as the shell is. */
export const out = (x: number, view: Seen) =>
  f(SHELL[view].x + (x - STOOD[view].x) * wide(view));

/** The head's size, of the one drawn above: small enough to leave the shell. */
export const HEAD_SIZE = 0.92;
/** What it is sized about (its chin, in profile its nose), and how far it sinks. */
const PINNED: Record<Seen, { x: number; y: number; sink: number }> = {
  front: { x: 50, y: 82.4, sink: 1.6 },
  turned: { x: 36, y: 83, sink: 1.6 },
  side: { x: 2.8, y: 69.5, sink: 2 },
};
/** Where a point of the drawn head is. */
export const seat = (view: Seen, x: number, y: number) => {
  const pin = PINNED[view];
  return {
    x: f(pin.x + (x - pin.x) * HEAD_SIZE),
    y: f(pin.y + (y - pin.y) * HEAD_SIZE + pin.sink),
  };
};
export const joint = (view: Seen, x: number, y: number): [number, number] => {
  const at = seat(view, x, y);
  return [at.x, at.y];
};
/** The drawn head, or what is on it, in its place. */
export const seated = (view: Seen, svg: string) => {
  const o = seat(view, 0, 0);
  return `<g transform="translate(${o.x} ${o.y}) scale(${HEAD_SIZE})">${svg}</g>`;
};
/** Its head's outline from the front, before it is put in its place (`seated`). */
export const HEAD =
  "M50 46.6C62 46.6 69.6 53.6 70 63.4C70.6 74.8 62.4 82.4 50 82.4C37.6 82.4 29.4 74.8 30 63.4C30.4 53.6 38 46.6 50 46.6Z";
/** Three-quarters round: the same head, its middle moved left. */
export const HEAD_TURNED =
  "M36 47.4C47.6 47.4 54.8 54.4 55.2 64C55.8 75.4 48 83 36 83C24 83 16.2 75.4 16.8 64C17.2 54.4 24.4 47.4 36 47.4Z";
/** The shell as a view shows it. */
export const SHELL_SEEN: Record<BodyView, Seen> = {
  front: "front",
  front3q: "turned",
  side: "side",
  back3q: "turned",
  back: "front",
};
/** A point of the drawn shell (its middle x 50, its plates on DRAWN), on this one. */
export const onShell = (view: BodyView, x: number, y: number) => {
  const { x: mid, half, top } = SHELL[SHELL_SEEN[view]];
  return [
    f(mid + ((x - DRAWN.x) / DRAWN.half) * half),
    f(BASE - ((BASE - y) * (BASE - top)) / (BASE - DRAWN.top)),
  ] as const;
};
