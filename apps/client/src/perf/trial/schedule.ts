/**
 * The order a trial switches things off in, and its sums. A battle's load
 * goes up and down by itself, so every stretch with something off sits
 * between two normal ones and is compared with those alone. Pure: the clock
 * and the frames come from outside.
 */
export const TRIAL = {
  /** Left out after each switch: the change itself costs a frame or two. */
  settleMs: 500,
  stretchMs: 2500,
  /** A frame longer than this is a stutter (as in battle-perf.ts). */
  slowMs: 34,
  /** Longer than this is a pause, not the phone's pace. */
  gapMs: 250,
};

export interface Pace {
  fps: number;
  /** Share of the time in stutters (0 to 1). */
  stutter: number;
  /** Our own work, the middle frame's (ms). */
  work: number;
}
export interface Stretch extends Pace {
  /** What was off; undefined for a normal stretch. */
  off?: string;
  /** Fighters still standing. */
  standing: number;
}
export interface Verdict {
  id: string;
  off: Pace;
  normal: Pace;
  /** Frames a second gained, each time it was tried: far apart means chance, not cause. */
  gains: number[];
}

const mean = (of: readonly number[]) =>
  of.reduce((sum, n) => sum + n, 0) / of.length;
const meanPace = (of: readonly Pace[]): Pace => ({
  fps: mean(of.map((p) => p.fps)),
  stutter: mean(of.map((p) => p.stutter)),
  work: mean(of.map((p) => p.work)),
});

export class TrialSchedule {
  readonly stretches: Stretch[] = [];
  /** Even turns are normal, odd ones have something off. */
  private turn = 0;
  private from: number | undefined;
  private last: number | undefined;
  private standing = 0;
  private gaps: number[] = [];
  private works: number[] = [];

  constructor(readonly ids: readonly string[]) {}

  /** What is off now. Every second round goes backwards, so that nothing is
   * always measured late in a match. */
  get off(): string | undefined {
    if (this.turn % 2 === 0) return undefined;
    const n = this.ids.length,
      at = (this.turn - 1) / 2,
      place = at % n;
    return this.ids[Math.floor(at / n) % 2 ? n - 1 - place : place];
  }

  /** Play stopped, or the load changed: this stretch says nothing. Measured
   * again from the normal stretch before it. */
  interrupt() {
    if (this.turn % 2) this.turn--;
    this.begin();
  }
  private begin() {
    this.from = this.last = undefined;
    this.gaps = [];
    this.works = [];
  }

  /** A frame was drawn at `now`, after `work` ms of ours. */
  frame(now: number, standing: number, work: number) {
    const gap = this.last === undefined ? 0 : now - this.last;
    if (
      this.last !== undefined &&
      (standing !== this.standing || gap > TRIAL.gapMs)
    )
      this.interrupt();
    this.standing = standing;
    this.from ??= now;
    const counting = now - this.from > TRIAL.settleMs;
    if (counting && this.last !== undefined) {
      this.gaps.push(gap);
      this.works.push(work);
    }
    this.last = now;
    if (now - this.from >= TRIAL.settleMs + TRIAL.stretchMs) this.close();
  }

  private close() {
    const ms = this.gaps.reduce((sum, gap) => sum + gap, 0),
      slow = this.gaps.filter((gap) => gap > TRIAL.slowMs);
    this.stretches.push({
      ...(this.off === undefined ? {} : { off: this.off }),
      standing: this.standing,
      fps: (this.gaps.length * 1000) / ms,
      stutter: slow.reduce((sum, gap) => sum + gap, 0) / ms,
      work: [...this.works].sort((a, b) => a - b)[this.works.length >> 1]!,
    });
    this.turn++;
    this.begin();
  }

  /** Each switch against the normal stretches right beside it, with as many
   * standing. */
  verdicts(): Verdict[] {
    return this.ids.flatMap((id) => {
      const off: Pace[] = [],
        normal: Pace[] = [];
      this.stretches.forEach((stretch, i) => {
        if (stretch.off !== id) return;
        const beside = [this.stretches[i - 1], this.stretches[i + 1]].filter(
          (s): s is Stretch =>
            !!s && s.off === undefined && s.standing === stretch.standing,
        );
        if (!beside.length) return;
        off.push(stretch);
        normal.push(meanPace(beside));
      });
      return off.length
        ? [
            {
              id,
              off: meanPace(off),
              normal: meanPace(normal),
              gains: off.map((pace, i) => pace.fps - normal[i]!.fps),
            },
          ]
        : [];
    });
  }

  /** The normal stretches by how many were standing, most first, with the
   * slowest and the fastest: a gain within that spread may be chance. */
  byStanding(): {
    standing: number;
    pace: Pace;
    /** Frames a second of each, slowest first. */
    each: number[];
  }[] {
    const normal = this.stretches.filter((s) => s.off === undefined);
    return [...new Set(normal.map((s) => s.standing))]
      .sort((a, b) => b - a)
      .map((standing) => {
        const of = normal.filter((s) => s.standing === standing);
        return {
          standing,
          pace: meanPace(of),
          each: of.map((s) => s.fps).sort((a, b) => a - b),
        };
      });
  }
}
