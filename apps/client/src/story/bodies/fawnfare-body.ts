/**
 * Fawnfare in a fight: its rig (story/fawnfare/) at a champion's size, on a
 * champion's shadow. What it does comes from the room: First Tussle's steps
 * (fawnfare/tussle-look.ts), or what an escort does, the first seconds of
 * "Shh" before it (fawnfare/escort-look.ts); at your heel in the Octave, from
 * how it moves (fawnfare/heel-look.ts).
 */
import type Phaser from "phaser";
import type { Snapshot } from "@arena/shared";
import type { TussleStep } from "../../../../../packages/shared/src/story/first-tussle";
import { WORLD_ART } from "../../../../../packages/shared/src/world-art";
import { BATTLE_GROUND_FLAT } from "../../ground";
import type { Fx } from "../../fx-engine";
import { paintFawnAtlas, readyAtlas } from "../fawnfare/atlas";
import type { Stage } from "../fawnfare/anatomy";
import { GoingLine } from "../fawnfare/going";
import type { FawnShadow } from "../fawnfare/ground-shadow";
import {
  ART_UNIT,
  facingFor,
  paintFawnfare,
  type FawnLook,
} from "../fawnfare/fawnfare-rig";
import { drawShyLight } from "../fawnfare/shy-look";
import {
  SCARED_SECONDS,
  careLook,
  careStep,
  type CareStep,
} from "../fawnfare/escort-look";
import { HeelLook } from "../fawnfare/heel-look";
import { StepLine, type StepPose } from "../fawnfare/step-line";
import { GIGGLE_SECONDS, tussleLook } from "../fawnfare/tussle-look";
import type { Facing } from "../fawnfare/placement";
import { drawTussle } from "../fawnfare/tussle-fx";
import { EIGHTH_COLOUR } from "../octave/note-colours";
import { prepareNotePictures } from "../octave/note-pictures";
import type { BodyDrawing, BodyFrame } from "./body-drawing";
import { Knocks } from "./knocks";

/** A champion's rig in a fight is this much of its drawing (arena-scene.ts). */
const FIGHT_SCALE = 0.7;
/** One of its art units, in the fight's. */
const UNIT = FIGHT_SCALE * ART_UNIT;
/** Nature's colour: its ring and its stand-in. */
export const FAWN_GREEN = EIGHTH_COLOUR;
/** How far past a quarter turn it looks before it turns round (radians). */
const TURN_SLACK = 0.18;

/** Its pose, and how much of its coat has turned (0 newborn, 1 tuned). */
type BodyLook = StepPose & { coat: number };
/** What a scene remembers of it between frames. */
interface Memo {
  tussle: StepLine<TussleStep>;
  care: StepLine<CareStep>;
  heel: HeelLook;
  goes: GoingLine;
  facing: Facing;
  /** The hits it still shows, from you or from the Echoes. */
  knocks: Knocks;
  /** When you last hit it (the room's time), and the last event read. */
  hitAt?: number;
  lastEvent: number;
}
const memos = new WeakMap<Fx, Memo>();
/** Atlases that couldn't be painted: they never hold a match back. */
const failed = new WeakMap<Phaser.Scene, Set<Stage>>();

const stagesOf = (state: Snapshot): Stage[] =>
  state.story?.tussle ? ["newborn", "tuned"] : ["newborn"];

export const FAWNFARE_BODY: BodyDrawing = {
  prepare(scene, state) {
    if (state.story?.tussle) prepareNotePictures(scene);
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
    const { tussle, shy, escort } = frame.state.story ?? {};
    const hits = memo.knocks.since(
      tussle ? memo.hitAt : escort?.hitAt,
      frame.time,
    );
    const look = tussle
      ? tussleLook(memo.tussle, frame.time, hits)
      : { ...careLook(memo.care, frame.time, hits), coat: 0 };
    const anchors = paint(frame, memo, look);
    drawGround(frame, anchors?.shadow);
    if (tussle) drawTussle(frame, memo.tussle, anchors);
    if (shy) drawShyLight(frame, shy, anchors?.forkTip);
  },
};

function remember(frame: BodyFrame) {
  const { fx, state, body, angle, x, y, time } = frame;
  let memo = memos.get(fx);
  if (!memo) {
    const lastEvent = state.events.at(-1)?.id ?? 0;
    memo = {
      tussle: new StepLine(),
      care: new StepLine(),
      heel: new HeelLook(),
      goes: new GoingLine(),
      facing: facingFor(angle),
      knocks: new Knocks(Math.max(SCARED_SECONDS, GIGGLE_SECONDS)),
      lastEvent,
    };
    memos.set(fx, memo);
  }
  const { tussle, octave } = state.story ?? {};
  if (tussle) memo.tussle.hear(tussle);
  const care = octave
    ? memo.heel.step(octave, x, y, time)
    : careStep(state.story);
  if (care) memo.care.hear({ step: care.step, since: care.since });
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

const feetOf = (y: number) => y + WORLD_ART.fighterFeet * FIGHT_SCALE;

/** Half a champion's shadow in a fight. */
const SHADOW_HALF = 24;
/** A champion's shadow and ring, in its own green. The shadow goes on under
 *  a head laid down, and is fainter and smaller while it is in the air. */
function drawGround({ ground, x, y }: BodyFrame, under?: FawnShadow) {
  const feet = feetOf(y);
  const { left = x, right = x, strength = 1 } = under ?? {};
  const half = SHADOW_HALF * (0.5 + 0.5 * strength);
  const from = Math.min(x - half, left),
    to = Math.max(x + half, right);
  ground
    .fillStyle(0x081f19, 0.45 * strength)
    .fillEllipse(
      (from + to) / 2,
      feet,
      to - from,
      half * 2 * BATTLE_GROUND_FLAT,
    );
  ground
    .lineStyle(2, FAWN_GREEN, 0.55)
    .strokeEllipse(x, feet, 72, 72 * WORLD_ART.groundY);
}

/** Its picture, its coat on the way from newborn to tuned. */
function paint(
  frame: BodyFrame,
  { facing, goes }: Pick<Memo, "facing" | "goes">,
  look: BodyLook,
) {
  const { layerAt, x, y, clock, reduced } = frame;
  const { coat, ...pose } = look;
  const drawn: FawnLook = {
    ...pose,
    x,
    y: feetOf(y),
    stage: "newborn",
    turning: { to: "tuned", mix: coat },
    time: clock,
    going: goes.step("newborn", x / UNIT, y / UNIT, clock),
    facing,
    // It stands on a champion's shadow (drawGround): never two at once.
    noShadow: true,
    reduced,
    scale: FIGHT_SCALE,
  };
  const anchors = paintFawnfare(layerAt("fawnfare", y), drawn);
  if (!anchors)
    // Its art couldn't be painted: a plain shape, so you can still play.
    layerAt("fawnfare-plain", y)
      .fillStyle(FAWN_GREEN, 1)
      .fillCircle(x, y - 6, 18);
  return anchors || undefined;
}
