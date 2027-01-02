/**
 * The training match in the page: the server's own room and lesson
 * (live-room.ts), the account's answer about it, and its coins once it is
 * done. Loaded by a spec with `import("/training-room.ts")`.
 */
import { TRAINING_REWARD } from "@arena/shared";
import { TrainingArena } from "../../../apps/server/src/training/training-arena";
import { hostRooms, type LiveRooms } from "./live-room";

const w = window as unknown as Record<string, any>;

/** Host training rooms; `from` is the step an earlier try reached. */
export function hostTraining(from = 0): LiveRooms {
  w.__trainingEnds = [];
  const rooms = hostRooms(
    {
      training: ({ name, replay }) => {
        const room: TrainingArena = new TrainingArena("TRAIN1", {
          from: replay ? 0 : from,
          replay,
          onEnd: (report) => {
            w.__trainingEnds.push({ ...report, replay });
            if (replay) return;
            w.__training = { result: report.result, due: false };
            if (report.result === "done") room.coins = TRAINING_REWARD;
          },
        });
        room.add("me", name);
        room.open();
        return room;
      },
    },
    {
      "training-hold": (room, { held }) => {
        (room as TrainingArena).hold(held);
        return { ok: true };
      },
      "training-skip": (room) => {
        (room as TrainingArena).skip();
        return { ok: true };
      },
    },
  );
  w.__rooms = rooms;
  return rooms;
}
