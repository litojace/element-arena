/**
 * Every body that isn't a champion (body-drawing.ts), and what the battle
 * scene asks of them all: their art made and ready behind the loading
 * screen, and each drawn in its frame.
 */
import type Phaser from "phaser";
import type { Fighter, Snapshot } from "@arena/shared";
import type { BodyDrawing, BodyFrame } from "./body-drawing";
import { drawEscortBar } from "./escort-bar";
import { MORTAR_BODY } from "./mortar-body";

/** Fawnfare's comes with its stage, the finale's "Shh". */
export const BODIES: Partial<
  Record<NonNullable<Fighter["body"]>, BodyDrawing>
> = {
  mortar: MORTAR_BODY,
};
const drawingsOf = (state: Snapshot) =>
  state.players.flatMap((p) => (p.body && BODIES[p.body]) || []);

export const prepareBodies = (scene: Phaser.Scene, state: Snapshot) =>
  drawingsOf(state).forEach((d) => d.prepare(scene, state));

export const bodiesReady = (scene: Phaser.Scene, state: Snapshot) =>
  drawingsOf(state).every((d) => d.ready(scene, state));

export function drawBody(frame: BodyFrame) {
  const { body } = frame.body;
  if (body) BODIES[body]?.draw(frame);
  drawEscortBar(frame);
}
