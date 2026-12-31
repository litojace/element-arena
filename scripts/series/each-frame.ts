/** Asks episode 1's film about every frame of a stretch, and tells what it said
 *  of each beside the frame before. */
import { FPS } from "./engine/scene";
import { EPISODE_1 } from "./episodes/ep1/episode";
import { lookOver } from "./look-over";
import type { openFilm } from "./open-film";
import { stretchesOf } from "./stretches";

type OpenFilm = Awaited<ReturnType<typeof openFilm>>;
/** The frames that begin a shot. */
export const cutFrames: ReadonlySet<number> = new Set(
  [
    ...(EPISODE_1.script.cuts ?? []),
    ...EPISODE_1.parts.map((part) => part.start),
  ].map((cut) => Math.round(cut * FPS)),
);
/** `from` and `to` in seconds. `tell` hears of the frames of one stretch in
 *  their order; `before` is what was said of the last one. */
export const eachFrame = <Told>(
  { from, to }: { from: number; to: number },
  ask: (film: OpenFilm, times: number[]) => Promise<Told[]>,
  tell: (frame: number, now: Told, before?: Told) => void,
) =>
  lookOver(
    stretchesOf(EPISODE_1.parts, Math.round(from * FPS), Math.round(to * FPS)),
    async (film, s) => {
      // (One frame more, to know the last of the stretch before.)
      const first = cutFrames.has(s.from) ? s.from : Math.max(0, s.from - 1),
        frames = Array.from({ length: s.to - first }, (_, i) => first + i),
        all = await ask(
          film,
          frames.map((frame) => Number((frame / FPS).toFixed(5))),
        );
      for (const [i, now] of all.entries())
        if (frames[i] >= s.from) tell(frames[i], now, all[i - 1]);
    },
  );
