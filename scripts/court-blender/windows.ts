// What every layout for Blender is made of: windows of the game's px, one
// shape for the duel courts (layout.ts), the raid arenas (raid-layout.ts) and
// the Spire's zones (spire-layout.ts). render.py builds a scene from it.
import { RULES, type Hazard, type Rect } from "../../packages/shared/src/index";
import { BLOCK_PAD } from "../../apps/client/src/court-frame";

/** x0, x1, y0, y1 in the game's px. */
export type Window = [number, number, number, number];
export interface Spot {
  x: number;
  y: number;
}
export interface ModelLayout {
  /** The model's own folder of scripts here. */
  folder: string;
  /** What stops fighters and shots, each on its solid footprint. */
  cover: readonly Rect[];
  hazards: readonly Hazard[];
  /** What each part to render shows. */
  windows: Record<string, Window>;
}

/** The ground a fight is played on. */
export const COURT: Window = [0, RULES.width, 0, RULES.height];

export const windowOf = ({ x, y, w, h }: Rect, pad = 0): Window => [
  x - pad,
  x + w + pad,
  y - pad,
  y + h + pad,
];
/** Each piece of cover's own picture: its footprint and a little room. */
export const coverWindows = (cover: readonly Rect[]) =>
  Object.fromEntries(
    cover.map((foot, i) => [`cover-${i}`, windowOf(foot, BLOCK_PAD)] as const),
  );
/** The smallest window that holds all of these spots. */
export function windowRound(spots: readonly Spot[]): Window {
  const x = spots.map((s) => s.x),
    y = spots.map((s) => s.y);
  return [Math.min(...x), Math.max(...x), Math.min(...y), Math.max(...y)];
}
