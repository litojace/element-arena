/** Episode 2's locks, and what is planned in each of its scenes. */
import { join } from "node:path";
import { planStamp, readLocks } from "../../../scene-locks";
import type { Scene } from "../plan/scenes";
import { SOUNDS } from "../plan/sounds";

/** From the repository's root. */
export const LOCKS = "scripts/series/episodes/ep2/film/locked-scenes.json";
export const locksIn = (root: string) => readLocks(join(root, LOCKS));

export const planOf = ({ shots }: Scene) =>
  planStamp(
    shots.map(({ number, lasts, lines }) => ({
      ...{ number, lasts, sounds: SOUNDS[number] ?? [] },
      lines: lines.map(({ id, from, seconds }) => ({ id, from, seconds })),
    })),
  );
