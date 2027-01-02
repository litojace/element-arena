import { expect } from "vitest";
import { roomAlong, waypoint } from "../../apps/server/src/bot";
import {
  blankInput,
  pressesAction,
  TRAINING_STEPS,
  trainingAction,
  type Input,
  type TrainingAction,
  type Vec,
} from "../../packages/shared/src/index";
import {
  TrainingArena,
  type TrainingReport,
} from "../../apps/server/src/training/training-arena";

/** A training room with its player seated, and what it reported. */
export function trainingRoom(from = 0, replay = false) {
  const reports: TrainingReport[] = [];
  const steps: number[] = [];
  const room = new TrainingArena("TRAIN1", {
    from,
    replay,
    onStep: (step) => steps.push(step),
    onEnd: (report) => reports.push(report),
  });
  room.add("me", "Newcomer");
  room.open();
  return { room, reports, steps };
}

/** An input that presses `action`. */
export function press(action: TrainingAction): Partial<Input> {
  if (action === "basic") return { basic: true };
  if (action === "dash") return { dash: true };
  if (action === "move") return { dx: 1 };
  return { skill: Number(action.slice(5)) };
}

export type Player = (
  room: TrainingArena,
  ticks: number,
) => Partial<Input> | undefined;

/** The stick pushed from `me` to `to`. */
export function towards(me: Vec, to: Vec): Partial<Input> {
  const far = Math.hypot(to.x - me.x, to.y - me.y) || 1;
  return { dx: (to.x - me.x) / far, dy: (to.y - me.y) / far };
}

/** Walk towards the light; press what is lit; hold the attack at the end. */
export const newcomer: Player = (room) => {
  const { training } = room.snapshot();
  const [me, rival] = room.players;
  const aim = { aimX: rival.x, aimY: rival.y };
  const { spot } = training!;
  // (Round what stands in the way, as anybody would.)
  if (spot?.orb) {
    room.lineClear(me, spot);
    return {
      ...aim,
      ...towards(me, waypoint(roomAlong, me, spot, true) ?? spot),
    };
  }
  if (spot) return { ...aim, ...towards(me, spot) };
  const action = trainingAction(room.step);
  if (training!.waiting && action) return { ...aim, ...press(action) };
  const id = TRAINING_STEPS[room.step]?.id;
  return { ...aim, basic: id === "attack" || id === "finish" };
};

/** Runs the room with `player` until the step called `id` stops time. */
export function stopAt(id: string, player: Player = () => undefined) {
  const { room } = trainingRoom(TRAINING_STEPS.findIndex((s) => s.id === id));
  let seq = 0;
  for (let i = 0; i < 600 && !room.snapshot().training!.waiting; i++) {
    const input = player(room, i);
    if (input)
      room.enqueue(room.players[0], {
        ...blankInput(),
        ...input,
        seq: ++seq,
      });
    room.drainInputs();
    room.tick();
  }
  expect(room.snapshot().training!.waiting, `${id} stops time`).toBe(true);
  const [me, rival] = room.players;
  const send = (input: object) =>
    room.enqueue(me, { ...blankInput(), ...input, seq: ++seq });
  // A phone sends an input every tick, pressed or not.
  const run = (ticks: number) => {
    for (let i = 0; i < ticks; i++) {
      if (!room.stopped) send({});
      room.drainInputs();
      room.tick();
    }
  };
  return { room, me, rival, send, run };
}

/**
 * Play the room at 30 ticks a second, one input a tick, until it ends or
 * `seconds` pass. Says how long it took and how often time stopped.
 */
export function playTraining(
  room: TrainingArena,
  player: Player,
  seconds = 200,
) {
  const stops: string[] = [];
  let ticks = 0,
    was = false,
    lowest = Infinity;
  while (room.phase !== "finished" && ticks < seconds * 30) {
    const input = player(room, ticks);
    if (input)
      room.enqueue(room.players[0], {
        ...blankInput(),
        ...input,
        seq: nextSeq(room),
      });
    room.drainInputs();
    room.tick();
    ticks++;
    const now = !!room.snapshot().training!.waiting;
    if (now && !was) stops.push(TRAINING_STEPS[room.step].id);
    was = now;
    lowest = Math.min(lowest, room.players[0].hp);
  }
  return { stops, seconds: ticks / 30, lowest };
}
const seqs = new WeakMap<TrainingArena, number>();
function nextSeq(room: TrainingArena) {
  const next = (seqs.get(room) ?? 0) + 1;
  seqs.set(room, next);
  return next;
}
export { pressesAction };
