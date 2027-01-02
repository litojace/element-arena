import lobbyUrl from "./music/lobby.m4a";
import lobbyStrollUrl from "./music/lobby-stroll.m4a";
import pvpUrl from "./music/pvp.m4a";
import pvpAltUrl from "./music/pvp-alt.m4a";
import pvpFunkUrl from "./music/pvp-funk.m4a";
import pvpHeroUrl from "./music/pvp-hero.m4a";
import raidUrl from "./music/raid.m4a";
import raidChargeUrl from "./music/raid-charge.m4a";
import spireUrl from "./music/spire.m4a";
import spireClimbUrl from "./music/spire-climb.m4a";
import victoryUrl from "./music/victory.m4a";
import defeatUrl from "./music/defeat.m4a";
import drawUrl from "./music/draw.m4a";
import { DECODES, type DecodeLine } from "./music/decode-line";
import { isHubSong, placeOf, songOf, type Song } from "./music/song-turns";

/**
 * The soundtrack: ten recordings, one file per theme
 * (a place with several takes turns: music/song-turns.ts),
 * played through Web Audio (audio.ts). There is no other music: until a
 * theme's recording is decoded, the music is quiet (owner, 9 Dec: the
 * synthesized tunes that stood in are gone). docs/music.md, "The
 * recordings", has how each was cut and levelled.
 */
export type BackgroundTheme = Song;
export type ResultTheme = "victory" | "defeat" | "draw";
export type MusicTheme = BackgroundTheme | ResultTheme;
export function isResultTheme(theme: MusicTheme): theme is ResultTheme {
  return theme === "victory" || theme === "defeat" || theme === "draw";
}
export interface MusicTrack {
  url: string;
  /**
   * A background plays its whole file, cut to loop, then again
   * from the top (owner, 8 Dec); a result plays once.
   */
  loop: boolean;
  /** The file's level in the mix (docs/music.md, "Level in the game"). */
  gain: number;
}
/**
 * Backgrounds: lobby 171.4 s (75 whole bars, its ending ringing into its
 * intro; owner, 22 Dec), lobby-stroll 153.6 s, pvp 178.7 s, pvp-alt 166.0 s,
 * pvp-funk 165.0 s, pvp-hero 180.0 s, raid 176.2 s, raid-charge 160.0 s,
 * spire 179.6 s, spire-climb 176.4 s.
 * Results: victory 7.5 s, defeat 9.6 s, draw 5.4 s.
 */
export const MUSIC_TRACKS: Record<MusicTheme, MusicTrack> = {
  lobby: { url: lobbyUrl, loop: true, gain: 0.294 },
  "lobby-stroll": { url: lobbyStrollUrl, loop: true, gain: 0.221 },
  pvp: { url: pvpUrl, loop: true, gain: 0.363 },
  "pvp-alt": { url: pvpAltUrl, loop: true, gain: 0.458 },
  "pvp-funk": { url: pvpFunkUrl, loop: true, gain: 0.346 },
  "pvp-hero": { url: pvpHeroUrl, loop: true, gain: 0.338 },
  raid: { url: raidUrl, loop: true, gain: 0.38 },
  "raid-charge": { url: raidChargeUrl, loop: true, gain: 0.266 },
  spire: { url: spireUrl, loop: true, gain: 0.355 },
  "spire-climb": { url: spireClimbUrl, loop: true, gain: 0.331 },
  victory: { url: victoryUrl, loop: false, gain: 0.351 },
  defeat: { url: defeatUrl, loop: false, gain: 0.249 },
  draw: { url: drawUrl, loop: false, gain: 0.343 },
};

/**
 * What decodes at launch, in order: the Lobby's first (it plays under the
 * title screen and the Lobby), then the next duel's song (PLAY goes to a duel
 * most often) and the three endings. A raid or the Spire decodes its own
 * behind its loading screen.
 */
export const warmOrder = (): MusicTheme[] => [
  songOf("lobby"),
  songOf("pvp"),
  "victory",
  "defeat",
  "draw",
];
/** A PvP, raid or Spire song: one of them is kept decoded at a time. */
function isBattleTheme(theme: MusicTheme) {
  return !!placeOf(theme) && !isHubSong(theme);
}
/** Downloads a recording; null turns the recordings off (no music). */
export type MusicFetcher = ((url: string) => Promise<ArrayBuffer>) | null;
const fetchBytes: MusicFetcher = async (url) => readSong(await fetch(url));
/**
 * A song's bytes from its response. In the iOS app, Capacitor serves the
 * game's files itself (WebViewAssetHandler.swift) and answers an audio file
 * (m4a, mp3...) without an HTTP status, which WebKit's fetch reports as
 * status 0 and `ok` false although the whole file is there. Taking `ok` at
 * its word left every song "failed" on the iPhone: it played the old
 * synthesized tunes instead, then nothing once they were gone (9 Dec). So
 * status 0 with bytes counts, and only an HTTP error or no bytes fails.
 */
export async function readSong(response: Response) {
  if (!response.ok && response.status !== 0)
    throw new Error(`Music ${response.status}`);
  const bytes = await response.arrayBuffer();
  if (!bytes.byteLength) throw new Error("Music: no bytes");
  return bytes;
}

/**
 * The recordings, decoded ahead (audio.ts warm, prepare; owner, 9 Dec: the
 * new music ready at once) at 32 kHz (DECODE_RATE). Kept: the Lobby's and
 * the three endings always (about 50 MB), and one battle track (a PvP, raid
 * or Spire song, about 46 MB): the one asked for last. A battle track asked
 * for earlier that finishes decoding later is not kept, and keeping one drops
 * the last. All of them would take about 443 MB: too much for an older
 * iPhone (docs/music.md, "Loading and memory").
 *
 * One song decodes at a time (music/decode-line.ts), and a room asks for four. A decode
 * that fails at 32 kHz is tried again at the audio context's own rate. A
 * failed download or decode is tried again the next time it is asked for:
 * nothing turns the recordings off for good (it used to, and the iPhone
 * app then played the old synthesized tunes, 9 Dec).
 */
export class MusicLibrary {
  private bytes = new Map<MusicTheme, Promise<ArrayBuffer>>();
  private decoding = new Map<MusicTheme, Promise<AudioBuffer | undefined>>();
  private buffers = new Map<MusicTheme, AudioBuffer>();
  /** Recordings whose last load failed (tried again next time). */
  private failed = new Set<MusicTheme>();
  /** The battle track asked for last: the one kept. */
  private battle?: MusicTheme;
  constructor(
    private fetcher: MusicFetcher = fetchBytes,
    private line: DecodeLine = DECODES,
  ) {}
  /** Whether recordings can play here (a test turns them off). */
  get on() {
    return !!this.fetcher;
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
  /**
   * Fetch and decode a recording; undefined when it can't be had now. One
   * whose last load failed isn't tried again until `retryFailed` (back in
   * the hub), so nothing is fetched in a fight.
   */
  load(context: BaseAudioContext, theme: MusicTheme) {
    if (isBattleTheme(theme) && this.battle !== theme) {
      // The last battle track goes now, before the new one decodes, so the
      // two are never held together (the peak stays at about 96 MB).
      this.battle = theme;
      for (const other of [...this.buffers.keys()])
        if (isBattleTheme(other)) this.buffers.delete(other);
    }
    const ready = this.buffers.get(theme);
    if (ready) return Promise.resolve(ready);
    if (!this.on || this.failed.has(theme)) return Promise.resolve(undefined);
    let decoding = this.decoding.get(theme);
    if (decoding) return decoding;
    decoding = this.fetch(theme)
      .then((data) => {
        // Decoding detaches the bytes: a later load fetches them again
        // (from the browser's cache).
        this.bytes.delete(theme);
        // Each download decodes after the ones that came before it; a
        // battle track no longer wanted by then (a raid room asked for the
        // raid's) isn't decoded at all.
        return this.line.run(async () => {
          if (isBattleTheme(theme) && theme !== this.battle) throw UNWANTED;
          return decodeSong(context, data);
        });
      })
      .then((buffer) => {
        this.keep(theme, buffer);
        return buffer;
      })
      .catch((error) => {
        // Not coming this time: the music stays quiet, nothing waits for
        // it (settled), and the next ask from the hub tries again.
        if (error === UNWANTED) return undefined;
        this.failed.add(theme);
        // Said in the console (Safari's Web Inspector on an iPhone): which
        // song, and whether its download or its decode failed.
        console.warn(`Music: ${theme} not loaded`, error);
        return undefined;
      })
      .finally(() => this.decoding.delete(theme));
    this.decoding.set(theme, decoding);
    return decoding;
  }
  /**
   * Load a recording nobody has asked for yet. Never a battle track over
   * another a match already asked for: launch warms a duel's song after the
   * Lobby's and the fight's sounds are in, and on a slow network a raid's
   * may be ready or playing by then, and would be dropped for it.
   */
  warm(context: BaseAudioContext, theme: MusicTheme) {
    if (isBattleTheme(theme) && this.battle && this.battle !== theme)
      return Promise.resolve(undefined);
    return this.load(context, theme);
  }
  /**
   * Nothing more to wait for: the recording is decoded, or it isn't coming
   * this time (recordings off, or its last download or decode failed).
   */
  settled(theme: MusicTheme) {
    return this.buffers.has(theme) || !this.on || this.failed.has(theme);
  }
  /** Let the songs whose last load failed be tried again (one, or all). */
  retryFailed(theme?: MusicTheme) {
    if (theme) this.failed.delete(theme);
    else this.failed.clear();
  }
  /** A download or decode is under way. */
  get busy() {
    return this.decoding.size > 0;
  }
  /** The themes whose recordings are decoded. */
  decoded() {
    return [...this.buffers.keys()];
  }
  private keep(theme: MusicTheme, buffer: AudioBuffer) {
    this.failed.delete(theme);
    if (isBattleTheme(theme)) {
      // Another battle track was asked for since: this one isn't kept.
      if (theme !== this.battle) return;
      for (const other of [...this.buffers.keys()])
        if (isBattleTheme(other)) this.buffers.delete(other);
    }
    this.buffers.set(theme, buffer);
  }
}
/** A battle track skipped because another was asked for since. */
const UNWANTED = new Error("Another battle track is wanted");
/**
 * The files are AAC, which cuts what is above about 17 kHz, and what sits
 * between 16 and 17 kHz is about 48 dB under the loudest band: decoded at
 * 32 kHz (up to 16 kHz), a song takes two thirds of the memory it would at
 * the phone's 48 kHz, and sounds the same. A buffer plays in any context.
 */
export const DECODE_RATE = 32000;
function decoder(context: BaseAudioContext, rate: number): BaseAudioContext {
  try {
    if (typeof OfflineAudioContext === "function")
      return new OfflineAudioContext(2, 1, rate);
  } catch {
    /* A browser without that rate decodes at its own. */
  }
  return context;
}
/**
 * Decode at `rate`; where that fails, at the context's own rate (a copy of
 * the bytes is kept for it, since a decode detaches them).
 */
export async function decodeSong(
  context: BaseAudioContext,
  data: ArrayBuffer,
  rate = DECODE_RATE,
) {
  const small = decoder(context, rate);
  if (small === context) return decode(context, data);
  const spare = data.slice(0);
  try {
    return await decode(small, data);
  } catch (error) {
    console.warn(
      `Music: no decode at ${rate} Hz, trying the context's rate`,
      error,
    );
    return decode(context, spare);
  }
}
/**
 * Older Safari decodes only through the callbacks; newer browsers do both.
 * The story's sounds decode through it too (sounds/sound-files.ts).
 */
export function decode(context: BaseAudioContext, data: ArrayBuffer) {
  return new Promise<AudioBuffer>((resolve, reject) => {
    if (typeof context.decodeAudioData !== "function")
      return reject(new Error("No decoder"));
    const promise = context.decodeAudioData(data, resolve, reject);
    promise?.catch?.(reject);
  });
}
