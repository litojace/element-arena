/**
 * Plays a chapter's tune (chapter-tunes.ts) under the story's map and its
 * comics, through the music bus. The owner's rule (31 Dec): music that
 * starts gets time to be heard. So it goes on from the map into a comic and
 * back; both parts run all the while, in step, and a mood is only which one
 * is heard: it changes at a bar line, over CROSS_S, and the music goes on
 * from where it was. It stops for a silence that is written, and as the
 * story is left.
 */
import { CHAPTER_TUNES, type Mood, type TuneId } from "./chapter-tunes";
import type { TuneBuffers } from "./tune-library";

/** From one mood to the other (s), from a bar line on. */
export const CROSS_S = 2;
/** Into a silence, and out of the story (s). */
export const HUSH_S = 0.8,
  END_S = 2;
/** It comes in at once on its cue; when its recording was late, over this. */
const LATE_RISE_S = 1.2;
/** How often a tune still to start is looked at again (ms). */
const KEEP_MS = 250;

/** What the story's screens do with the tune. */
export interface StoryTune {
  /** The tune playing, or about to. */
  readonly tune: TuneId | undefined;
  /** Play this one, in this mood: from its first bar, or on if it plays. */
  play(tune: TuneId, mood: Mood): void;
  /** How it is from now on; after a silence, from its first bar. */
  mood(mood: Mood): void;
  /** At `level` of what it is, within `seconds`: under a note, a blow. */
  level(level: number, seconds: number): void;
  /**
   * Out, over END_S; then the scene's own song comes back, or, `quiet`,
   * only the next one that starts (a fight's).
   */
  end(quiet?: boolean): void;
}

/** What the player needs of the game's audio. */
export interface TuneOut {
  /** The running context and the music bus, or none while nothing plays. */
  on(): { ctx: BaseAudioContext; bus: AudioNode } | undefined;
  /** Get its recordings; false when they can't be had this time. */
  load(ctx: BaseAudioContext, tune: TuneId): Promise<boolean>;
  ready(tune: TuneId): TuneBuffers | undefined;
  drop(): void;
  /** The scene's own song is held silent under the tune. */
  hold(held: boolean): void;
}

interface Playing {
  ctx: BaseAudioContext;
  /** The way out of both parts: its level under what the page plays. */
  all: GainNode;
  /** The whole tune's fade out. */
  out: GainNode;
  parts: Record<"calm" | "trouble", GainNode>;
  sources: AudioBufferSourceNode[];
  startedAt: number;
  bar: number;
}

/** Move `param` to `to` between `from` and `from + seconds`, from where it is. */
function ramp(
  param: AudioParam,
  to: number,
  now: number,
  from: number,
  seconds: number,
) {
  const value = param.value;
  param.cancelScheduledValues(now);
  param.setValueAtTime(value, now);
  param.setValueAtTime(value, from);
  param.linearRampToValueAtTime(to, from + seconds);
}

export class TunePlayer implements StoryTune {
  tune: TuneId | undefined;
  private is: Mood = "calm";
  private loudness = 1;
  private playing?: Playing;
  private keeper?: ReturnType<typeof setInterval>;

  constructor(private readonly out: TuneOut) {}

  play(tune: TuneId, mood: Mood) {
    if (tune === this.tune) return this.mood(mood);
    this.stop(END_S);
    this.tune = tune;
    this.is = mood;
    this.out.hold(true);
    this.keep(0);
    clearInterval(this.keeper);
    this.keeper = setInterval(() => this.keep(LATE_RISE_S), KEEP_MS);
  }

  mood(mood: Mood) {
    if (mood === this.is) return;
    this.is = mood;
    if (mood === "silent") return this.stop(HUSH_S);
    if (this.playing) this.cross(this.playing, mood);
    else this.keep(0);
  }

  level(level: number, seconds: number) {
    this.loudness = level;
    if (!this.playing) return;
    const { all, ctx } = this.playing;
    all.gain.cancelScheduledValues(ctx.currentTime);
    all.gain.setTargetAtTime(
      level,
      ctx.currentTime,
      Math.max(0.01, seconds / 3),
    );
  }

  end(quiet = false) {
    clearInterval(this.keeper);
    this.stop(END_S);
    this.tune = undefined;
    this.loudness = 1;
    this.out.drop();
    if (!quiet) this.out.hold(false);
  }

  /**
   * What is wanted plays: asked for once it can be heard, a silence ahead of
   * it or not, started when its recordings are in, and again on a fresh
   * context (audio.ts `rebuild`).
   */
  private keep(rise: number) {
    const { tune, is } = this;
    const on = this.out.on();
    if (!tune || !on) return;
    const buffers = this.out.ready(tune);
    if (!buffers) return this.fetch(tune, on.ctx);
    if (is !== "silent" && this.playing?.ctx !== on.ctx)
      this.start(tune, is, buffers, on, rise);
  }

  private fetching?: TuneId;
  private fetch(tune: TuneId, ctx: BaseAudioContext) {
    if (this.fetching === tune) return;
    this.fetching = tune;
    void this.out.load(ctx, tune).then((had) => {
      if (this.fetching === tune) this.fetching = undefined;
      // (Not to be had: the scene's song rather than nothing.)
      if (!had && this.tune === tune) this.end();
    });
  }

  private start(
    tune: TuneId,
    mood: "calm" | "trouble",
    buffers: TuneBuffers,
    { ctx, bus }: { ctx: BaseAudioContext; bus: AudioNode },
    rise: number,
  ) {
    const now = ctx.currentTime;
    const { bars, parts } = CHAPTER_TUNES[tune];
    const all = ctx.createGain(),
      out = ctx.createGain();
    all.gain.value = this.loudness;
    out.gain.value = rise ? 0 : 1;
    if (rise) ramp(out.gain, 1, now, now, rise);
    all.connect(out).connect(bus);
    const sources: AudioBufferSourceNode[] = [];
    const part = (name: "calm" | "trouble") => {
      const source = ctx.createBufferSource(),
        gain = ctx.createGain();
      source.buffer = buffers[name];
      source.loop = true;
      gain.gain.value = name === mood ? parts[name].gain : 0;
      source.connect(gain).connect(all);
      source.start(now);
      sources.push(source);
      return gain;
    };
    this.playing = {
      ctx,
      all,
      out,
      parts: { calm: part("calm"), trouble: part("trouble") },
      sources,
      startedAt: now,
      bar: buffers.calm.duration / bars,
    };
  }

  /** The other part, from the next bar line on. */
  private cross(playing: Playing, mood: "calm" | "trouble") {
    const now = playing.ctx.currentTime;
    const into = (now - playing.startedAt) % playing.bar;
    const line = now + (playing.bar - into);
    const { parts } = CHAPTER_TUNES[this.tune!];
    for (const name of ["calm", "trouble"] as const)
      ramp(
        playing.parts[name].gain,
        name === mood ? parts[name].gain : 0,
        now,
        line,
        CROSS_S,
      );
  }

  private stop(seconds: number) {
    const playing = this.playing;
    this.playing = undefined;
    if (!playing) return;
    const now = playing.ctx.currentTime;
    ramp(playing.out.gain, 0, now, now, seconds);
    for (const source of playing.sources) source.stop(now + seconds + 0.05);
    playing.sources[0].onended = () => playing.out.disconnect();
  }
}
