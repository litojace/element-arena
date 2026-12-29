/**
 * Every body that isn't a champion (body-drawing.ts), and what the battle
 * scene asks of them all: their art made and ready behind the loading
 * screen, and each drawn in its frame.
 */
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { BodyDrawing, BodyFrame } from "./body-drawing";
import { drawEscortBar } from "./escort-bar";
import { FAWNFARE_BODY } from "./fawnfare-body";
import { MORTAR_BODY } from "./mortar-body";

/** Someone to aim at whose picture belongs to a floor game's own drawing. */
const DRAWN_BY_ITS_ROOM: BodyDrawing = {
  prepare() {},
  ready: () => true,
  draw() {},
};
export const BODIES: Record<NonNullable<Fighter["body"]>, BodyDrawing> = {
  fawnfare: FAWNFARE_BODY,
  mortar: MORTAR_BODY,
  // Their room draws them: Tidelotl in its bubble, and Fizz (story/octave/).
  "octave-bubble": DRAWN_BY_ITS_ROOM,
  "octave-fizz": DRAWN_BY_ITS_ROOM,
};
const drawingsOf = (state: Snapshot) =>
  state.players.flatMap((p) => (p.body ? [BODIES[p.body]] : []));

export const prepareBodies = (scene: Phaser.Scene, state: Snapshot) =>
  drawingsOf(state).forEach((d) => d.prepare(scene, state));

export const bodiesReady = (scene: Phaser.Scene, state: Snapshot) =>
  drawingsOf(state).every((d) => d.ready(scene, state));

/** Draw a body; false for a champion or a boss. */
export function drawBody(frame: BodyFrame) {
  const { body } = frame.body;
  if (!body) return false;
  BODIES[body].draw(frame);
  drawEscortBar(frame);
  return true;
}
