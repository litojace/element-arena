/*
 * What a fighter wears on the Plaza with Reduce motion: its skin's effects at
 * one moment (skins/still-skin.ts), and its Entrance or Victory as a still
 * picture that fades in and out (skins/still-piece.ts), as in a match
 * (animation/rig.ts). Drawn by plaza-cosmetics.ts.
 */
import {
  STILL_PIECE_S,
  stillPiece,
  stillPieceAlpha,
  type PieceSlot,
} from "../skins/still-piece";
import type { Box } from "../skins/face-guard";
import { restOffFace, runUp, type Chance } from "../skins/still-skin";
import { stepParticle, type FxParticle } from "../skins/skin-fx";

type Ctx = CanvasRenderingContext2D;
type Layer = Parameters<ReturnType<typeof stillPiece>["draw"]>[0];
type Shed = (FxParticle & { age: number })[];

/** What each look sheds, held, round the fighter's origin. */
const shed = new Map<string, Shed>();
/**
 * What a look has in the air at the moment held, at (x, y). `key`: the look
 * and the way it faces; `face`: the fighter's, seen so (none from behind);
 * `draw` runs the skin's effects once, `emit` taking what they shed.
 */
export function heldShed(
  key: string,
  x: number,
  y: number,
  face: Box | undefined,
  draw: (
    now: number,
    dt: number,
    emit: (p: FxParticle) => void,
    chance: Chance,
  ) => void,
): Shed {
  let held = shed.get(key);
  if (!held) {
    const all: Shed = [];
    runUp((now, dt, chance) => {
      draw(now, dt, (p) => all.push({ ...p, age: 0 }), chance);
      for (const p of all) stepParticle(p, dt);
    });
    const inAir = all.filter((p) => p.age < p.life);
    held = restOffFace(inAir, face).map((p) => ({
      ...p,
      x: p.x - x,
      y: p.y - y,
    }));
    shed.set(key, held);
  }
  return held.map((p) => ({ ...p, x: p.x + x, y: p.y + y }));
}

/** An Entrance or Victory under way: `t` seconds since it began. */
export interface PlazaPiece {
  slot: PieceSlot;
  id: string;
  t: number;
}
export const stillPieceOver = (slot: PieceSlot, t: number) =>
  t > STILL_PIECE_S[slot];

/** Draws one side of a still piece at its strength now, `at` its origin. */
export function drawPlazaPiece(
  g: Ctx,
  to: Layer,
  { slot, id, t }: PlazaPiece,
  at: { x: number; y: number; sc: number },
  side: "behind" | "front",
  view: { flat: number; plain: boolean },
) {
  g.save();
  g.globalAlpha *= stillPieceAlpha(slot, t);
  g.translate(at.x, at.y);
  g.scale(at.sc, at.sc);

  stillPiece(slot, id).draw(
    side === "behind" ? to : NONE,
    side === "front" ? to : NONE,
    view,
  );
  g.restore();
}
/** Graphics that draw nothing: the side drawn at the other time. */
const NONE = new Proxy({}, { get: () => () => NONE }) as unknown as Layer;
