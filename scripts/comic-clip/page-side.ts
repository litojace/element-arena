/**
 * What the filmed page runs (comic-clip.spec.ts imports it there through
 * the harness's Vite server): the comic opened with a recorder for its
 * audio, its CSS animations moved with the stepped clock, and its sounds
 * mixed as the game plays them.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { setSelected } from "../../apps/client/src/app/app-state";
import { readComic } from "../../apps/client/src/story/comic/read-comic";
import {
  callPitch,
  MUSIC_DEFAULT,
  musicLevel,
} from "../../apps/client/src/audio";
import {
  CHAPTER_TUNES,
  type Mood,
  type TuneId,
} from "../../apps/client/src/music/chapter-tunes";
import type { TuneBuffers } from "../../apps/client/src/music/tune-library";
import {
  TunePlayer,
  type StoryTune,
} from "../../apps/client/src/music/tune-player";
import type { ComicAudio } from "../../apps/client/src/story/comic/comic-sounds";
import {
  SoundBeds,
  type BedPlayer,
} from "../../apps/client/src/sounds/sound-beds";
import {
  BED_IDS,
  SOUND_FILES,
  type BedId,
  type SoundId,
} from "../../apps/client/src/sounds/sound-files";
import {
  RATE,
  renderMusic,
  renderRecordings,
  SFX_GAIN,
  type Behind,
} from "../../tests/visual/sfx-measure";

/** The Effects slider as a new player has it (audio.ts `effects`). */
const DEFAULT_SLIDER = 0.6;

interface Heard {
  /** The page's clock when it played, ms. */
  at: number;
  sound: SoundId;
  volume: number;
  /** The ratio it plays at: a cue tuned to its note. */
  pitch: number;
  /** Falls silent this many seconds in, when it is cut off. */
  cut?: number;
}
const heard: Heard[] = [];
const last = new Map<string, number>();

/** What the comic asked of a player, and when (the page's clock). */
interface Asked<Player> {
  at: number;
  ask: (player: Player) => void;
}
const askedBeds: Asked<BedPlayer>[] = [];
const askedTune: Asked<StoryTune>[] = [];
const askBeds = (ask: (beds: BedPlayer) => void) =>
  void askedBeds.push({ at: performance.now(), ask });
const askTune = (ask: (tune: StoryTune) => void) =>
  void askedTune.push({ at: performance.now(), ask });

/** The chapter's tune, as the comic asks for it. */
class TuneAsked implements StoryTune {
  tune: TuneId | undefined;
  play(id: TuneId, mood: Mood) {
    this.tune = id;
    askTune((t) => t.play(id, mood));
  }
  mood(mood: Mood) {
    askTune((t) => t.mood(mood));
  }
  level(level: number, seconds: number) {
    askTune((t) => t.level(level, seconds));
  }
  end() {
    this.tune = undefined;
    askTune((t) => t.end());
  }
}

/** Writes down each sound the comic plays. */
const recorder: ComicAudio = {
  unlock() {},
  holdMusic() {},
  // The soundtrack decodes what it needs itself.
  prepareSounds: async () => {},
  releaseSounds() {},
  beds: {
    play: (layers, seconds) => askBeds((beds) => beds.play(layers, seconds)),
    level: (level, seconds) => askBeds((beds) => beds.level(level, seconds)),
  },
  tune: new TuneAsked(),
  sfx(call, sound) {
    if (!call || !sound) return;
    const now = performance.now();
    // The game's own rule: one sound isn't repeated within its gap.
    if (now - (last.get(call.key) ?? -1e9) < call.gap * 1000) return;
    last.set(call.key, now);
    heard.push({
      at: now,
      sound,
      volume: call.volume ?? 1,
      pitch: call.pitch ?? 1,
      cut: call.cut,
    });
  },
};

export function openFilmed({ id, you }: { id: string; you?: string }) {
  if (you !== undefined) {
    if (!(you in CHARACTERS))
      throw new Error(`comic-clip: YOU=${you} is no champion's id`);
    setSelected(you as CharacterId);
  }
  readComic(id, recorder).catch((error: unknown) => console.error(error));
}

const seen = new WeakMap<Animation, number>();
let clock = 0;
/** Move every CSS animation on by `ms`; one just begun starts from 0. */
export function stepAnimations(ms: number) {
  clock += ms;
  for (const a of document.getAnimations()) {
    if (!seen.has(a)) {
      a.pause();
      seen.set(a, clock);
    }
    a.currentTime = clock - seen.get(a)!;
  }
}

/** Ask `player` all it was asked on the page, at the mix's own moments. */
function askAgain<Player>(
  ctx: OfflineAudioContext,
  player: Player,
  asked: readonly Asked<Player>[],
  from: number,
  lead: number,
) {
  // (An offline context stops only where a block of samples ends, and
  // once in each.)
  const byBlock = new Map<number, Asked<Player>[]>();
  for (const a of asked) {
    const at = lead + Math.max(0, a.at - from) / 1000;
    const block = Math.ceil((at * RATE) / 128);
    byBlock.set(block, [...(byBlock.get(block) ?? []), a]);
  }
  for (const [block, asks] of byBlock) {
    const at = (block * 128) / RATE;
    if (at * RATE >= ctx.length) continue;
    void ctx.suspend(at).then(() => {
      for (const a of asks) a.ask(player);
      return ctx.resume();
    });
  }
}

/**
 * The comic's place as the game plays it: the same bed player, asked the
 * same things at the same moments of the mix as on the page.
 */
async function placeBehind(from: number): Promise<Behind> {
  const buffers = new Map<BedId, AudioBuffer>();
  for (const id of BED_IDS) buffers.set(id, await decoded(SOUND_FILES[id].url));
  return (ctx, out, lead) => {
    const beds = new SoundBeds(
      () => ({ ctx, bus: out }),
      (bed) => buffers.get(bed),
    );
    askAgain(ctx, beds, askedBeds, from, lead);
  };
}

/** The chapter's tune, likewise by the game's own player. */
async function tuneBehind(from: number): Promise<Behind> {
  const buffers = new Map<TuneId, TuneBuffers>();
  for (const id of Object.keys(CHAPTER_TUNES) as TuneId[]) {
    const { calm, trouble } = CHAPTER_TUNES[id].parts;
    buffers.set(id, {
      calm: await decoded(calm.url),
      trouble: await decoded(trouble.url),
    });
  }
  return (ctx, out, lead) => {
    const player = new TunePlayer({
      on: () => ({ ctx, bus: out }),
      load: async () => true,
      ready: (id) => buffers.get(id),
      drop() {},
      hold() {},
    });
    askAgain<StoryTune>(ctx, player, askedTune, from, lead);
  };
}

const decoded = async (url: string) =>
  new OfflineAudioContext(1, 1, RATE).decodeAudioData(
    await (await fetch(url)).arrayBuffer(),
  );

/** The sounds and the music from page time `from` on, as 16-bit stereo
 *  samples in base64. */
export async function soundtrack(from: number) {
  const seconds = (performance.now() - from) / 1000;
  const plays = await Promise.all(
    heard.map(async (h) => ({
      at: Math.max(0, h.at - from) / 1000,
      level: SOUND_FILES[h.sound].gain * h.volume,
      pitch: h.pitch,
      cut: h.cut,
      recording: await decoded(SOUND_FILES[h.sound].url),
    })),
  );
  const channels = 2;
  const effects = await renderRecordings(plays, DEFAULT_SLIDER * SFX_GAIN, {
    behind: await placeBehind(from),
    seconds,
    channels,
  });
  const music = await renderMusic(
    await tuneBehind(from),
    musicLevel(MUSIC_DEFAULT),
    seconds,
    channels,
  );
  const pcm = new Int16Array(effects.length * channels);
  for (let c = 0; c < channels; c++) {
    const [fx, song] = [effects.getChannelData(c), music.getChannelData(c)];
    fx.forEach((v, i) => {
      const sum = Math.max(-1, Math.min(1, v + (song[i] ?? 0)));
      pcm[i * channels + c] = Math.round(sum * 32767);
    });
  }
  const bytes = new Uint8Array(pcm.buffer);
  let text = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return {
    rate: RATE,
    channels,
    pcm: btoa(text),
    heard: heard.map((h) => ({ ...h, at: Math.round(h.at - from) })),
  };
}
