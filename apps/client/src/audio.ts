import { holdSound, type HeldSound } from "./sounds/held-sound";
import {
  MUSIC_TRACKS,
  MusicLibrary,
  warmOrder,
  isResultTheme,
  type MusicTheme,
} from "./music-files";
import {
  CHARACTERS,
  type CharacterId,
  type GameEvent,
  type Snapshot,
} from "@arena/shared";
import type { RaidBossId } from "../../../packages/shared/src/raid";
import type { CastAction } from "./cast-prediction";
import {
  onPageHide,
  onPageShow,
  onVisibilityChange,
  onWindowFocus,
} from "./app/lifecycle";
import { playRecipe } from "./sfx";
import { storyOutOfTheWay } from "./story/story-in-front";
import {
  isHubSong,
  placeOf,
  SONGS,
  songOf,
  turnNextVisit,
  turnSong,
  type SongPlace,
} from "./music/song-turns";
import {
  CUE_SOUNDS,
  SoundLibrary,
  SOUND_FILES,
  type SoundId,
} from "./sounds/sound-files";
import { FilmSong } from "./music/film-song";
import { ReadingSong } from "./music/reading-song";
import { SoundBeds } from "./sounds/sound-beds";
import type { CueId } from "./sfx-recipes";
import {
  SkillAudio,
  type ClipCall,
  type ClipVoice,
} from "./skill-audio/skill-audio";
import { skillSound } from "./sfx-recipes";
import { GameAudio, type RecordedSound } from "./game-audio/game-audio";
import { DUCKS, MixBus, type Lane } from "./game-audio/mix-bus";
import type { MenuSoundId } from "./game-audio/menu-sounds";
import { HazardAudio } from "./game-audio/hazard-audio";
import { MatchAudio } from "./game-audio/match-audio";
import { FishingAudio } from "./game-audio/fishing-audio";
import { PitchAudio } from "./game-audio/pitch-audio";
import { RaidAudio } from "./game-audio/raid-audio";
import {
  cueCall,
  eventSound,
  type SoundPriority,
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
/** Where the music bus's limiter begins (dB). Under it, a compressor's
 *  make-up gain still raises all the music, by 6.5 dB in Chromium. */
export const MUSIC_LIMIT = -14;
/**
 * Raid boss cues go through the effects bus (its level and limiter): this
 * makes them 2.5 times what they were, as the other effects (26 Nov).
 */
const RAID_CUE = 2.5 / SFX_GAIN;
/**
 * A safety limiter at `threshold` dB: a full slider or many sounds at once
 * stay clean. Absent where a browser (or a test) has no compressor.
 */
export function limiter(ctx: BaseAudioContext, threshold: number) {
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
export const callPitch = (call: Pick<SoundCall, "pitch" | "vary">) =>
  (call.pitch ?? 1) * (call.vary ? 0.97 + Math.random() * 0.06 : 1);
/** How long a sound cut short takes to fall silent (s), at least: no click. */
const CUT_FADE = 0.05;
/** A way into `bus` that falls silent from `at`, over `fade` seconds. */
export function cutShort(
  ctx: BaseAudioContext,
  bus: AudioNode,
  at: number,
  fade = CUT_FADE,
) {
  const gate = ctx.createGain();
  gate.gain.setValueAtTime(1, at);
  gate.gain.linearRampToValueAtTime(0, at + Math.max(fade, CUT_FADE));
  gate.connect(bus);
  return gate;
}
/**
 * Sounds at once. What you must hear (a hit on you, a boss's warning)
 * starts up to the first; yours up to the second; others' skills up to the
 * third, so an ultimate's strikes aren't lost in basic attacks; the rest of
 * others' up to the last.
 */
const SFX_VOICES_MUST = 18;
const SFX_VOICES = 14;
const SFX_VOICES_SKILLS = 12;
const SFX_VOICES_OTHERS = 9;
/** What must be heard is never held down; a skill says its own lane. */
const laneOf = (call: { priority: SoundPriority; lane?: Lane }): Lane =>
  call.lane ?? (call.priority === 3 ? "alerts" : "small");

/** What can hold the scene's song down (holdMusic). */
export type MusicHolder = "story" | "reading" | "notes";
/** How it comes back from each (a time constant, s): at once after a story
 * comic and the music read to, slowly after the Plaza's notes, in about four
 * seconds. */
const MUSIC_BACK: Record<MusicHolder, number> = {
  story: 0.3,
  reading: 0.3,
  notes: 1.4,
};

export class AudioManager {
  private lastRaidSound = new Map<string, number>();
  context?: AudioContext;
  /** Defaults for a player who never moved the sliders (Settings, Sound). */
  music = Number(localStorage.getItem("arena-music") ?? MUSIC_DEFAULT);
  effects = Number(localStorage.getItem("arena-effects") ?? 0.6);
  private musicBus?: GainNode;
  /**
   * The scene's song on its way to the music bus: held down under a story
   * comic, which has its own (holdMusic).
   */
  private sceneBus?: GainNode;
  private scoreBus?: GainNode;
  /** The theme's recording, while it plays. */
  private recording?: AudioBufferSourceNode;
  /** The recordings, fetched and decoded as they are about to play. */
  tracks = new MusicLibrary();
  /** The recorded sound effects (the story's), as screens ask for them. */
  sounds = new SoundLibrary();
  /**
   * What is heard behind a story comic's page: only a comic plays any
   * (story/comic/comic-soundscape.ts), so a fight never has one.
   */
  readonly beds = new SoundBeds(
    () => {
      const on = this.audible();
      return on && { ctx: on.ctx, bus: on.lane("small") };
    },
    (bed) => this.sounds.ready(bed),
  );
  /** The song of the story's film, past the scene's held one (holdMusic). */
  readonly filmSong = new FilmSong(
    () => this.context,
    () => this.heardMusicBus(),
  );
  /** What is under a story comic as it is read, past the held one too. */
  readonly reading = new ReadingSong(
    () => this.context,
    () => this.heardMusicBus(),
    () => this.beds.heardThrough,
    (held) => this.holdMusic(held, "reading"),
  );
  /** The champions' recorded skill sounds, a match's at a time. */
  skills = new SkillAudio({
    effects: () => this.audible(),
    playClip: (call) => this.playClip(call),
  });
  /** The game's other recorded sounds: the fight's, the menus', a boss's. */
  game = new GameAudio((call) => this.playClip(call));
  /** A raid's boss and party, heard from its snapshots. */
  private raid = new RaidAudio(this.game, (left) => {
    this.duck("warning");
    this.duck("untilBlow", left);
  });
  /**
   * What else is heard from the snapshots: the court's hazards before they
   * strike, and a match's own moments.
   */
  private moments = [new HazardAudio(this.game), new MatchAudio(this.game)];
  /** Orb Ball on the Plaza (plaza/orb-ball.ts says what the ball does). */
  readonly pitch = new PitchAudio(this.game);
  /** Your fishing on the Plaza (plaza/plaza-fishing.ts `moment`). */
  readonly fishing = new FishingAudio(this.game, () => this.audible());
  /** Those asked for so far (prepareSounds). */
  private wantedSounds = new Set<SoundId>();
  private theme: MusicTheme = songOf("lobby");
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
    // The Lobby keeps one song a visit: another would decode 44 MB anew.
    turnNextVisit("lobby");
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
    if (this.music <= 0) {
      void this.warmGame();
      return;
    }
    if (!ctx) {
      for (const theme of warmOrder())
        void this.tracks.fetch(theme).catch(() => {});
      return;
    }
    // The fight's and the menus' sounds come after the Lobby's song, before
    // the others.
    void this.tracks
      .load(ctx, songOf("lobby"))
      .then(() => this.warmGame())
      // (A story's page on a slow line comes before the next duel's song.)
      .then(() => storyOutOfTheWay())
      .then(() => {
        // (A Lobby's song that failed is asked for again by begin.)
        for (const theme of warmOrder())
          if (!isHubSong(theme)) void this.tracks.warm(ctx, theme);
      });
  }
  /**
   * Fetch and decode the fight's and the menus' recorded sounds (once), and
   * the raid boss's while it is wanted, unless the effects are off.
   */
  private async warmGame() {
    if (this.context && this.effects > 0) await this.game.again(this.context);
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
  /** A screen is done with sounds too long to keep (a comic's beds). */
  releaseSounds(ids: readonly SoundId[]) {
    for (const id of ids) this.wantedSounds.delete(id);
    this.sounds.forget(ids);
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
  /**
   * Fetch and decode the skill sounds of a match's champions (and let the
   * last match's go). Only once no song is decoding: one decode at a time.
   */
  prepareSkills(champions: readonly CharacterId[]) {
    if (this.context && this.effects > 0 && this.idle && !this.game.loading)
      void this.skills.sheets.want(this.context, champions);
  }
  /**
   * Fetch and decode the raid boss's sounds, with the fight's own if they
   * are not there yet (and let another boss's go). Before the skills: one
   * decode at a time.
   */
  prepareBoss(boss?: RaidBossId) {
    if (this.context && this.effects > 0 && this.idle)
      void this.game.want(this.context, boss);
  }
  /** Those are decoded, or not coming (effects off, no audio yet). */
  bossPrepared(boss?: RaidBossId) {
    if (this.effects <= 0 || !this.context) return true;
    return this.game.settled(boss);
  }
  /** Those are decoded, or not coming (effects off, no audio yet). */
  skillsPrepared(champions: readonly CharacterId[]) {
    if (this.effects <= 0 || !this.context) return true;
    return this.skills.sheets.settled(champions);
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
  /** The music's bus, while anything on it can be heard. */
  private heardMusicBus() {
    return this.music > 0 && this.context?.state === "running"
      ? this.musicBus
      : undefined;
  }
  /** A screen that plays without the scene's song (a story comic) holds it down. */
  private musicHeld = new Set<MusicHolder>();
  /**
   * Fade the scene's song out under a screen that plays without it (a
   * story comic, docs/story/04-systems.md), over about a second, and back
   * in when it closes. Only the scene's bus: the slider's level is kept.
   * Each screen holds it for itself (`by`): it is back once none does.
   */
  holdMusic(held: boolean, by: MusicHolder = "story") {
    if (this.musicHeld.has(by) === held) return;
    if (held) this.musicHeld.add(by);
    else this.musicHeld.delete(by);
    if (this.context && this.sceneBus)
      this.sceneBus.gain.setTargetAtTime(
        this.musicHeld.size ? 0 : 1,
        this.context.currentTime,
        held ? 0.3 : MUSIC_BACK[by],
      );
  }
  /** Out of a scene, or onto a new context: nothing of it goes on. */
  private quietScene() {
    this.skills.quiet();
    this.raid.quiet();
    for (const heard of this.moments) heard.quiet();
    this.fishing.quiet();
  }
  /** Where a match reached its result: its song's turn is over. */
  private ended?: SongPlace;
  setTheme(theme: MusicTheme) {
    if (this.theme === theme) return;
    // Back in the hub: songs that failed to load may be tried again (never
    // in a fight: nothing is fetched there).
    if (isHubSong(theme)) {
      this.tracks.retryFailed();
      this.quietScene();
      // The last boss's sounds go.
      if (this.context && this.effects > 0) void this.game.want(this.context);
    }
    if (isResultTheme(theme) && !isHubSong(this.theme))
      this.ended = placeOf(this.theme) ?? this.ended;
    this.theme = theme;
    this.begin();
    // Back in the hub after a finished match: that place's next match plays
    // the song after it, decoded now so PLAY doesn't wait for it. (Not at the
    // result: the match on screen still asks for the song it opened with.)
    if (isHubSong(theme) && this.ended) {
      const place = this.ended;
      this.ended = undefined;
      if (SONGS[place].length > 1) {
        turnSong(place);
        this.prepare([songOf(place)]);
      }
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
      if (!isHubSong(theme) || attempt >= RETRIES) return;
      this.retry = setTimeout(() => {
        if (generation !== this.generation) return;
        this.tracks.retryFailed(theme);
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
    // A background starts at its first note, at full level: the song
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
    if (isHubSong(this.theme)) this.tracks.retryFailed();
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
    this.quietScene();
    this.context = undefined;
    this.musicBus = this.sceneBus = this.scoreBus = this.sfxBus = undefined;
    this.mix = undefined;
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
        limiter(this.context, MUSIC_LIMIT) ?? this.context.destination,
      );
      this.sceneBus = this.context.createGain();
      this.sceneBus.gain.value = this.musicHeld.size ? 0 : 1;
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
  /** Its lanes, and who holds whom down in them. */
  private mix?: MixBus;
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
      this.mix = new MixBus(ctx, this.sfxBus);
    }
    return this.mix;
  }
  /**
   * Play one sound effect (battle-sounds.ts decides which, how loud,
   * where): the call's recordings when they are decoded (game-audio/), or
   * `sound`'s (sounds/sound-files.ts), else its synthesized recipe.
   */
  sfx(call: SoundCall | null, sound?: SoundId) {
    if (call?.recorded && this.recorded(call, call.recorded)) return;
    const on = call && this.admit(call);
    if (!on) return;
    const { ctx } = on,
      lane = on.mix.lane(laneOf(call)),
      t = ctx.currentTime;
    const bus = call.cut
      ? cutShort(ctx, lane, t + call.cut, call.cutFade)
      : lane;
    const recording = sound && this.sounds.ready(sound);
    if (recording) {
      this.startClip(ctx, bus, {
        buffer: recording,
        gain: SOUND_FILES[sound!].gain * call.volume,
        rate: callPitch(call),
        pan: call.pan,
      });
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
  /** A call's recordings, together. False: they are not decoded. */
  private recorded(
    call: SoundCall,
    { sounds, volume }: NonNullable<SoundCall["recorded"]>,
  ) {
    if (!sounds.every((sound) => this.game.has(sound))) return false;
    if (sounds[0].part === "taken") this.duck("taken");
    sounds.forEach((sound, i) =>
      this.game.play(sound, {
        // The first says how often; the others go with it.
        key: i ? `${call.key}:${sound.part}` : call.key,
        gap: call.gap,
        priority: call.priority,
        pan: call.pan,
        volume,
      }),
    );
    return true;
  }
  /** A sound of the screens outside a fight; quiet while it isn't decoded. */
  menu(part: MenuSoundId) {
    const sound: RecordedSound = { sheet: "menus", part };
    this.game.play(sound, {
      key: `menu:${part}`,
      gap: 0.3,
      priority: 2,
      pan: 0,
      volume: 1,
    });
  }
  /** The running context and the effects bus, unless effects are silent. */
  private audible() {
    const ctx = this.context;
    if (!ctx || ctx.state !== "running") return undefined;
    if (this.effects <= 0 || document.hidden) return undefined;
    const mix = this.effectsBus();
    return mix && { ctx, mix, lane: (name: Lane) => mix.lane(name) };
  }
  /**
   * May this sound start now? Not within its key's gap, and past a few at
   * once other players' sounds give way to yours.
   */
  private admit(
    call: Pick<SoundCall, "key" | "gap" | "priority">,
    others = SFX_VOICES_OTHERS,
  ) {
    const on = this.audible();
    if (!on) return undefined;
    const t = on.ctx.currentTime;
    if (t - (this.sfxLast.get(call.key) ?? -10) < call.gap) return undefined;
    const most =
      call.priority === 3
        ? SFX_VOICES_MUST
        : call.priority === 2
          ? SFX_VOICES
          : others;
    if (this.sfxVoices >= most) return undefined;
    this.sfxLast.set(call.key, t);
    return on;
  }
  /** A stretch of a recording as an effect (skill-audio/skill-audio.ts). */
  private playClip(call: ClipCall) {
    const on = this.admit(
      call,
      call.basic ? SFX_VOICES_OTHERS : SFX_VOICES_SKILLS,
    );
    return on && this.startClip(on.ctx, on.mix.lane(laneOf(call)), call);
  }
  private startClip(
    ctx: AudioContext,
    bus: AudioNode,
    clip: Pick<ClipCall, "buffer" | "span" | "gain" | "rate" | "pan" | "tail">,
  ): ClipVoice {
    const source = ctx.createBufferSource(),
      level = ctx.createGain(),
      pan = ctx.createStereoPanner?.();
    source.buffer = clip.buffer;
    if (clip.rate !== 1) source.playbackRate.value = clip.rate;
    level.gain.value = clip.gain;
    if (pan) {
      pan.pan.value = clip.pan;
      source.connect(level).connect(pan).connect(bus);
    } else source.connect(level).connect(bus);
    this.sfxVoices++;
    source.onended = () => {
      this.sfxVoices--;
      source.disconnect();
      level.disconnect();
      pan?.disconnect();
    };
    const soon = ctx.currentTime + 0.005;
    if (clip.span) source.start(soon, clip.span.at, clip.span.length);
    else source.start(soon);
    if (clip.tail) {
      const gone = soon + clip.tail.keep + clip.tail.fade;
      level.gain.setValueAtTime(clip.gain, soon + clip.tail.keep);
      level.gain.linearRampToValueAtTime(0, gone);
      source.stop(gone);
    }
    let gain = clip.gain;
    return {
      fade: (seconds, to = 0) => {
        const t = ctx.currentTime;
        level.gain.setValueAtTime(gain, t);
        gain = clip.gain * to;
        level.gain.linearRampToValueAtTime(gain, t + seconds);
      },
    };
  }
  /** Hold the sounds under this one down while it says its piece. */
  duck(why: keyof typeof DUCKS, atMost?: number) {
    if (this.audible()) this.mix?.duck(DUCKS[why], atMost);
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
    // A stage's own voice (the seven notes of the finale): no hit ducks it.
    const bus = this.effectsBus()?.lane("alerts");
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
    if (!this.skills.press(abilityId, me, "cast"))
      this.sfx(ownCastCall(abilityId, me));
  }
  /**
   * Your own skill that winds up, on the key press. (Synthesized, it is
   * heard when the wind-up ends: battle-sounds.ts.)
   */
  windUp(abilityId: string, me: string) {
    this.skills.press(abilityId, me, "windUp");
  }
  /** The server refused this predicted press (cast-prediction.ts). */
  refused(action: CastAction, character: CharacterId) {
    if (action === "dash") return;
    const c = CHARACTERS[character];
    this.skills.refused(
      action === "charge"
        ? undefined
        : action === "basic"
          ? c.basic.id
          : c.skills[Number(action.slice(-1))].id,
    );
  }
  /** A battle event's sound (cast, hit, knockout, orb, hazard...). */
  event(event: GameEvent, view: SoundView) {
    if (
      event.kind === "cast" &&
      skillSound(event.abilityId)?.slot === "ultimate"
    )
      this.duck("ultimate");
    if (!this.skills.takes(event)) this.sfx(eventSound(event, view));
  }
  /** A room's snapshot: the skills under way in it, and its raid. */
  observe(snapshot: Snapshot, me: string | null | undefined) {
    this.skills.observe(snapshot, me);
    this.raid.observe(snapshot, me);
    for (const heard of this.moments) heard.observe(snapshot, me);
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
    // Your own hit says the boss is hurt (docs/audio/game-sounds.md).
    if (this.raid.recorded || kind === "chip" || kind === "core") return;
    const ctx = this.context;
    if (!ctx || ctx.state !== "running" || this.effects <= 0 || document.hidden)
      return;
    const t = ctx.currentTime;
    const gap = kind === "step" ? 0.2 : 0.5;
    if (t - (this.lastRaidSound.get(kind) ?? -10) < gap) return;
    this.lastRaidSound.set(kind, t);
    // start pitch, end pitch, duration, filter, gain, rock texture.
    const profiles: Record<typeof kind, number[]> = {
      roar: [88, 27, 0.65, 380, 0.16, 0.06],
      step: [60, 25, 0.17, 200, 0.08, 0.03],
      slam: [76, 20, 0.5, 420, 0.2, 0.14],
      crash: [110, 25, 0.65, 900, 0.18, 0.16],
      awaken: [115, 32, 0.95, 480, 0.17, 0.08],
      fall: [65, 18, 0.95, 300, 0.17, 0.13],
      charge: [45, 145, 1.35, 650, 0.11, 0.07],
      debris: [280, 110, 0.65, 1700, 0.08, 0.09],
      "debris-hit": [95, 35, 0.3, 1100, 0.12, 0.12],
    };
    const [start, end, duration, cutoff, volume, texture] = profiles[kind];
    const osc = ctx.createOscillator(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain();
    osc.type = kind === "roar" || kind === "awaken" ? "sawtooth" : "triangle";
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
    // A roar or a charge is the warning of a boss not recorded yet.
    const warns = kind === "roar" || kind === "charge";
    const bus = this.effectsBus()!.lane(warns ? "alerts" : "small");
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
      void this.warmGame();
      if (this.sfxBus && this.context)
        this.sfxBus.gain.setTargetAtTime(
          value * SFX_GAIN,
          this.context.currentTime,
          0.02,
        );
    }
  }
}
