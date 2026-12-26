/**
 * Whether a filmed boss fight leaves the eye time (README.md here, "One thing
 * at a time"), for the tests: the owner found one with a big moment every
 * second "nhanh quá nên bị rối". Its big moments are the boss's charges and
 * the friends' ultimates; between two of them there is only plain fighting,
 * and the camera moves only then.
 */
import {
  CHARACTERS,
  ULT_SLOT,
  unpackSnapshot,
  type CharacterId,
} from "../../../packages/shared/src/index";
import type { Shot } from "../../app-store/preview/director";
import { FPS } from "./plan";
import type { Play } from "./play";
import type { Scene } from "./scene";

/** The least time between two big moments, and how long the camera takes to go
 * from one picture to the next (s). */
export const PACE = { air: 1.5, move: { least: 0.8, most: 1 } };

/** How long an ultimate shows (s), from its cast to its last piece, read off
 * the film frame by frame. A `stays` one is still there as the film ends. */
const SHOWS: Record<string, number | "stays"> = {
  "skyline-lance": 1.7,
  "full-moon": 1.6,
  whiteout: "stays",
};

export type Moment = { what: string; from: number; to: number };

/** Every charge, from its lane's warning to the stone it meets. */
function charges({ warm }: Scene, { snaps, blows }: Play): Moment[] {
  const warned = new Set<number>();
  let was = false;
  snaps.forEach((wire, tick) => {
    const warns = !!unpackSnapshot(wire).raid?.warnings.some(
      ({ kind }) => kind === "charge",
    );
    if (warns && !was) warned.add((tick - warm) / FPS);
    was = warns;
  });
  return [...warned].map((from, i) => {
    if (blows[i] === undefined)
      throw new Error(`pace: the charge warned at ${from} s meets no stone`);
    return { what: "charge", from, to: blows[i] };
  });
}

function ultimates({ script = [], battle, seconds }: Scene): Moment[] {
  return script.flatMap((acts, seat) =>
    acts.flatMap((act) => {
      if (!("cast" in act) || act.cast !== ULT_SLOT) return [];
      const [, champion] = battle.fighters[seat];
      const { id } = CHARACTERS[champion as CharacterId].skills[ULT_SLOT];
      const shows = SHOWS[id];
      if (shows === undefined)
        throw new Error(`pace: how long does ${id} show? (SHOWS)`);
      const to = shows === "stays" ? seconds : act.at + shows;
      return [{ what: id, from: act.at, to }];
    }),
  );
}

/** The fight's big moments, in order. */
export const bigMoments = (scene: Scene, play: Play): Moment[] =>
  [...charges(scene, play), ...ultimates(scene)].sort(
    (a, b) => a.from - b.from,
  );

/** The camera's moves (s): from the first frame that differs to the last. */
export function cameraMoves(shots: Shot[]): Moment[] {
  const moves: Moment[] = [];
  shots.forEach((shot, i) => {
    const before = shots[i - 1];
    if (!before) return;
    const same = (["x", "y", "z"] as const).every(
      (k) => Math.abs(shot[k] - before[k]) < 1e-6,
    );
    if (same) return;
    const last = moves.at(-1);
    if (last && Math.round(last.to * FPS) === i - 1) last.to = i / FPS;
    else moves.push({ what: "camera", from: (i - 1) / FPS, to: i / FPS });
  });
  return moves;
}
