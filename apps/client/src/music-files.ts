import lobbyUrl from "./music/lobby.m4a";
import pvpUrl from "./music/pvp.m4a";
import raidUrl from "./music/raid.m4a";
import spireUrl from "./music/spire.m4a";
import victoryUrl from "./music/victory.m4a";
import defeatUrl from "./music/defeat.m4a";
import drawUrl from "./music/draw.m4a";
import { isResultTheme, type MusicTheme } from "./music-score";

/**
 * The recorded soundtrack (owner, 8 Dec 2026): one file per theme, played
 * through Web Audio (audio.ts). docs/music.md, "The recordings", has how
 * each was cut and levelled.
 */
export interface MusicTrack {
  url: string;
  /**
   * The loop, in seconds of the file. Each background file is its loop with
   * a quarter second of padding on each side, so the join stays seamless
   * even where a decoder keeps the AAC encoder's priming samples.
   */
  loop?: { start: number; end: number };
  /** The file's level in the mix, against the synthesized tune it replaces. */
  gain: number;
}
/**
 * Loops: lobby 120.0 s (60 bars at 120 BPM), pvp 116.57 s (68 bars at
 * 140), raid 89.14 s (52 bars at 140), spire 89.60 s (56 bars at 150).
 * Results play once: victory 8.0 s, defeat 9.6 s, draw 5.4 s.
 */
export const MUSIC_TRACKS: Record<MusicTheme, MusicTrack> = {
  lobby: { url: lobbyUrl, loop: { start: 0.25, end: 120.25 }, gain: 0.432 },
  pvp: { url: pvpUrl, loop: { start: 0.25, end: 116.821383 }, gain: 0.457 },
  raid: { url: raidUrl, loop: { start: 0.25, end: 89.39288 }, gain: 0.495 },
  spire: { url: spireUrl, loop: { start: 0.25, end: 89.852857 }, gain: 0.422 },
  victory: { url: victoryUrl, gain: 0.442 },
  defeat: { url: defeatUrl, gain: 0.313 },
  draw: { url: drawUrl, gain: 0.432 },
};

/** Downloads a recording; null turns the recordings off (the synth plays). */
export type MusicFetcher = ((url: string) => Promise<ArrayBuffer>) | null;
const fetchBytes: MusicFetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Music ${response.status}`);
  return response.arrayBuffer();
};

/**
 * The recordings, fetched and decoded when they are about to play. A
 * decoded two-minute track takes about 45 MB, so only the Lobby's, the
 * results' (small) and one other background's are kept: the battle's last
 * track is dropped when another one loads. A failed download leaves the
 * theme to the synthesized tune and is tried again next time; a browser
 * that can't decode one gets the synthesized tunes from then on.
 */
export class MusicLibrary {
  private bytes = new Map<MusicTheme, Promise<ArrayBuffer>>();
  private decoding = new Map<MusicTheme, Promise<AudioBuffer | undefined>>();
  private buffers = new Map<MusicTheme, AudioBuffer>();
  /** Set when the browser can't decode the recordings. */
  private undecodable = false;
  constructor(private fetcher: MusicFetcher = fetchBytes) {}
  /** Whether recordings can play here (else the synth plays at once). */
  get on() {
    return !!this.fetcher && !this.undecodable;
  }
  /** The decoded recording, if it is ready now. */
  ready(theme: MusicTheme) {
    return this.buffers.get(theme);
  }
  /** Download a recording ahead (no audio context needed yet). */
  fetch(theme: MusicTheme) {
    let bytes = this.bytes.get(theme);
    if (!bytes) {
      if (!this.fetcher) return Promise.reject(new Error("Recordings off"));
      bytes = this.fetcher(MUSIC_TRACKS[theme].url);
      this.bytes.set(theme, bytes);
      // A failed download is tried again the next time it is asked for.
      bytes.catch(() => this.bytes.delete(theme));
    }
    return bytes;
  }
  /** Fetch and decode a recording; undefined when it can't be had. */
  load(context: BaseAudioContext, theme: MusicTheme) {
    const ready = this.buffers.get(theme);
    if (ready) return Promise.resolve(ready);
    if (!this.on) return Promise.resolve(undefined);
    let decoding = this.decoding.get(theme);
    if (decoding) return decoding;
    decoding = this.fetch(theme)
      .then((data) => {
        // Decoding detaches the bytes: a later load fetches them again
        // (from the browser's cache).
        this.bytes.delete(theme);
        return decode(context, data).catch((error) => {
          this.undecodable = true;
          throw error;
        });
      })
      .then((buffer) => {
        this.keep(theme, buffer);
        return buffer;
      })
      .catch(() => undefined)
      .finally(() => this.decoding.delete(theme));
    this.decoding.set(theme, decoding);
    return decoding;
  }
  private keep(theme: MusicTheme, buffer: AudioBuffer) {
    if (theme !== "lobby" && !isResultTheme(theme))
      for (const other of [...this.buffers.keys()])
        if (other !== "lobby" && !isResultTheme(other))
          this.buffers.delete(other);
    this.buffers.set(theme, buffer);
  }
}
/** Older Safari decodes only through the callbacks; newer browsers do both. */
function decode(context: BaseAudioContext, data: ArrayBuffer) {
  return new Promise<AudioBuffer>((resolve, reject) => {
    if (typeof context.decodeAudioData !== "function")
      return reject(new Error("No decoder"));
    const promise = context.decodeAudioData(data, resolve, reject);
    promise?.catch?.(reject);
  });
}
