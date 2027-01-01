/**
 * Who looks another way from one frame of a shot to the next with its eyes
 * open: each side is a drawing of its own, so it flips. Behind a blink it turns.
 */
import type { ByFrame, Leap } from "./by-frame";
import { acrossPicture } from "./holes";
import { sizeOf } from "./sizes";

/** So far shut, eyes are a line. */
const SHUT = 0.6;

export function flipsIn({ shot, frames }: ByFrame): Leap[] {
  return frames.slice(1).flatMap(({ staged, view }, i) =>
    staged.flatMap((now): Leap[] => {
      const was = frames[i].staged.find(({ who }) => who === now.who);
      if (!was?.side || !now.side || was.side === now.side) return [];
      if (Math.max(was.shut ?? 0, now.shut ?? 0) >= SHUT) return [];
      if (now.at && !acrossPicture(now.at, sizeOf(now.who), view)) return [];
      return [
        {
          ...{ shot, frame: i + 1, who: now.who },
          what: `looks ${was.side}, then ${now.side}, its eyes open`,
        },
      ];
    }),
  );
}
