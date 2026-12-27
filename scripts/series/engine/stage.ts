/** What a scene in the Treehouse hands the film: its script, and where every
 *  body and light is at any moment. An episode writes one of these. */
import type { CharacterId } from "@arena/shared";
import type { FigurePose } from "./figures";
import type { SceneScript } from "./scene";

/** A figure in the room: its feet, its size, and how it is drawn. */
export interface Placed {
  id: CharacterId;
  x: number;
  y: number;
  /** The floor line it is as big as: `heightAt` of it. */
  depth: number;
  /** Upside down, its feet on what is above. */
  hangs?: boolean;
  /** Wound up in its own tail. */
  wound?: boolean;
  /** Before the table, or behind it. */
  before: boolean;
  /** Its shadow falls at its feet. */
  shadow: boolean;
}
export interface Stage {
  script: SceneScript;
  /** The number chalked on the box. */
  boxNumber: number;
  placedAt(t: number): Placed[];
  poseAt(t: number, id: CharacterId): FigurePose;
  /** How far the box has jumped, how it tips, how its lid stands up. */
  boxAt(t: number): { hop: number; tip: number; lid: number };
  lampAt(t: number): { power: number; swing: number };
  /** How bright the ember in a wound tail is. */
  emberAt(t: number): number;
  /** How bright the static is round whoever hangs from the rafter. */
  staticAt(t: number): number;
  /** Whether eyes shine in the dark now, and how each pair does. */
  eyesShow(t: number): boolean;
  eyesAt(t: number, id: CharacterId): { alpha: number; rise: number };
}
