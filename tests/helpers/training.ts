import {
  blankInput,
  pressesAction,
  TRAINING_STEPS,
  trainingAction,
  type Input,
  type TrainingAction,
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
  return { skill: Number(action.slice(5)) };
}

export type Player = (
  room: TrainingArena,
  ticks: number,
) => Partial<Input> | undefined;

/** Walk towards the light; press what is lit; hold the attack at the end. */
export const newcomer: Player = (room) => {
  const { training } = room.snapshot();
  const [me, rival] = room.players;
  const aim = { aimX: rival.x, aimY: rival.y };
  if (training!.spot) return { ...aim, dx: Math.sign(training!.spot.x - me.x) };
  const action = trainingAction(room.step);
  if (training!.waiting && action) return { ...aim, ...press(action) };
  const id = TRAINING_STEPS[room.step]?.id;
  return { ...aim, basic: id === "attack" || id === "finish" };
};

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
