/**
 * Who plays "Open-mic night" (spotlight.ts), and how: everything in the scene
 * that is measured on the champions' bodies. The scene is one; each redrawing
 * of the champions gets a cast of its own.
 */
import type { CharacterId } from "../../../packages/shared/src/index";
import type { SkinLook } from "../../../apps/client/src/creature-design";
import type { BentArms } from "../bent-arms";
import type { Pose } from "../pose";
import type { Fig } from "../v7/kit";
import type { castShadows } from "./shadows";

export type Point = { x: number; y: number };
/** Where a singer stands, how tall, and the light behind it. */
export type Spot = Required<Pick<Fig, "x" | "y" | "h" | "light">>;
export type Singer = { id: CharacterId; fig: Fig; z: number };
/** An arm that holds up a glow stick, seen from behind. */
export type StickArm = { pose?: Pose; arms?: BentArms; paw: Point };

/** Throws a figure's shadows, one per lamp. */
export type ThrowShadows = typeof castShadows;

export type Cast = {
  singers: (stage: Record<"left" | "middle" | "right", Spot>) => Singer[];
  /** Where the speakers' cable leaves Voltkit's tail, in its art's units. */
  plug: Point;
  /** The sparks off that tail: [right, down, size] from the plug in safe heights, and a tilt. */
  zaps: [number, number, number, number][];
  /** The song: [right of the middle, up, size] in safe heights, a color and a tilt. */
  notes: [number, number, number, string, number][];
  /** The shadows on the stage: how a figure throws its own, and their color. */
  shadows: { throw: ThrowShadows; color: string };
  /** How far a champion's soles stand above the y fig() places it by, as a share of its height. */
  soles: (id: CharacterId) => number;
  /** The arm on one side (-1 our left, 1 our right) of a fan with a stick. */
  stickArm: (id: CharacterId, side: number, skin: SkinLook | null) => StickArm;
};
