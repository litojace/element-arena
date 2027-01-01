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

/** What is pressed this input, before the battle makes anything of it. */
export interface Presses {
  skill: number;
  dash: boolean;
  jump: boolean;
  /** Pressed just now, or held down. */
  basic: boolean;
  /** Pressed just now (a held button is not another try). */
  basicNow: boolean;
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
  if (holding() || lesson.held || !action) return false;
  if (pressesAction(pressed, action)) {
    releaseStep(lesson.step);
    listener?.started();
    return true;
  }
  if (pressed.skill >= 0 || pressed.dash || pressed.jump || pressed.basicNow)
    listener?.refused();
  return false;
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
  if (!action || action === "dash" || !pressesAction(pressed, action))
    return undefined;
  const rival = state!.players.find((p) => p.id !== myId);
  return rival && { x: rival.x, y: rival.y };
}
