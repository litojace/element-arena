/**
 * The few longest frames of a match, for its report (battle-perf.ts): when
 * each came, how long it was and what the page was doing meanwhile.
 *
 * The report counted freezes but not their cause (22 Dec 2026: on the
 * owner's Moto the first match of every session froze once, for over
 * 250 ms, and later ones never did). Three cases look alike there and need
 * different fixes: our script held the page, the browser's own work did, or
 * the page waited for the graphics side (`blocked` near 0). Only a frame
 * over LONG_FRAME costs anything here.
 */
import type { NearMoment } from "./fight-moments";
import { observeLongFrames, type LongFrame } from "./long-frames";

/** Shorter frames are never looked at (ms; Chrome's own limit as well). */
export const LONG_FRAME = 50;
/** How many are reported. */
export const LONGEST_FRAMES = 3;
/** Browser entries kept while the match runs: the longest half stays. */
const MAX_ENTRIES = 200;

/** What started a frame's longest script (LoAF's invokerType). */
export const SCRIPT_KINDS = [
  "user-callback",
  "event-listener",
  "resolve-promise",
  "reject-promise",
  "classic-script",
  "module-script",
] as const;
export type ScriptKind = (typeof SCRIPT_KINDS)[number] | "other";

export interface LongestFrame {
  /** Seconds of live play when it ended. */
  at: number;
  /** From one drawn frame to the next (ms). */
  ms: number;
  /** What it came within 250 ms of (fight-moments.ts). */
  near: NearMoment;
  /** Our own step in it, game logic and draw calls (ms). */
  work?: number;
  /**
   * How much of it the browser's long animation frames covered (ms), and
   * how much of that was script and how much style, layout and paint. Not a
   * busy main thread: such an entry stays open until its frame is drawn, so
   * `main` also counts waiting (22 Dec 2026: 579 ms with the page idle).
   * Only from browsers that tell (Chrome, the Android app).
   */
  main?: number;
  /**
   * How long the main thread was held past 50 ms in those entries: near 0
   * in a long frame, the page was waiting (the compositor or the GPU).
   */
  blocked?: number;
  script?: number;
  render?: number;
  /** What started its longest script. */
  by?: ScriptKind;
}

/** A long gap between two drawn frames, on performance.now()'s clock. */
interface Gap {
  from: number;
  to: number;
  at: number;
  near: NearMoment;
  work?: number;
}

/** What the browser says the page did between `from` and `to`. */
export function frameSplit(
  entries: readonly LongFrame[],
  from: number,
  to: number,
): Required<Pick<LongestFrame, "main" | "blocked" | "script" | "render">> & {
  by?: ScriptKind;
} {
  const within = (start: number, end: number) =>
    Math.max(0, Math.min(end, to) - Math.max(start, from));
  let main = 0,
    blocked = 0,
    script = 0,
    render = 0,
    longest = 0,
    by: ScriptKind | undefined;
  for (const f of entries) {
    const end = f.startTime + f.duration;
    const inside = within(f.startTime, end);
    main += inside;
    // The browser doesn't say when in the entry it was held.
    blocked += Math.min(inside, f.blockingDuration);
    if (f.styleAndLayoutStart > 0) render += within(f.styleAndLayoutStart, end);
    for (const s of f.scripts) {
      const ms = within(s.startTime, s.startTime + s.duration);
      script += ms;
      if (ms > longest) {
        longest = ms;
        by = SCRIPT_KINDS.find((k) => k === s.invokerType) ?? "other";
      }
    }
  }
  return { main, blocked, script, render, by };
}

export class LongestFrames {
  private gaps: Gap[] = [];
  private entries: LongFrame[] = [];
  private watch: ReturnType<typeof observeLongFrames>;
  constructor(private readonly observe = observeLongFrames) {}
  /** A match's live play begins: listen to the browser until `reset`. */
  start() {
    this.watch ??= this.observe((more) => {
      this.entries.push(...more);
      if (this.entries.length > MAX_ENTRIES)
        this.entries = this.entries
          .sort((a, b) => b.duration - a.duration)
          .slice(0, MAX_ENTRIES / 2);
    });
  }
  /** A frame over LONG_FRAME ended at `now`, `at` seconds into live play. */
  add(now: number, ms: number, at: number, near: NearMoment, work?: number) {
    const shortest = this.gaps.at(-1);
    if (
      this.gaps.length >= LONGEST_FRAMES &&
      shortest &&
      ms <= shortest.to - shortest.from
    )
      return;
    this.gaps.push({ from: now - ms, to: now, at, near, work });
    this.gaps.sort((a, b) => b.to - b.from - (a.to - a.from));
    this.gaps.length = Math.min(this.gaps.length, LONGEST_FRAMES);
  }
  /** The longest first; undefined when no frame was that long. */
  report(): LongestFrame[] | undefined {
    if (!this.gaps.length) return undefined;
    this.watch?.flush();
    return this.gaps.map(({ from, to, at, near, work }) => {
      const split = this.watch && frameSplit(this.entries, from, to);
      return {
        at: Math.round(at * 10) / 10,
        ms: Math.round(to - from),
        near,
        ...(work !== undefined ? { work: Math.round(work) } : {}),
        ...(split
          ? {
              main: Math.round(split.main),
              blocked: Math.round(split.blocked),
              script: Math.round(split.script),
              render: Math.round(split.render),
              ...(split.by ? { by: split.by } : {}),
            }
          : {}),
      };
    });
  }
  reset() {
    this.watch?.stop();
    this.watch = undefined;
    this.gaps = [];
    this.entries = [];
  }
}
