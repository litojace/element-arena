/**
 * The music under a story comic while it is read: one long loop a chapter
 * (story/comic/reading-music.ts), quiet, on the music's bus (so the Music
 * slider and Sound off are obeyed), and never with another song: the
 * scene's is held down until this one is gone (audio.ts holdMusic).
 *
 * It keeps its place: a chapter's next comic, or the same one after a
 * fight, goes on from where the last one left it, so a fast reader doesn't
 * hear its opening over and over. Only the piece being read is kept
 * decoded, and only while it is read.
 *
 * How loud it is from moment to moment is the comic's to say (`level`);
 * under the sounds of the page's place it goes down by itself (give-way.ts).
 */
import { decodeSong, readSong } from "../music-files";
import { glide } from "../sounds/glide";
import { DECODES } from "./decode-line";
import { giveWay } from "./give-way";

export interface ReadingTrack {
  url: string;
  /** The file's level in the mix. */
  gain: number;
  /** The part that repeats (s): an AAC file's own ends don't meet. */
  loop: { from: number; to: number };
  /** The rate it is decoded at, Hz: enough for what it has to hear. */
  rate: number;
}

/** What a comic plays its music through. */
export interface ReadingPlayer {
  /** From where it was left, once it is there; resolves when it plays or
   *  isn't coming. */
  play(track: ReadingTrack): Promise<void>;
  /** At `level` of what it is, within `seconds`. */
  level(level: number, seconds: number): void;
  /** The comic closes: it fades, its place is kept, its recording let go. */
  leave(): void;
}

/** It comes in over this long (s). */
const RISE = 2;
/** And is gone this long after its comic closes (s): before a fight's song. */
const LEAVE = 0.5;
/** How often it is looked after: a fresh audio context, a page's place that
 *  sounds since (ms). */
const KEEP_MS = 250;

interface Voice {
  ctx: BaseAudioContext;
  source: AudioBufferSourceNode;
  /** In, out and the track's own level. */
  rise: GainNode;
  /** The comic's level. */
  level: GainNode;
  /** Down under the page's place. */
  under: GainNode;
  /** When on the context's clock the loop's start was, or would have been. */
  zero: number;
  place?: { node: AudioNode; off: () => void };
}

const loadReading = async (
  context: BaseAudioContext,
  { url, rate }: ReadingTrack,
  signal: AbortSignal,
) => {
  const bytes = await readSong(await fetch(url, { signal, priority: "low" }));
  return DECODES.run(async () => {
    if (signal.aborted) throw new Error("the comic closed");
    return decodeSong(context, bytes, rate);
  });
};

export class ReadingSong implements ReadingPlayer {
  private track?: ReadingTrack;
  private buffer?: AudioBuffer;
  private loading?: { done: Promise<void>; stop: AbortController };
  private voice?: Voice;
  private loudness = 1;
  /** How far into its loop each piece was left (s), by its address. */
  private readonly places = new Map<string, number>();
  private keeper?: ReturnType<typeof setInterval>;
  private gone?: ReturnType<typeof setTimeout>;

  /**
   * `context`: the game's, running or not. `bus`: where to play, or none
   * while no music can be heard. `place`: what the page's place sounds
   * through, once it does. `holdScene`: no other song while this one is on.
   */
  constructor(
    private readonly context: () => BaseAudioContext | undefined,
    private readonly bus: () => AudioNode | undefined,
    private readonly place: () => AudioNode | undefined,
    private readonly holdScene: (held: boolean) => void,
    private readonly load = loadReading,
  ) {}

  async play(track: ReadingTrack) {
    if (this.track?.url === track.url) return this.loading?.done;
    this.leave();
    this.track = track;
    this.keeper = setInterval(() => this.keep(), KEEP_MS);
    this.keep();
    return this.loading?.done;
  }

  level(level: number, seconds: number) {
    this.loudness = level;
    const { voice } = this;
    if (voice) glide(voice.level.gain, level, voice.ctx.currentTime, seconds);
  }

  leave() {
    if (!this.track) return;
    clearInterval(this.keeper);
    this.loading?.stop.abort();
    const { voice } = this;
    if (voice) {
      this.remember();
      const now = voice.ctx.currentTime;
      glide(voice.rise.gain, 0, now, LEAVE);
      // (Three times the fade: the curve is 80 dB down, so no click.)
      voice.source.stop(now + LEAVE * 3);
      this.gone = setTimeout(() => this.holdScene(false), LEAVE * 1000);
    }
    this.track = this.buffer = this.loading = this.voice = undefined;
  }

  /** It plays, if it can be heard: on the game's context of now, and under
   *  the place heard now. */
  private keep() {
    const { track, voice } = this;
    const ctx = this.context();
    const bus = this.bus();
    if (!track || !ctx || !bus) return;
    if (!this.buffer) return this.fetch(track, ctx);
    if (voice?.ctx !== ctx) {
      // (A fresh context: what played on the old one went with it.)
      if (voice) this.remember();
      this.start(track, this.buffer, ctx, bus);
    }
    this.giveWayToPlace();
  }

  /** Once a play: one that failed is tried again by the next comic. */
  private fetch(track: ReadingTrack, ctx: BaseAudioContext) {
    if (this.loading) return;
    const stop = new AbortController();
    const done = this.load(ctx, track, stop.signal).then(
      (buffer) => {
        if (stop.signal.aborted) return;
        this.buffer = buffer;
        this.keep();
      },
      (error: unknown) => {
        if (!stop.signal.aborted)
          console.warn(`Reading music: ${track.url} not loaded`, error);
      },
    );
    this.loading = { done, stop };
  }

  private start(
    { url, gain, loop }: ReadingTrack,
    buffer: AudioBuffer,
    ctx: BaseAudioContext,
    bus: AudioNode,
  ) {
    const source = ctx.createBufferSource(),
      rise = ctx.createGain(),
      level = ctx.createGain(),
      under = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = loop.from;
    source.loopEnd = loop.to;
    const now = ctx.currentTime,
      at = this.places.get(url) ?? 0;
    // (Their own values, not ones scheduled at `now`: `glide` cancels those.)
    rise.gain.value = 0;
    level.gain.value = this.loudness;
    source.connect(rise).connect(level).connect(under).connect(bus);
    source.onended = () => {
      voice.place?.off();
      for (const node of [source, rise, level, under]) node.disconnect();
    };
    const voice: Voice = { ctx, source, rise, level, under, zero: now - at };
    this.voice = voice;
    clearTimeout(this.gone);
    this.holdScene(true);
    source.start(now, loop.from + at);
    glide(rise.gain, gain, now, RISE);
  }

  private giveWayToPlace() {
    const { voice } = this;
    const node = this.place();
    if (!voice || !node || voice.place?.node === node) return;
    if (node.context !== voice.ctx) return;
    voice.place?.off();
    voice.place = { node, off: giveWay(voice.ctx, node, voice.under.gain) };
  }

  /** Where the piece is now, for the next time. */
  private remember() {
    const { voice, track } = this;
    if (!voice || !track) return;
    const long = track.loop.to - track.loop.from;
    this.places.set(track.url, (voice.ctx.currentTime - voice.zero) % long);
  }
}
