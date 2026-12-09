import {
  MUSIC_BPM,
  MUSIC_LOOP_STEPS,
  scoreStep,
  isResultTheme,
  RESULT_MUSIC_STEPS,
  type MusicTheme,
} from "./music-score";
import { ProSynth } from "./pro-synth";
import { MUSIC_TRACKS, MusicLibrary } from "./music-files";
import { CourtAmbience } from "./court-ambience";
import type { CourtId } from "./arena-courts";
import type { GameEvent } from "@arena/shared";
import { playRecipe } from "./sfx";
import type { CueId } from "./sfx-recipes";
import {
  cueCall,
  eventSound,
  ownCastCall,
  type SoundCall,
  type SoundView,
} from "./battle-sounds";
export { hz as noteHz } from "./pro-synth";
// The soundtrack's recordings (music-files.ts), with the synthesized tunes
// (pro-score.ts) standing in until one is ready, and synthesized combat
// effects (sfx-recipes.ts).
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
/** A player who never moved the Music slider: 50%, a quarter's level. */
export const MUSIC_DEFAULT = 0.5;
/**
 * How long a theme waits for its recording before the synthesized tune
 * stands in (a decode under way usually lands within it).
 */
const RECORDING_GRACE = 800;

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
/** Sounds at once: yours always up to the first, others' up to the second. */
const SFX_VOICES = 14;
const SFX_VOICES_OTHERS = 9;
export class AudioManager {
  private lastRaidSound = new Map<string, number>();
  context?: AudioContext;
  /** Defaults for a player who never moved the sliders (Settings, Sound). */
  music = Number(localStorage.getItem("arena-music") ?? MUSIC_DEFAULT);
  effects = Number(localStorage.getItem("arena-effects") ?? 0.6);
  timer?: ReturnType<typeof setInterval>;
  private musicBus?: GainNode;
  private scoreBus?: GainNode;
  private synth?: ProSynth;
  /** The theme's recording, while it plays. */
  private recording?: AudioBufferSourceNode;
  /** The recordings, fetched and decoded as they are about to play. */
  tracks = new MusicLibrary();
  private themeSynth(theme: MusicTheme, bus: GainNode) {
    return new ProSynth(this.context!, bus, this.noise!, MUSIC_BPM[theme]);
  }
  private theme: MusicTheme = "lobby";
  /** Counts theme starts, so a late recording knows if it is still wanted. */
  private generation = 0;
  private waiting?: ReturnType<typeof setTimeout>;
  private autoStarted = false;
  private startupListeners?: AbortController;
  private ambience?: CourtAmbience;
  /** The court whose ambience should play (kept until audio can start). */
  private wantAmbience: CourtId | null = null;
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
      if (!document.hidden) this.unlock();
    };
    document.addEventListener("visibilitychange", foreground, { signal });
    window.addEventListener("pageshow", foreground, { signal });
    window.addEventListener("focus", foreground, { signal });
    // The Lobby's recording downloads at once; the rest when about to play.
    if (this.music > 0) void this.tracks.fetch(this.theme).catch(() => {});
    this.unlock();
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
   * the music off, and before any sound may play (no audio yet: nothing to
   * decode with, and the synthesized tune starts when there is).
   */
  prepared(themes: readonly MusicTheme[]) {
    if (this.music <= 0 || !this.context) return true;
    return themes.every((theme) => this.tracks.settled(theme));
  }
  /** Court ambience sits under the effects volume, quieter than the hits. */
  private ambienceLevel() {
    return document.hidden ? 0 : this.effects * 0.9;
  }
  /** Play a duel court's background sound, or none. */
  setAmbience(id: CourtId | null) {
    this.wantAmbience = id;
    if (!this.context || !this.noise) return;
    if (!id && !this.ambience) return;
    this.ambience ??= new CourtAmbience(
      this.context,
      this.noise,
      this.context.destination,
    );
    this.ambience.play(id, this.ambienceLevel());
  }
  /** A knockout on the Bamboo Dojo: its drum beats (court-ambience.ts). */
  cheer() {
    this.ambience?.cheer();
  }
  private updateMusicGain() {
    this.ambience?.setLevel(this.ambienceLevel());
    if (!this.context || !this.musicBus) return;
    this.musicBus.gain.setTargetAtTime(
      document.hidden ? 0 : musicLevel(this.music) * MIX,
      this.context.currentTime,
      0.08,
    );
  }
  setTheme(theme: MusicTheme) {
    if (this.theme === theme) return;
    this.theme = theme;
    this.begin();
  }
  /**
   * Start the current theme: its recording when decoded, else a moment's
   * wait for one on its way, else the synthesized tune, which a background
   * recording replaces when it arrives. Results that miss their moment keep
   * the synthesized jingle.
   */
  private begin() {
    const ctx = this.context;
    if (!ctx || !this.musicBus) return;
    clearTimeout(this.waiting);
    this.waiting = undefined;
    const theme = this.theme,
      generation = ++this.generation;
    const ready = this.tracks.ready(theme);
    if (ready || this.music <= 0 || !this.tracks.on)
      return this.play(theme, ready);
    let waited = false;
    this.waiting = setTimeout(() => {
      this.waiting = undefined;
      waited = true;
      if (generation === this.generation) this.play(theme);
    }, RECORDING_GRACE);
    void this.tracks.load(ctx, theme).then((buffer) => {
      if (!buffer || generation !== this.generation) return;
      if (!waited) {
        clearTimeout(this.waiting);
        this.waiting = undefined;
      } else if (isResultTheme(theme) || !this.synth) return;
      this.play(theme, buffer);
    });
  }
  /** Crossfade to the theme on a fresh bus, from its recording or the synth. */
  private play(theme: MusicTheme, buffer?: AudioBuffer) {
    const ctx = this.context!;
    const previous = this.scoreBus,
      previousSynth = this.synth,
      previousRecording = this.recording;
    this.scoreBus = ctx.createGain();
    const t = ctx.currentTime;
    const rise = this.scoreBus.gain;
    // A recorded background starts at its soft intro, at full level: the
    // song brings itself in (owner, 8 Dec). A result comes in at once; a
    // synthesized background, which starts on its beat, fades in.
    if (buffer && !isResultTheme(theme)) rise.setValueAtTime(1, t);
    else {
      rise.setValueAtTime(0, t);
      rise.linearRampToValueAtTime(1, t + (isResultTheme(theme) ? 0.12 : 1.1));
    }
    this.scoreBus.connect(this.musicBus!);
    this.synth = this.recording = undefined;
    if (buffer) this.recording = this.playRecording(theme, buffer, t);
    else {
      this.synth = this.themeSynth(theme, this.scoreBus);
      this.step = 0;
      this.nextTime = t + 0.04;
    }
    if (previous) {
      previous.gain.cancelScheduledValues(t);
      previous.gain.setTargetAtTime(0, t, isResultTheme(theme) ? 0.08 : 0.25);
      setTimeout(() => {
        previousSynth?.disconnect();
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
   * Music turned up from off finds the synth standing in: the theme's
   * recording replaces it once decoded.
   */
  private upgrade() {
    const ctx = this.context;
    if (!ctx || !this.synth || isResultTheme(this.theme)) return;
    const theme = this.theme,
      generation = this.generation;
    void this.tracks.load(ctx, theme).then((buffer) => {
      if (buffer && generation === this.generation && this.synth)
        this.play(theme, buffer);
    });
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
  private noise?: AudioBuffer;
  private step = 0;
  private nextTime = 0;
  unlock() {
    try {
      this.context ??= new AudioContext();
    } catch {
      return;
    }
    if (this.context.state !== "running")
      void this.context
        .resume()
        .then(() => this.schedule())
        .catch(() => {
          /* Retry on a trusted gesture if autoplay is blocked. */
        });
    if (!this.musicBus) {
      this.musicBus = this.context.createGain();
      this.musicBus.gain.value = musicLevel(this.music) * MIX;
      this.musicBus.connect(
        limiter(this.context, -14) ?? this.context.destination,
      );
      const length = Math.floor(this.context.sampleRate);
      this.noise = this.context.createBuffer(
        1,
        length,
        this.context.sampleRate,
      );
      const data = this.noise.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      this.begin();
    }
    this.updateMusicGain();
    if (this.wantAmbience && this.ambience?.id !== this.wantAmbience)
      this.setAmbience(this.wantAmbience);
    if (this.context.state === "running") this.schedule();
    // Look-ahead scheduler: queue notes slightly ahead so timing stays tight.
    this.timer ??= setInterval(() => this.schedule(), 25);
  }
  private schedule() {
    const ctx = this.context;
    if (!ctx || ctx.state !== "running" || !this.synth) return;
    if (document.hidden || this.music <= 0) {
      this.nextTime = ctx.currentTime + 0.05;
      return;
    }
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.05;
    const limit = isResultTheme(this.theme)
      ? RESULT_MUSIC_STEPS[this.theme]
      : undefined;
    while (this.nextTime < ctx.currentTime + 0.12) {
      if (limit !== undefined && this.step >= limit) return;
      this.playStep(this.step, this.nextTime);
      this.step =
        limit === undefined
          ? (this.step + 1) % MUSIC_LOOP_STEPS
          : this.step + 1;
      this.nextTime += 60 / MUSIC_BPM[this.theme] / 4;
    }
  }
  private playStep(step: number, t: number) {
    for (const note of scoreStep(this.theme, step)) this.synth?.play(note, t);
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
  /** Play one sound effect (battle-sounds.ts decides which, how loud, where). */
  sfx(call: SoundCall | null) {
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
    const bus = this.effectsBus();
    if (!bus) return;
    this.sfxLast.set(call.key, t);
    const end = playRecipe(
      ctx,
      bus,
      this.noise,
      call.recipe,
      t + 0.005,
      {
        volume: call.volume,
        pan: call.pan,
        pitch: call.vary ? 0.97 + Math.random() * 0.06 : 1,
      },
      () => this.sfxVoices--,
    );
    if (end) this.sfxVoices++;
  }
  /** A sound that is not a skill or a hit (dash, ult ready, a button). */
  cue(id: CueId) {
    this.sfx(cueCall(id));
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
      if (value > 0) this.upgrade();
    } else {
      this.ambience?.setLevel(this.ambienceLevel());
      if (this.sfxBus && this.context)
        this.sfxBus.gain.setTargetAtTime(
          value * SFX_GAIN,
          this.context.currentTime,
          0.02,
        );
    }
  }
}
