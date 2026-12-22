/**
 * The Storm Twins' skeleton: what hangs behind a twin's bell, its face on it,
 * and what stands on it. boss-vector-twins.ts poses any build, today's or a
 * redesign's (boss-redesign/).
 */
import type { TwinExpr, TwinIndex, TwinPose } from "../../boss-vector-twins";
import type { FaceHead, makeFace } from "../../boss-vector-face";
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
    },
  ): void;
}
type Face = ReturnType<ReturnType<typeof makeFace<TwinExpr>>["face"]>;
export interface TwinBuild {
  /** The bell with its face on it. */
  face(twin: TwinIndex, head: FaceHead, expr: TwinExpr): Face;
  behind(stage: TwinStage): void;
  over(stage: TwinStage): void;
  /** How it shows its anger. */
  temper?: TwinTemper;
}
