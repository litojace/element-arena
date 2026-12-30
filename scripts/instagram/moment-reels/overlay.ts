/**
 * What lies over the fight on each frame of a Reel (README.md here), as plain
 * numbers: which words, the count, where the mark is, the logo and the end
 * card. draw.ts puts it on the page.
 */
import type { Shot } from "../../app-store/preview/director";
import { inPicture } from "./camera";
import { shownFrames, type Shown } from "./edit-list";
import { FPS } from "./plan";
import type { Reel } from "./reel";

/** Seconds a thing takes to come and to go: nothing blinks. */
const FADE = 0.15;
/** Seconds the count stays bigger after it goes up. */
const POP = 0.35;

/** The take's camera, as record.spec.ts writes it: a shot a tick from the
 * take's first. */
export type Filmed = { whole: number; shots: Shot[] };

export type Overlay = {
  shown: Shown;
  /** By caption: 0 (away) to 1. */
  captions: number[];
  logo: number;
  count?: { n: number; big: number };
  mark?: { x: number; y: number; alpha: number };
  rewind: number;
  /** Seconds into the end card; below 0 before it. */
  end: number;
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** In over FADE from `at`, out over FADE before `until`; whole on the very
 * first frame of the Reel, which is its picture in a feed. */
const between = (t: number, at: number, until: number) =>
  t < at || t >= until
    ? 0
    : Math.min(
        at === 0 ? 1 : clamp((t - at + 1 / FPS) / FADE),
        clamp((until - t) / FADE),
      );

export function overlays(reel: Reel, filmed: Filmed): Overlay[] {
  const shown = shownFrames(reel.edit);
  const { counter, mark, take } = reel;
  let counted = 0,
    since = 0;
  return shown.map((now, f) => {
    const t = f / FPS;
    if (now.how !== "back" && counter?.ticks[counted] === now.tick) {
      counted++;
      since = f;
    }
    const spot =
      mark && inPicture(mark, filmed.shots[now.tick - take.from], filmed.whole);
    return {
      shown: now,
      captions: reel.captions.map((c) => between(t, c.at, c.until)),
      logo: between(t, 0, reel.logoUntil),
      rewind: now.how === "back" ? 1 : 0,
      end: t - reel.endCard,
      ...(counter && {
        count: { n: counted, big: 1 - clamp((f - since) / FPS / POP) },
      }),
      ...(spot && {
        mark: {
          ...spot,
          alpha:
            now.how === "back"
              ? 0
              : between(now.tick / FPS, mark.from / FPS, mark.to / FPS),
        },
      }),
    };
  });
}

/** Seconds the whole Reel lasts. */
export const secondsOf = (reel: Reel) => shownFrames(reel.edit).length / FPS;
