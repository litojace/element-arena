/**
 * Fawnfare in a fight: its rig (story/fawnfare/) at a champion's size, on a
 * champion's shadow. What it does comes from the room: First Tussle's steps
 * (fawnfare/tussle-look.ts), or, beside you elsewhere, a walk while it
 * moves and a stand while it doesn't.
 */
import type Phaser from "phaser";
import type { Snapshot } from "@arena/shared";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { BATTLE_GROUND_FLAT } from "../../ground";
import type { Fx } from "../../fx-engine";
import { paintFawnAtlas, readyAtlas } from "../fawnfare/atlas";
import type { Stage } from "../fawnfare/anatomy";
import {
  facingFor,
  paintFawnfare,
  type FawnLook,
} from "../fawnfare/fawnfare-rig";
import { StepLine, tussleLook, type TussleLook } from "../fawnfare/tussle-look";
import type { Facing } from "../fawnfare/placement";
import { drawTussle } from "../fawnfare/tussle-fx";
import { EIGHTH_COLOUR } from "../octave/note-colours";
import type { BodyDrawing, BodyFrame } from "./body-drawing";

/** A champion's rig in a fight is this much of its drawing (arena-scene.ts). */
const FIGHT_SCALE = 0.7;
/** Nature's colour: its ring and its stand-in. */
export const FAWN_GREEN = EIGHTH_COLOUR;
/** How far past a quarter turn it looks before it turns round (radians). */
const TURN_SLACK = 0.18;

/** What a scene remembers of it between frames. */
interface Memo {
  line: StepLine;
  facing: Facing;
  /** When you last hit it (the room's time), and the last event read. */
  hitAt: number;
  lastEvent: number;
}
const memos = new WeakMap<Fx, Memo>();
/** Atlases that couldn't be painted: they never hold a match back. */
const failed = new WeakMap<Phaser.Scene, Set<Stage>>();

const stagesOf = (state: Snapshot): Stage[] =>
  state.story?.tussle ? ["newborn", "tuned"] : ["newborn"];

export const FAWNFARE_BODY: BodyDrawing = {
  prepare(scene, state) {
    for (const stage of stagesOf(state))
      paintFawnAtlas(scene, stage).catch((error: unknown) => {
        const lost = failed.get(scene) ?? new Set<Stage>();
        if (!lost.has(stage))
          console.error(`Fawnfare: its ${stage} art wasn't painted`, error);
        failed.set(scene, lost.add(stage));
      });
  },
  ready: (scene, state) =>
    stagesOf(state).every(
      (stage) => readyAtlas(scene, stage, 1) || failed.get(scene)?.has(stage),
    ),
  draw(frame) {
    const memo = remember(frame);
    const { tussle } = frame.state.story ?? {};
    const look = tussle
      ? tussleLook(memo.line, frame.time, memo.hitAt)
      : wander(frame);
    drawGround(frame);
    const anchors = paint(frame, memo.facing, look);
    if (tussle) drawTussle(frame, memo.line, anchors);
  },
};

function remember(frame: BodyFrame) {
  const { fx, state, body, angle } = frame;
  let memo = memos.get(fx);
  if (!memo) {
    const lastEvent = state.events.at(-1)?.id ?? 0;
    memo = {
      line: new StepLine(),
      facing: facingFor(angle),
      hitAt: -Infinity,
      lastEvent,
    };
    memos.set(fx, memo);
  }
  if (state.story?.tussle) memo.line.hear(state.story.tussle);
  for (const e of state.events) {
    if (e.id <= memo.lastEvent) continue;
    memo.lastEvent = e.id;
    if (e.kind === "hit" && e.target === body.id) memo.hitAt = state.time;
  }
  memo.facing = steadyFacing(memo.facing, angle);
  return memo;
}

/** Its side for an angle, kept until the angle is well past the corner. */
function steadyFacing(was: Facing, angle: number): Facing {
  const now = facingFor(angle);
  if (now === was) return was;
  const wavers =
    facingFor(angle + TURN_SLACK) === was ||
    facingFor(angle - TURN_SLACK) === was;
  return wavers ? was : now;
}

/** Beside you, with no steps of its own: it walks, or stands. */
function wander({ body, clock }: BodyFrame): TussleLook {
  const walks = Math.hypot(body.vx, body.vy) > 12;
  return {
    move: walks ? "walk" : "stand",
    t: clock,
    expression: "calm",
    coat: 0,
  };
}

const feetOf = (y: number) => y + WORLD_ART.fighterFeet * FIGHT_SCALE;

/** A champion's shadow and ring, in its own green. */
function drawGround({ ground, x, y }: BodyFrame) {
  const feet = feetOf(y);
  ground
    .fillStyle(0x081f19, 0.45)
    .fillEllipse(x, feet, 48, 48 * BATTLE_GROUND_FLAT);
  ground
    .lineStyle(2, FAWN_GREEN, 0.55)
    .strokeEllipse(x, feet, 72, 72 * WORLD_ART.groundY);
}

/**
 * Its picture. While the coat turns, the tuned one fades in over the
 * newborn one, which stays whole under it: nothing solid is seen through.
 */
function paint(frame: BodyFrame, facing: Facing, look: TussleLook) {
  const { layerAt, x, y, clock, reduced } = frame;
  const { coat, ...pose } = look;
  const at = (stage: Stage, alpha: number) => {
    const layer = layerAt(`fawnfare-${stage}`, y).setAlpha(alpha);
    if (stage === "tuned") layer.setDepth(layer.depth + 1e-5);
    const drawn: FawnLook = {
      ...pose,
      x,
      y: feetOf(y),
      stage,
      time: clock,
      facing,
      reduced,
      scale: FIGHT_SCALE,
    };
    return paintFawnfare(layer, drawn);
  };
  const newborn = coat < 1 ? at("newborn", 1) : false;
  const tuned = coat > 0 ? at("tuned", coat) : false;
  const anchors = tuned || newborn;
  if (!anchors)
    // Its art couldn't be painted: a plain shape, so you can still play.
    layerAt("fawnfare-plain", y)
      .fillStyle(FAWN_GREEN, 1)
      .fillCircle(x, y - 6, 18);
  return anchors || undefined;
}
