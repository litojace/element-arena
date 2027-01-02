/**
 * What may be pressed while time stands still in the training match: only
 * what the step waits for. The battle asks here before each input it sends
 * (arena-scene.ts sendInput); everywhere else every press goes through.
 */
import {
  pressesAction,
  trainingAction,
} from "../../../../packages/shared/src/training";
import { myId, state } from "../app/app-state";
import { holding, releaseStep, timeStopped } from "./clock";
import { pushStarts } from "./push";
import { carry, dashMove, holdMove, steered } from "./way-out";

/** What is pressed this input, before the battle makes anything of it. */
export interface Presses {
  skill: number;
  dash: boolean;
  jump: boolean;
  /** Pressed just now, or held down. */
  basic: boolean;
  /** Pressed just now (a held button is not another try). */
  basicNow: boolean;
  /** Where the stick or the keys push now. */
  dx: number;
  dy: number;
}

interface GateListener {
  /** The awaited press: time runs again. */
  started(): void;
  /** Another press: the lit button answers with a hop. */
  refused(): void;
}
let listener: GateListener | undefined;
export const listenToGate = (l: GateListener) => void (listener = l);

/** May this input go out? */
export function gateInput(pressed: Presses): boolean {
  if (!timeStopped()) return true;
  const lesson = state!.training!;
  const action = trainingAction(lesson.step);
  if (lesson.way) holdMove(lesson.way, pressed);
  if (holding() || lesson.held || !action) return false;
  const pressing = pressesAction(pressed, action),
    presses = action === "move" ? pushStarts(lesson.step, pressing) : pressing;
  if (presses && goesOut(pressed)) {
    releaseStep(lesson.step);
    listener?.started();
    return true;
  }
  if (pressed.skill >= 0 || pressed.dash || pressed.jump || pressed.basicNow)
    listener?.refused();
  return false;
}
/** A dash out of the ice: with a way to go, unless it is told once more. */
function goesOut(pressed: Presses): boolean {
  const out = state!.training!.way,
    move = out && dashMove(out, pressed);
  if (!out) return true;
  if (!move) return false;
  // (Her own way needs no steering: it is what she holds.)
  if (move !== pressed) carry(move);
  return true;
}

/**
 * Where the press that starts time is aimed: at the rival, as the server
 * aims it too, so a first skill always finds its mark. A dash keeps its own
 * way. Undefined: the battle's own aim.
 */
export function lessonAim(
  pressed: Presses,
): { x: number; y: number } | undefined {
  const lesson = state?.training;
  const action = lesson?.waiting ? trainingAction(lesson.step) : undefined;
  if (
    !action ||
    action === "dash" ||
    action === "move" ||
    !pressesAction(pressed, action)
  )
    return undefined;
  const rival = state!.players.find((p) => p.id !== myId);
  return rival && { x: rival.x, y: rival.y };
}

/** Where this input pushes: a first dash never stays in the ice. */
export const lessonMove = (pressed: Presses): { dx: number; dy: number } =>
  state?.training ? steered(pressed) : pressed;
