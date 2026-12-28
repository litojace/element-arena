/**
 * The Storm Twins' skeleton: what hangs behind a twin's bell, its face on it,
 * and what stands on it. boss-vector-twins.ts poses any build, today's or a
 * redesign's (boss-redesign/).
 */
import type {
  TwinCue,
  TwinExpr,
  TwinIndex,
  TwinPose,
} from "../../boss-vector-twins";
import type { FaceHead, FacePlacement, FaceView } from "../../boss-vector-face";
import type { overShade } from "../kit/shade";
import type { TwinTemper } from "./temper";

/** What a twin's parts are laid with, this frame. */
export interface TwinStage {
  q: TwinPose;
  twin: TwinIndex;
  /** Which way its bell is turned (radians from the camera). */
  yaw: number;
  /** Lay a piece at (u across, v down) from the bell's middle, turning with it. */
  raw(
    key: string,
    piece: string,
    u: number,
    v: number,
    o?: {
      rot?: number;
      sx?: number;
      sy?: number;
      alpha?: number;
      /** Nearer the camera than the bell's middle by this. */
      dz?: number;
      glow?: boolean;
      /** Its colors times this. */
      tint?: number;
    },
  ): void;
}
/** What tells whether the two are on each other. */
export type JoinCue = Pick<
  TwinCue,
  "dead" | "down" | "exposed" | "stagger" | "tied" | "partner"
>;
/** How a shade falls on the floor (../kit/shade.ts). */
export type Cast = NonNullable<Parameters<typeof overShade>[3]>;
export interface TwinBuild {
  /** Its face on its bell (today's brings the bell too), and the view it is in. */
  face(
    twin: TwinIndex,
    head: FaceHead,
    expr: TwinExpr,
  ): { placements: FacePlacement[]; view: FaceView };
  behind(stage: TwinStage): void;
  over(stage: TwinStage): void;
  /** How low in its bell its core is, of its size: today's when left out. */
  core?: number;
  /** How it shows its anger. */
  temper?: TwinTemper;
  /** Where its floor is, if not always its own, and how much shade it casts. */
  stands?(cue: TwinCue & { x: number; y: number }): {
    x: number;
    y: number;
    shade: number;
  };
  /** Where its current leaves it, from its bell's middle, if not its core. */
  plug?(twin: TwinIndex, yaw: number): { x: number; y: number };
  /** The rim it swings and throws a chain off: its middle, from its bell's, and half its width. */
  rim?(twin: TwinIndex): { x: number; y: number; wide: number };
  /** The bend of the crook it holds their rope by, from its bell's middle. */
  crook?(twin: TwinIndex, q: TwinPose, yaw: number): { x: number; y: number };
  /** When Fizz is on Crackle, and so drawn over him: once beaten, or as told. */
  joins?: boolean | ((cue: JoinCue) => boolean);
  /** Their page has their shade on the floor: today's oval is left out. How it falls, if not as under a floating bell. */
  shade?: boolean | Cast;
}
