/**
 * How what lies behind a comic's page (its place's beds, its chapter's tune)
 * gives way to what the page says: when, how far down, and how fast. The
 * plot's notes come first, wherever they fall (CueSpec.clear); a written
 * hush next.
 */
import { panelCues } from "./comic-cues";
import type { ComicPanel } from "./comic-types";
import { COMIC_CUES, type ComicCue } from "./cues";

/** Of its level: what is left while a plot note sounds. */
export const UNDER_NOTE = 0.06;
/** It gives way this long before a plot note (ms). */
export const NOTE_LEAD_MS = 500;
/** Notes nearer each other than this are one stretch: it does not come up
 *  between them only to go down again (ms). */
const APART_MS = 2500;
/** Going down, and coming back (s): slowly, or it would be heard to swell
 *  behind every note. */
const DOWN_S = 0.4,
  BACK_S = 2.4;

/** A stretch of a panel something gives way for, and how far. */
export interface Quiet {
  from: number;
  to: number;
  level: number;
  /** How fast it goes down and comes back (s), when not as for a note. */
  down?: number;
  back?: number;
}

/** When something gives way in a panel: its written hushes, and its plot
 *  notes, `under` each of them down to its level (a place's unless given). */
export function quietStretches(
  panel: ComicPanel,
  under: (cue: ComicCue) => number = () => UNDER_NOTE,
): Quiet[] {
  const hushes = (panel.sound?.hush ?? []).map((h) => ({
    from: h.at,
    to: h.until ?? Infinity,
    level: 0,
  }));
  const notes = panelCues(panel).flatMap(([at, cue]) => {
    const { clear } = COMIC_CUES[cue];
    return clear
      ? [{ from: at - NOTE_LEAD_MS, to: at + clear, level: under(cue) }]
      : [];
  });
  return [...hushes, ...joined(notes)];
}

/** Stretches with less than APART_MS between them, made one. */
function joined(stretches: readonly Quiet[]): Quiet[] {
  const out: Quiet[] = [];
  for (const q of [...stretches].sort((a, b) => a.from - b.from)) {
    const last = out.at(-1);
    if (last && q.from - last.to < APART_MS) {
      last.to = Math.max(last.to, q.to);
      last.level = Math.min(last.level, q.level);
    } else out.push({ ...q });
  }
  return out;
}

/** The stretch that holds `at` ms into a panel down the most, if any. */
const deepest = (stretches: readonly Quiet[], at: number) =>
  stretches
    .filter((q) => q.from <= at && at < q.to)
    .reduce<Quiet | undefined>(
      (low, q) => (low && low.level <= q.level ? low : q),
      undefined,
    );

/** How loud it is `at` ms into a panel, of its own level. */
export const levelAt = (stretches: readonly Quiet[], at: number) =>
  Math.min(1, deepest(stretches, at)?.level ?? 1);

/** Follows the playing panel's stretches, one panel at a time. */
export class GivingWay {
  private quiet: readonly Quiet[] = [];
  /** The panel's own level. */
  private base = 1;
  /** The level last asked for, and the stretch it was for. */
  private asked = 1;
  private held?: Quiet;
  private startedAt = 0;
  private timers: ReturnType<typeof setTimeout>[] = [];

  /** `set`: to this level, within these seconds. */
  constructor(private readonly set: (level: number, seconds: number) => void) {}

  /** This panel just began to play. */
  play(stretches: readonly Quiet[], base = 1) {
    this.startedAt = performance.now();
    this.quiet = stretches;
    this.base = base;
    this.time(0);
  }

  /** A tap finished the panel: what it was to go quiet for later is over,
   *  or, for good, now; a note already sounding is heard out. */
  hurry() {
    const now = performance.now() - this.startedAt;
    this.quiet = this.quiet.flatMap((q) => {
      if (q.to === Infinity) return [{ ...q, from: 0 }];
      return q.from <= now && now < q.to ? [q] : [];
    });
    this.time(now);
  }

  stop() {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
  }

  /** The level now, and each time it changes in what is left of the panel. */
  private time(now: number) {
    this.stop();
    this.goTo(now);
    const turns = this.quiet
      .flatMap((q) => [q.from, q.to])
      .filter((at) => at > now && at < Infinity);
    for (const at of new Set(turns))
      this.timers.push(setTimeout(() => this.goTo(at), at - now));
  }

  private goTo(at: number) {
    const stretch = deepest(this.quiet, at);
    const level = this.base * levelAt(this.quiet, at);
    const before = this.held;
    this.held = stretch;
    if (level === this.asked) return;
    this.set(
      level,
      level < this.asked ? (stretch?.down ?? DOWN_S) : (before?.back ?? BACK_S),
    );
    this.asked = level;
  }
}
