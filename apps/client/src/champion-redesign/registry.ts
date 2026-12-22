import type { CharacterId } from "@arena/shared";
import type { Facing } from "../animation/controller";
import type { CreaturePart, Mood } from "../creature-design";
import type { Palette } from "../creature-palette";

/**
 * DEMO ONLY: redesigned champions that can stand in for the ones players
 * see. Nothing is registered by default, so the game draws exactly what it
 * drew before; the review scripts (scripts/champion-redesign/) and the
 * harness (`?redesign=1`) switch a design on with `useRedesign`.
 */
export type RedesignView = "down" | "left" | "up";

/** What a design is given to draw one view with. */
export interface RedesignContext {
  /** Right views are the left drawing mirrored, by the renderer. */
  dir: RedesignView;
  palette: Palette;
  /** Prefix for every gradient and clip id the drawing defines. */
  prefix: string;
  mood: Mood;
  /** An eye in the champion's own style, centered on (x, 93). */
  eye: (x: number, ring: string, w: number, h: number) => string;
  /** The skin draws a see-through champion solid (SkinArt.solid). */
  solid: boolean;
  /** False only in a right view, which shows the champion's right side. */
  leftNear: boolean;
}
export type Layers = Partial<Record<CreaturePart, string>>;
export interface Redesign {
  palette: Palette;
  draw: (ctx: RedesignContext) => { layers: Layers; defs: string };
  /** Joints that moved (art units, facing left for the side). */
  pivots?: Partial<
    Record<RedesignView, Partial<Record<CreaturePart, [number, number]>>>
  >;
  /** How far the art reaches below the standard feet line (ground.ts). */
  groundDrop?: number;
  /** Parts that breathe or sway on their own, on top of the rig's motion. */
  motion?: (
    now: number,
    part: (name: CreaturePart) => RigPart | undefined,
    state: { dir: Facing; moving: boolean; attacking: boolean },
  ) => void;
}
/** The few numbers of a rig image a design's own motion may touch. */
export interface RigPart {
  rotation: number;
  scaleX: number;
  scaleY: number;
}

const active = new Map<CharacterId, Redesign>();
/** Bumped at each change, for whatever keeps drawings by champion. */
let version = 0;

/** Draw `id` in this design from now on (null: the game's own drawing). */
export function useRedesign(id: CharacterId, design: Redesign | null) {
  if (design) active.set(id, design);
  else active.delete(id);
  version++;
}
export const redesignOf = (id: CharacterId) => active.get(id);
export const redesignVersion = () => version;
