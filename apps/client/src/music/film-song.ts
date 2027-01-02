/**
 * A film's own song: one recording cut to its pictures, its voices' room
 * already in it, played once through on the music's bus (so the music slider
 * and Sound off are obeyed), and never a scene's song (music-files.ts).
 *
 * The film says where it is as each picture comes (`follow`). A song that is
 * there goes on untouched; one that fell behind (the game was away, the
 * sound came on late) joins the film where it is now.
 */
import { decodeSong, readSong } from "../music-files";

export interface FilmTrack {
  url: string;
  /** The file's level in the mix. */
  gain: number;
}

/** What a film plays its song through. */
export interface SongPlayer {
  /** Fetch and decode it; resolves once it is ready or isn't coming. */
  prepare(track: FilmTrack): Promise<void>;
  /** The film is `at` seconds into itself. */
  follow(at: number): void;
  /** Gone within about `seconds`. */
  fade(seconds: number): void;
  /** The film is over: the recording is let go. */
  release(): void;
}

/** Further than this from its film, a song joins it again (s). */
const OFF = 0.12;
/** What comes in or gives way mid-song does so over this long (s). */
const JOIN = 0.08;
/** What is left of it as the film closes (s). */
const LEAVE = 0.25;

interface Voice {
  ctx: BaseAudioContext;
  source: AudioBufferSourceNode;
  gain: GainNode;
  /** When on the context's clock the song began, or would have. */
  zero: number;
}

const loadSong = async (context: BaseAudioContext, url: string) =>
  decodeSong(context, await readSong(await fetch(url)));

export class FilmSong implements SongPlayer {
  private track?: FilmTrack;
  private buffer?: AudioBuffer;
  private loading?: Promise<void>;
  private voice?: Voice;

  /**
   * `context`: the game's, running or not. `bus`: where to play, or none
   * while no music can be heard.
   */
  constructor(
    private readonly context: () => BaseAudioContext | undefined,
    private readonly bus: () => AudioNode | undefined,
    private readonly load = loadSong,
  ) {}

  prepare(track: FilmTrack) {
    this.release();
    this.track = track;
    return this.fetch();
  }

  /** (Asked for again where there was no context to decode with.) */
  private fetch(): Promise<void> {
    const { track } = this;
    const context = this.context();
    if (!track || !context || this.buffer) return Promise.resolve();
    this.loading ??= this.load(context, track.url)
      .then((buffer) => {
        if (this.track === track) this.buffer = buffer;
      })
      .catch((error) => {
        console.warn(`Film song: ${track.url} not loaded`, error);
      })
      .finally(() => (this.loading = undefined));
    return this.loading;
  }

  follow(at: number) {
    const ctx = this.context();
    const bus = this.bus();
    if (!ctx || !bus || !this.track) return;
    if (!this.buffer) return void this.fetch();
    const now = ctx.currentTime;
    const { voice } = this;
    if (voice?.ctx === ctx && Math.abs(now - voice.zero - at) < OFF) return;
    this.fade(JOIN);
    if (at >= this.buffer.duration) return;
    const source = ctx.createBufferSource(),
      gain = ctx.createGain();
    source.buffer = this.buffer;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(this.track.gain, now + JOIN);
    source.connect(gain).connect(bus);
    source.onended = () => {
      for (const node of [source, gain]) node.disconnect();
    };
    source.start(now, at);
    this.voice = { ctx, source, gain, zero: now - at };
  }

  fade(seconds: number) {
    const { voice } = this;
    this.voice = undefined;
    if (!voice) return;
    const now = voice.ctx.currentTime;
    voice.gain.gain.cancelScheduledValues(now);
    voice.gain.gain.setTargetAtTime(0, now, seconds / 3);
    // (Three times the fade: the curve is 80 dB down, so no click.)
    voice.source.stop(now + seconds * 3);
  }

  release() {
    this.fade(LEAVE);
    this.track = this.buffer = this.loading = undefined;
  }
}
