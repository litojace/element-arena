import type Phaser from "phaser";
import {
  DRAWN_ENTRANCES,
  drawCollectionEntrance,
  drawCollectionVictory,
  playCollectionEntrance,
  victoryLift,
  victoryStill,
} from "./collection-fx";
import type { HeldMoment } from "./effect-spread";
import { eased } from "../animation/presence-fade";
import { drawAnyParticle, stepParticle, type FxParticle } from "./skin-fx";

/**
 * An Entrance or a Victory as one still moment of its own drawing, for
 * Reduce motion (docs/network-performance.md, "What each graphics level
 * keeps"): what would move is held where it reads best, and only fades in
 * and out. No piece has a hand-made copy here: a scene names its moment
 * itself (`still`), and a burst is run that far and stopped, so a new piece
 * has its still version the day it is added.
 */
type G = Phaser.GameObjects.Graphics;
export type PieceSlot = "entrance" | "victory";

export interface StillView {
  /** How flat the ground is seen, where the caller knows it. */
  flat?: number;
  /** Low graphics: the object itself, without its extras. */
  plain?: boolean;
  /** Who wears it, for a piece that hangs round its head (a Nova's motif). */
  wearer?: StillWearer;
}
/** A fighter in rig units from the piece's origin, its feet line. */
export interface StillWearer {
  /** Its ground to its head top, standing. */
  standing: number;
  headX: number;
  /** The way it faces. */
  angle: number;
}
export interface StillPiece {
  /**
   * Draws it round the origin at scale 1 (a rig unit), the same picture
   * every time: the caller moves, scales and fades its two layers.
   */
  draw(under: G, front: G, view: StillView): void;
  /** How high it raises the fighter's feet, in rig units (Rockslide's pile). */
  lift: number;
  /** It stands behind the fighter's own halo too, never over it. */
  behindHalo?: true;
  /** It stands past its wearer's name, which makes way for it. */
  overPlate?: true;
}

/** The moment held of a piece that names none (s): a burst opened but not
 *  yet thinned; a finale at its best, by 0.9 s (docs/signature-effects.md,
 *  "Three beats": at 1.2 Splashdown's wave had already gone). */
const HELD_AT: Record<PieceSlot, number> = { entrance: 0.2, victory: 0.9 };
/** The moment of its drawing a still piece holds (s). */
const heldAt = (slot: PieceSlot, id: string) =>
  (slot === "entrance" ? DRAWN_ENTRANCES[id]?.still : victoryStill(id)) ??
  HELD_AT[slot];
/** The steps a burst is run in up to its moment. */
const STEP_S = 0.05;

/** How long a still piece shows, its fades included (s), and its fades. */
export const STILL_PIECE_S: Record<PieceSlot, number> = {
  entrance: 2,
  victory: 3,
};
export const STILL_FADE_MS = { in: 350, out: 450 } as const;
/** What a still piece shows, and for how long (effect-spread.ts, heldPast). */
export const heldMoment = (slot: PieceSlot, id: string): HeldMoment => ({
  at: heldAt(slot, id),
  seconds: STILL_PIECE_S[slot],
});

/** How strong a still piece is `t` seconds after it began, 0..1. */
export function stillPieceAlpha(slot: PieceSlot, t: number) {
  const left = STILL_PIECE_S[slot] - t;
  const level = Math.min(
    (t * 1000) / STILL_FADE_MS.in,
    (left * 1000) / STILL_FADE_MS.out,
  );
  return eased(Math.max(0, Math.min(1, level)));
}

/** Graphics that draw nothing: the steps before the moment held. */
export const NONE = new Proxy({}, { get: () => () => NONE }) as unknown as G;

const pieces = new Map<string, StillPiece>();

/** The still version of a piece; the same one each time it is asked for. */
export const stillPiece = (slot: PieceSlot, id: string): StillPiece =>
  kept(`${slot}:${id}`, () =>
    slot === "entrance" ? stillEntrance(id) : stillVictory(id),
  );
/** The piece made for `key`, made once. */
export function kept(key: string, make: () => StillPiece) {
  let piece = pieces.get(key);
  if (!piece) pieces.set(key, (piece = make()));
  return piece;
}

export type Shed = (FxParticle & { age: number })[];
export function drawShed(shed: Shed, under: G, front: G) {
  for (const p of shed)
    if (p.age < p.life)
      drawAnyParticle(p.behind ? under : front, p, 1 - p.age / p.life);
}
/** Runs what `emitAt` sheds up to `end`, in steps. */
export function shedUntil(
  end: number,
  emitAt: (t: number, emit: (p: FxParticle) => void) => void,
): Shed {
  const shed: Shed = [];
  for (let t = 0; t < end - 1e-6; t += STEP_S) {
    emitAt(t, (p) => shed.push({ ...p, age: 0 }));
    for (const p of shed) stepParticle(p, STEP_S);
  }
  return shed;
}

function stillEntrance(id: string): StillPiece {
  const at = heldAt("entrance", id);
  const shed = shedUntil(at, (t, emit) => {
    if (t === 0) playCollectionEntrance(emit, id, 0, 0, 1);
  });
  return {
    lift: 0,
    draw(under, front, { flat, plain }) {
      drawCollectionEntrance(under, id, 0, 0, 1, at, front, flat, plain);
      drawShed(shed, under, front);
    },
  };
}

function stillVictory(id: string): StillPiece {
  const at = heldAt("victory", id);
  const play = (
    under: G,
    front: G,
    t: number,
    dt: number,
    emit: (p: FxParticle) => void,
    view: StillView = {},
  ) =>
    drawCollectionVictory(
      front,
      under,
      emit,
      (rate, d) => Math.random() < rate * d,
      id,
      0,
      0,
      1,
      t,
      dt,
      dt > 0 && t === 0,
      view.flat,
      view.plain,
    );
  const shed = shedUntil(at, (t, emit) => play(NONE, NONE, t, STEP_S, emit));
  return {
    lift: victoryLift(id, at),
    draw(under, front, view) {
      play(under, front, at, 0, () => {}, view);
      drawShed(shed, under, front);
    },
  };
}
