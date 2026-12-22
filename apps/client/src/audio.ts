import { holdSound, type HeldSound } from "./sounds/held-sound";
import {
  MUSIC_TRACKS,
  MusicLibrary,
  warmOrder,
  isResultTheme,
  type MusicTheme,
} from "./music-files";
import type { GameEvent } from "@arena/shared";
import {
  onPageHide,
  onPageShow,
  onVisibilityChange,
  onWindowFocus,
} from "./app/lifecycle";
import { playRecipe } from "./sfx";
import { PVP_SONGS, pvpSong, turnPvpSong } from "./music/pvp-song";
import { cueSong, type CuedSong } from "./music/song-cue";
import {
  CUE_SOUNDS,
  SoundLibrary,
  SOUND_FILES,
  type SoundId,
} from "./sounds/sound-files";
import type { CueId } from "./sfx-recipes";
import {
  cueCall,
  eventSound,
  ownCastCall,
  type SoundCall,
  type SoundView,
} from "./battle-sounds";
// The soundtrack's recordings (music-files.ts), quiet until one is decoded,
// and synthesized combat effects (sfx-recipes.ts).
/**
 * The music bus: the slider's level times this. It was 0.5 with a 12%
 * default, which put the music near -53 dB, too quiet on a phone even at
 * full slider (owner, 26 Nov 2026). A limiter now keeps a full slider clean.
 */
const MIX = 1;
/**
 * The Music slider's level as heard: its square, so the low end is really
 * quiet (owner, 8 Dec: "mức âm lượng để nhỏ mà khá to"). 0 is silent and
 * 100% full, as before; 50% is a quarter (-12 dB), 30% -21 dB, 10% -40 dB.
 */
export const musicLevel = (slider: number) => slider * slider;
const isPvpSong = (theme: MusicTheme) =>
  (PVP_SONGS as readonly MusicTheme[]).includes(theme);
/** A player who never moved the Music slider: 50%, a quarter's level. */
export const MUSIC_DEFAULT = 0.5;
/**
 * The Lobby's song, if it failed to load, is asked for again after this
 * long, a few times (a flaky download, a decode the phone refused).
 */
const RETRY_MS = 3000;
const RETRIES = 3;
/** A result that comes later than this after its moment stays quiet. */
const RESULT_LATE_MS = 3000;

/** After a return to the game, how long its audio clock is given to move. */
const ALIVE_CHECK_MS = 600;
/** Between suspending and resuming a context that came back stopped. */
const ALIVE_KICK_MS = 250;
/** Resumes a state change may ask for, after each return to the game. */
const AUTO_RESUMES = 3;
/** Between resumes asked by a state change. */
const AUTO_RESUME_GAP_MS = 2000;
/** The effects bus: a recipe peaking near 1 plays at this times the volume. */
const SFX_GAIN = 0.52;
/**
 * Raid boss cues go through the effects bus (its level and limiter): this
 * makes them 2.5 times what they were, as the other effects (26 Nov).
 */
const RAID_CUE = 2.5 / SFX_GAIN;
/**
 * A safety limiter at `threshold` dB: a full slider or many sounds at once
 * stay clean. Absent where a browser (or a test) has no compressor.
 */
function limiter(ctx: AudioContext, threshold: number) {
  const node = ctx.createDynamicsCompressor?.();
  if (!node) return undefined;
  node.threshold.value = threshold;
  node.knee.value = 6;
  node.ratio.value = 12;
  node.attack.value = 0.001;
  node.release.value = 0.2;
  node.connect(ctx.destination);
  return node;
}
/** The ratio a call plays at: its own pitch, and a little chance on top. */
const callPitch = (call: SoundCall) =>
  (call.pitch ?? 1) * (call.vary ? 0.97 + Math.random() * 0.06 : 1);
/** How long a sound cut short takes to fall silent (s): no click. */
const CUT_FADE = 0.05;
/** A way into `bus` that falls silent at `at`. */
export function cutShort(ctx: BaseAudioContext, bus: AudioNode, at: number) {
  const gate = ctx.createGain();
  gate.gain.setValueAtTime(1, at);
  gate.gain.linearRampToValueAtTime(0, at + CUT_FADE);
  gate.connect(bus);
  return gate;
}
/** Sounds at once: yours always up to the first, others' up to the second. */
const SFX_VOICES = 14;
const SFX_VOICES_OTHERS = 9;
export class AudioManager {
  private lastRaidSound = new Map<string, number>();
  context?: AudioContext;
  /** Defaults for a player who never moved the sliders (Settings, Sound). */
  music = Number(localStorage.getItem("arena-music") ?? MUSIC_DEFAULT);
  effects = Number(localStorage.getItem("arena-effects") ?? 0.6);
  private musicBus?: GainNode;
  /**
   * The scene's song on its way to the music bus: held down under a story
   * comic (holdMusic) while a song the comic cues plays on the bus itself.
   */
  private sceneBus?: GainNode;
  private scoreBus?: GainNode;
  /** The theme's recording, while it plays. */
  private recording?: AudioBufferSourceNode;
  /** The recordings, fetched and decoded as they are about to play. */
  tracks = new MusicLibrary();
  /** The recorded sound effects (the story's), as screens ask for them. */
  sounds = new SoundLibrary();
  /** Those asked for so far (prepareSounds). */
  private wantedSounds = new Set<SoundId>();
  private theme: MusicTheme = "lobby";
  /** Counts theme starts, so a late recording knows if it is still wanted. */
  private generation = 0;
  private retry?: ReturnType<typeof setTimeout>;
  private autoStarted = false;
  private startupListeners?: AbortController;
  start() {
    if (this.autoStarted) return;
    this.autoStarted = true;
    this.startupListeners = new AbortController();
    const signal = this.startupListeners.signal;
    const resume = () => this.unlock();
    for (const event of ["pointerdown", "touchend", "keydown"])
      document.addEventListener(event, resume, {
        capture: true,
        passive: true,
        signal,
      });
    const foreground = () => {
      this.updateMusicGain();
      if (document.hidden) this.background();
      else this.foreground();
    };
    onVisibilityChange(foreground, { signal });
    onPageShow(foreground, { signal });
    onWindowFocus(foreground, { signal });
    onPageHide(() => this.background(), { signal });
    this.unlock();
    this.warm();
  }
  /**
   * From launch: the Lobby's song first, then a duel's and the endings,
   * one at a time in the background (owner, 9 Dec: the music ready at
   * once). A raid's or the Spire's decodes behind its loading screen.
   * Without an audio context yet, they download.
   */
  private warm() {
    const ctx = this.context;
    if (this.music <= 0) return;
    if (!ctx) {
      for (const theme of warmOrder())
        void this.tracks.fetch(theme).catch(() => {});
      return;
    }
    void this.tracks.load(ctx, "lobby").then(() => {
      // (A Lobby's song that failed is asked for again by begin.)
      for (const theme of warmOrder())
        if (theme !== "lobby") void this.tracks.load(ctx, theme);
    });
  }
  /**
   * Fetch and decode the recorded sounds a screen is about to play, before
   * it shows; resolves once each is decoded or isn't coming. With the
   * effects off, or no audio context yet, they load when that changes.
   */
  prepareSounds(ids: readonly SoundId[]) {
    for (const id of ids) this.wantedSounds.add(id);
    return this.loadSounds(ids);
  }
  /** Those sounds are decoded, or not coming (nothing to wait for). */
  soundsPrepared(ids: readonly SoundId[]) {
    return this.effects <= 0 || !this.context || this.sounds.settled(ids);
  }
  private loadSounds(ids: Iterable<SoundId> = this.wantedSounds) {
    return this.context && this.effects > 0
      ? this.sounds.load(this.context, [...ids])
      : Promise.resolve();
  }
  /** The themes whose recordings are decoded (for the visual tests). */
  decoded() {
    return this.tracks.decoded();
  }
  /**
   * Fetch and decode recordings a scene is about to play (a match's from
   * its room), so none loads in the fight.
   */
  prepare(themes: readonly MusicTheme[]) {
    if (this.music <= 0) return;
    for (const theme of themes)
      if (this.context) void this.tracks.load(this.context, theme);
      else void this.tracks.fetch(theme).catch(() => {});
  }
  /**
   * Those recordings are decoded (or not coming): a match's loading screen
   * waits for this, so no song is decoded while the fight runs. True with
   * the music off, and before there is any audio to decode with.
   */
  prepared(themes: readonly MusicTheme[]) {
    if (this.music <= 0 || !this.context) return true;
    return themes.every((theme) => this.tracks.settled(theme));
  }
  /** No song is downloading or decoding (a match starts only then). */
  get idle() {
    return this.music <= 0 || !this.context || !this.tracks.busy;
  }
  // Courts have no background sound (owner, 10 Dec: "bỏ hết mấy cái tiếng
  // đó đi. Xoá luôn đừng bao giờ thêm lại nếu có design sân mới"): a match
  // plays its recorded song and the effects, nothing under them
  // (tests/unit/no-court-ambience.test.ts).
  private updateMusicGain(ease = 0.08) {
    if (!this.context || !this.musicBus) return;
    this.musicBus.gain.setTargetAtTime(
      document.hidden ? 0 : musicLevel(this.music) * MIX,
      this.context.currentTime,
      ease,
    );
  }
  /** A screen that plays without the scene's song (a story comic) holds it down. */
  private musicHeld = false;
  /**
   * Fade the scene's song out under a screen that plays without it (a
   * story comic, docs/story/04-systems.md), over about a second, and back
   * in when it closes. Only the scene's bus: a song the screen cues
   * (cueSong) plays on the music bus, the slider's level kept for both.
   */
  holdMusic(held: boolean) {
    if (this.musicHeld === held) return;
    this.musicHeld = held;
    if (this.context && this.sceneBus)
      this.sceneBus.gain.setTargetAtTime(
        held ? 0 : 1,
        this.context.currentTime,
        0.3,
      );
  }
  /** The song a screen cued over the held scene song (music/song-cue.ts). */
  private cued?: CuedSong;
  /**
   * Play a decoded recording from `from` seconds into it, `volume` of its
   * level in the mix, over the held scene song (a story comic's KRUMP).
   * Only one already decoded: nothing is fetched or decoded here, so it
   * starts on time or not at all (false).
   */
  cueSong(theme: MusicTheme, from: number, volume: number) {
    const ctx = this.context,
      buffer = this.tracks.ready(theme);
    if (!ctx || !this.musicBus || !buffer || this.music <= 0) return false;
    this.cued?.end(0.05);
    this.cued = cueSong(
      ctx,
      this.musicBus,
      buffer,
      from,
      MUSIC_TRACKS[theme].gain * volume,
    );
    return true;
  }
  /** The cued song fades out (music/song-cue.ts, SONG_FALL_S). */
  endSong() {
    this.cued?.end();
    this.cued = undefined;
  }
  /** A PvP match reached its result: its song's turn is over. */
  private pvpEnded = false;
  setTheme(theme: MusicTheme) {
    if (this.theme === theme) return;
    // Back in the hub: songs that failed to load may be tried again (never
    // in a fight: nothing is fetched there).
    if (theme === "lobby") this.tracks.retryFailed();
    if (isResultTheme(theme) && isPvpSong(this.theme)) this.pvpEnded = true;
    this.theme = theme;
    this.begin();
    // Back in the hub after a finished PvP match: the next plays the other
    // song, decoded now so PLAY doesn't wait for it. (Not at the result:
    // the match on screen still asks for the song it opened with.)
    if (theme === "lobby" && this.pvpEnded) {
      this.pvpEnded = false;
      turnPvpSong();
      this.prepare([pvpSong()]);
    }
  }
  /**
   * Start the current theme: its recording when decoded, else quiet until
   * it is (the theme being left fades out), then the recording comes in.
   * The Lobby's song, if its load failed, is asked for again a few times
   * (a battle's waits for the next room: nothing is fetched in a fight); a
   * result that comes too late for its moment stays quiet.
   */
  private begin(attempt = 0) {
    const ctx = this.context;
    if (!ctx || !this.sceneBus) return;
    clearTimeout(this.retry);
    this.retry = undefined;
    const theme = this.theme,
      generation = ++this.generation;
    const ready = this.tracks.ready(theme);
    if (attempt === 0 || ready) this.play(theme, ready);
    if (ready || this.music <= 0 || !this.tracks.on) return;
    const asked = performance.now();
    void this.tracks.load(ctx, theme).then((buffer) => {
      if (generation !== this.generation) return;
      if (buffer) {
        if (isResultTheme(theme) && performance.now() - asked > RESULT_LATE_MS)
          return;
        // Into the theme's quiet bus, which is already in place.
        if (!this.recording && this.scoreBus)
          this.recording = this.playRecording(theme, buffer, ctx.currentTime);
        else this.play(theme, buffer);
        return;
      }
      // Only the hub's song is asked for again on its own: a battle's
      // waits for the next room (no fetch in a fight).
      if (theme !== "lobby" || attempt >= RETRIES) return;
      this.retry = setTimeout(() => {
        if (generation !== this.generation) return;
        this.tracks.retryFailed("lobby");
        this.begin(attempt + 1);
      }, RETRY_MS);
    });
  }
  /**
   * Crossfade to the theme on a fresh bus: its recording, or quiet while
   * it loads.
   */
  private play(theme: MusicTheme, buffer?: AudioBuffer) {
    const ctx = this.context!;
    const previous = this.scoreBus,
      previousRecording = this.recording;
    this.scoreBus = ctx.createGain();
    const t = ctx.currentTime;
    const rise = this.scoreBus.gain;
    // A background starts at its soft intro, at full level: the song
    // brings itself in (owner, 8 Dec). A result comes in at once.
    if (isResultTheme(theme)) {
      rise.setValueAtTime(0, t);
      rise.linearRampToValueAtTime(1, t + 0.12);
    } else rise.setValueAtTime(1, t);
    this.scoreBus.connect(this.sceneBus!);
    this.recording = buffer ? this.playRecording(theme, buffer, t) : undefined;
    if (previous) {
      previous.gain.cancelScheduledValues(t);
      previous.gain.setTargetAtTime(0, t, isResultTheme(theme) ? 0.08 : 0.25);
      setTimeout(() => {
        try {
          previousRecording?.stop();
        } catch {
          /* Already stopped. */
        }
        previousRecording?.disconnect();
        previous.disconnect();
      }, 1800);
    }
  }
  /**
   * Music turned up from off: the theme's recording loads and comes in
   * (a result's moment has passed by then: it stays quiet).
   */
  private resumeMusic() {
    if (this.recording || isResultTheme(this.theme)) return;
    if (this.theme === "lobby") this.tracks.retryFailed();
    this.begin(1);
  }
  /** Backgrounds loop the whole song (the buffer's own loop); results play once. */
  private playRecording(theme: MusicTheme, buffer: AudioBuffer, t: number) {
    const ctx = this.context!,
      track = MUSIC_TRACKS[theme];
    const source = ctx.createBufferSource(),
      level = ctx.createGain();
    source.buffer = buffer;
    level.gain.value = track.gain;
    // The whole song, then again from the top.
    source.loop = track.loop;
    source.connect(level).connect(this.scoreBus!);
    source.onended = () => level.disconnect();
    source.start(t);
    return source;
  }
  /** White noise for the effects (sfx-recipes.ts) and the raid's cues. */
  private noise?: AudioBuffer;
  /**
   * The app went to the background since the audio was last seen running.
   * On an iPhone, WebKit can hand the context back dead (owner, 9 Dec:
   * Home, then back through the app switcher, and every sound was gone):
   * stuck "interrupted" or "suspended", a resume() that never settles, or
   * "running" with its clock stopped and nothing coming out (WebKit bugs
   * 243727, 276016, 281566, 291892). So after a return the clock is
   * checked, and a context that doesn't come back is replaced.
   */
  private wasHidden = false;
  private aliveCheck?: ReturnType<typeof setTimeout>;
  /** Going to the background: stop the context's clock (resumed on return). */
  private background() {
    this.wasHidden = true;
    clearTimeout(this.aliveCheck);
    const ctx = this.context;
    if (ctx?.state === "running") void ctx.suspend?.().catch(() => {});
  }
  /** Back in front (the page shown again, or the iOS app's resume). */
  foreground() {
    if (document.hidden) return;
    this.autoResumes = 0;
    this.unlock();
    if (this.wasHidden) this.checkAlive();
  }
  /**
   * After a return: the context's clock must move. If it doesn't, suspend
   * and resume it once (what brings WebKit's back, WebKit bug 276016);
   * still stopped, the context is replaced (in the iOS app a new one plays
   * at once; in a browser, from the next tap).
   */
  private checkAlive(kicked = false) {
    const ctx = this.context;
    if (!ctx) return;
    clearTimeout(this.aliveCheck);
    const from = ctx.currentTime;
    this.aliveCheck = setTimeout(() => {
      if (ctx !== this.context || document.hidden) return;
      if (ctx.state === "running" && ctx.currentTime - from > 0.1) {
        this.wasHidden = false;
        return;
      }
      if (!kicked) {
        void (async () => {
          try {
            await ctx.suspend?.();
          } catch {
            /* Already suspended. */
          }
          await new Promise((done) => setTimeout(done, ALIVE_KICK_MS));
          this.resumeContext(ctx, true);
          this.checkAlive(true);
        })();
        return;
      }
      this.rebuild();
    }, ALIVE_CHECK_MS);
  }
  /**
   * A fresh audio context for one that came back dead: the buses and the
   * effects are made again on it, and the scene's
   * song starts over. The decoded songs are kept (a buffer plays in any
   * context): nothing is fetched or decoded again.
   */
  private rebuild() {
    const old = this.context;
    clearTimeout(this.aliveCheck);
    this.context = undefined;
    this.musicBus = this.sceneBus = this.scoreBus = this.sfxBus = undefined;
    this.cued = undefined;
    this.recording = undefined;
    this.noise = undefined;
    this.sfxVoices = 0;
    this.sfxLast.clear();
    this.lastRaidSound.clear();
    this.wasHidden = false;
    void old?.close?.().catch(() => {});
    this.unlock();
  }
  /** When a state change last asked the context to resume. */
  private lastAutoResume = -Infinity;
  /** Resumes asked on its own (a state change) since the game came back. */
  private autoResumes = 0;
  /**
   * Ask the context to resume, a few times and spaced out. Each resume is
   * audio-session work on WebKit's main thread, and an iPhone giving its
   * audio back after the app switcher can bounce a resumed context straight
   * back to "interrupted": answering every state change with a resume made
   * thousands a second, and the game all but froze (owner, 10 Dec,
   * TestFlight e16e0fc). A tap, a key or the game coming back asks every
   * time (a browser lets audio start only in one, and they come at a
   * player's pace); a state change asks at most AUTO_RESUMES times,
   * AUTO_RESUME_GAP_MS apart, until the game is next shown.
   */
  private resumeContext(ctx: AudioContext, byPlayer: boolean) {
    if (!byPlayer) {
      const now = performance.now();
      if (this.autoResumes >= AUTO_RESUMES) return;
      if (now - this.lastAutoResume < AUTO_RESUME_GAP_MS) return;
      this.autoResumes++;
      this.lastAutoResume = now;
    }
    void ctx.resume().catch(() => {
      /* Retry on a trusted gesture if autoplay is blocked. */
    });
  }
  unlock() {
    try {
      if (!this.context) {
        this.context = new AudioContext();
        const ctx = this.context;
        // WebKit's own "interrupted" (a call, Siri, another app's audio),
        // or a suspend it made: resumed while the game is in front.
        ctx.onstatechange = () => {
          if (
            ctx === this.context &&
            !document.hidden &&
            ctx.state !== "running" &&
            ctx.state !== "closed"
          )
            this.resumeContext(ctx, false);
        };
      }
    } catch {
      return;
    }
    if (this.context.state !== "running")
      this.resumeContext(this.context, true);
    if (!this.musicBus) {
      this.musicBus = this.context.createGain();
      this.musicBus.gain.value = musicLevel(this.music) * MIX;
      this.musicBus.connect(
        limiter(this.context, -14) ?? this.context.destination,
      );
      this.sceneBus = this.context.createGain();
      this.sceneBus.gain.value = this.musicHeld ? 0 : 1;
      this.sceneBus.connect(this.musicBus);
      const length = Math.floor(this.context.sampleRate);
      this.noise = this.context.createBuffer(
        1,
        length,
        this.context.sampleRate,
      );
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      this.begin();
      void this.loadSounds();
    }
    this.updateMusicGain();
  }
  /** Sound effects: one bus on the effects volume, with a limiter. */
  private sfxBus?: GainNode;
  private sfxVoices = 0;
  private sfxLast = new Map<string, number>();
  private effectsBus() {
    const ctx = this.context;
    if (!ctx) return undefined;
    if (!this.sfxBus) {
      this.sfxBus = ctx.createGain();
      this.sfxBus.gain.value = this.effects * SFX_GAIN;
      // Many sounds at once (a free-for-all) stay clear of clipping.
      this.sfxBus.connect(limiter(ctx, -10) ?? ctx.destination);
    }
    return this.sfxBus;
  }
  /**
   * Play one sound effect (battle-sounds.ts decides which, how loud,
   * where): `sound`'s recording when it is decoded (sounds/sound-files.ts), else
   * the call's synthesized recipe.
   */
  sfx(call: SoundCall | null, sound?: SoundId) {
    const ctx = this.context;
    if (!call || !ctx || ctx.state !== "running") return;
    if (this.effects <= 0 || document.hidden) return;
    const t = ctx.currentTime;
    if (t - (this.sfxLast.get(call.key) ?? -10) < call.gap) return;
    // Past a few at once, other players' sounds give way to yours.
    if (
      this.sfxVoices >= (call.priority === 2 ? SFX_VOICES : SFX_VOICES_OTHERS)
    )
      return;
    const effects = this.effectsBus();
    if (!effects) return;
    const bus = call.cut ? cutShort(ctx, effects, t + call.cut) : effects;
    this.sfxLast.set(call.key, t);
    const recording = sound && this.sounds.ready(sound);
    if (recording) {
      this.playSound(ctx, bus, recording, SOUND_FILES[sound!].gain, call, t);
      return;
    }
    const end = playRecipe(
      ctx,
      bus,
      this.noise,
      call.recipe,
      t + 0.005,
      {
        volume: call.volume,
        pan: call.pan,
        pitch: callPitch(call),
      },
      () => this.sfxVoices--,
    );
    if (end) this.sfxVoices++;
  }
  /** A recording on the effects bus, `call`'s volume and pan of its level. */
  private playSound(
    ctx: AudioContext,
    bus: AudioNode,
    buffer: AudioBuffer,
    gain: number,
    call: SoundCall,
    t: number,
  ) {
    const source = ctx.createBufferSource(),
      level = ctx.createGain(),
      pan = ctx.createStereoPanner?.();
    source.buffer = buffer;
    source.playbackRate.value = callPitch(call);
    level.gain.value = gain * call.volume;
    if (pan) {
      pan.pan.value = call.pan;
      source.connect(level).connect(pan).connect(bus);
    } else source.connect(level).connect(bus);
    this.sfxVoices++;
    source.onended = () => {
      this.sfxVoices--;
      source.disconnect();
      level.disconnect();
      pan?.disconnect();
    };
    source.start(t + 0.005);
  }
  /**
   * Hold a recording that can go round (sounds/held-sound.ts), `volume` of its
   * level, until its `end`; undefined where it can't play now.
   */
  hold(sound: SoundId, volume = 1): HeldSound | undefined {
    const ctx = this.context,
      { gain, loop } = SOUND_FILES[sound],
      recording = this.sounds.ready(sound);
    if (!ctx || ctx.state !== "running" || !recording || !loop) return;
    if (this.effects <= 0 || document.hidden) return;
    const bus = this.effectsBus();
    if (!bus) return;
    this.sfxVoices++;
    return holdSound(
      ctx,
      bus,
      recording,
      loop,
      gain * volume,
      ctx.currentTime + 0.005,
      () => this.sfxVoices--,
    );
  }
  /** A sound that is not a skill or a hit (dash, ult ready, a button). */
  cue(id: CueId) {
    this.sfx(cueCall(id), CUE_SOUNDS[id]);
  }
  /** Your own cast, on the key press. */
  cast(abilityId: string, me: string) {
    this.sfx(ownCastCall(abilityId, me));
  }
  /** A battle event's sound (cast, hit, knockout, orb, hazard...). */
  event(event: GameEvent, view: SoundView) {
    this.sfx(eventSound(event, view));
  }
  private countdownSecond = 0;
  /** A tick on each second of the countdown, and "Fight" when it ends. */
  countdown(phase: string, remaining: number) {
    if (phase === "countdown") {
      const second = Math.max(1, Math.ceil(remaining));
      if (second !== this.countdownSecond) this.cue("count");
      this.countdownSecond = second;
      return;
    }
    if (this.countdownSecond !== 0 && phase === "playing") this.cue("go");
    this.countdownSecond = 0;
  }
  /** Original low, filtered rock/roar cues routed through the effects volume. */
  playRaid(kind: import("./raid-boss-motion").RaidBossCue) {
    const ctx = this.context;
    if (!ctx || ctx.state !== "running" || this.effects <= 0 || document.hidden)
      return;
    const t = ctx.currentTime;
    const frequent = kind === "chip" || kind === "core";
    if (
      t - (this.lastRaidSound.get(kind) ?? -10) <
      (frequent ? 0.12 : kind === "step" ? 0.2 : 0.5)
    )
      return;
    this.lastRaidSound.set(kind, t);
    // start pitch, end pitch, duration, filter, gain, rock texture.
    const profiles: Record<import("./raid-boss-motion").RaidBossCue, number[]> =
      {
        roar: [88, 27, 0.65, 380, 0.16, 0.06],
        step: [60, 25, 0.17, 200, 0.08, 0.03],
        slam: [76, 20, 0.5, 420, 0.2, 0.14],
        crash: [110, 25, 0.65, 900, 0.18, 0.16],
        awaken: [115, 32, 0.95, 480, 0.17, 0.08],
        fall: [65, 18, 0.95, 300, 0.17, 0.13],
        charge: [45, 145, 1.35, 650, 0.11, 0.07],
        debris: [280, 110, 0.65, 1700, 0.08, 0.09],
        "debris-hit": [95, 35, 0.3, 1100, 0.12, 0.12],
        core: [420, 180, 0.18, 1400, 0.08, 0.015],
        chip: [150, 60, 0.13, 1200, 0.07, 0.07],
      };
    const [start, end, duration, cutoff, volume, texture] = profiles[kind];
    const osc = ctx.createOscillator(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    osc.type =
      kind === "roar" || kind === "awaken"
        ? "sawtooth"
        : kind === "core"
          ? "sine"
          : "triangle";
    osc.frequency.setValueAtTime(start, t);
    osc.frequency.exponentialRampToValueAtTime(end, t + duration);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, t);
    filter.frequency.exponentialRampToValueAtTime(
      Math.max(90, cutoff * 0.3),
      t + duration,
    );
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(volume * RAID_CUE, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    const bus = this.effectsBus()!;
    osc.connect(filter).connect(gain).connect(bus);
    osc.start(t);
    osc.stop(t + duration + 0.02);
    osc.onended = () => {
      osc.disconnect();
      filter.disconnect();
      gain.disconnect();
    };
    if (this.noise) {
      const src = ctx.createBufferSource(),
        grit = ctx.createBiquadFilter(),
        mix = ctx.createGain();
      src.buffer = this.noise;
      src.loop = true;
      grit.type = "bandpass";
      grit.frequency.setValueAtTime(cutoff, t);
      grit.Q.value = 0.7;
      mix.gain.setValueAtTime(0.001, t);
      mix.gain.linearRampToValueAtTime(texture * RAID_CUE, t + 0.02);
      mix.gain.exponentialRampToValueAtTime(0.001, t + duration);
      src.connect(grit).connect(mix).connect(bus);
      src.start(t);
      src.stop(t + duration + 0.02);
      src.onended = () => {
        src.disconnect();
        grit.disconnect();
        mix.disconnect();
      };
    }
  }
  set(kind: "music" | "effects", value: number) {
    this[kind] = value;
    localStorage.setItem(`arena-${kind}`, String(value));
    if (kind === "music") {
      this.updateMusicGain();
      if (value > 0) {
        this.warm();
        this.resumeMusic();
      }
    } else {
      void this.loadSounds();
      if (this.sfxBus && this.context)
        this.sfxBus.gain.setTargetAtTime(
          value * SFX_GAIN,
          this.context.currentTime,
          0.02,
        );
    }
  }
}
