/**
 * What the filmed page runs (comic-clip.spec.ts imports it there through
 * the harness's Vite server): the comic opened with a recorder for its
 * audio, its CSS animations moved with the stepped clock, and its sounds
 * mixed as the game plays them.
 */
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { setSelected } from "../../apps/client/src/app/app-state";
import { setWornSkins } from "../../apps/client/src/fighter-selection";
import { readComic } from "../../apps/client/src/story/comic/read-comic";
import { PREMIERE_FILM } from "../../apps/client/src/story/premiere/film";
import { makePremiere } from "../../apps/client/src/story/premiere/premiere";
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
  renderRecordings,
  SFX_GAIN,
  type Behind,
} from "../../tests/visual/sfx-measure";

import {
  MUSIC_DEFAULT,
  MUSIC_LIMIT,
  limiter,
  musicLevel,
} from "../../apps/client/src/audio";
import {
  ReadingSong,
  type ReadingPlayer,
} from "../../apps/client/src/music/reading-song";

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
  /** From `cut` it dies away over this long (s). */
  cutFade?: number;
}
const heard: Heard[] = [];
const last = new Map<string, number>();

/** What a comic has under its sounds: its place, and what it is read to. */
interface Under {
  beds: BedPlayer;
  reading: ReadingPlayer;
}
/** What the comic asked of them, and when (the page's clock). */
interface Asked {
  at: number;
  ask: (under: Under) => void | Promise<void>;
}
const asked: Asked[] = [];
const askUnder = (ask: Asked["ask"]) =>
  void asked.push({ at: performance.now(), ask });

/** Writes down each sound the comic plays. */
const recorder: ComicAudio = {
  unlock() {},
  holdMusic() {},
  // The soundtrack decodes what it needs itself.
  prepareSounds: async () => {},
  releaseSounds() {},
  beds: {
    play: (layers, seconds) =>
      askUnder(({ beds }) => beds.play(layers, seconds)),
    level: (level, seconds) =>
      askUnder(({ beds }) => beds.level(level, seconds)),
  },
  reading: {
    play: async (track) => askUnder(({ reading }) => reading.play(track)),
    level: (level, seconds) =>
      askUnder(({ reading }) => reading.level(level, seconds)),
    leave: () => askUnder(({ reading }) => reading.leave()),
  },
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
      cutFade: call.cutFade,
    });
  },
};

/** Who the player is, if the script names one: a champion's id, or dressed,
 *  as in "tidefin:sky-pirates" (its skin of that collection, fully awake). */
function playAs(you: string | undefined) {
  if (you === undefined) return;
  const [champion, outfit] = you.split(":");
  if (!(champion in CHARACTERS))
    throw new Error(`comic-clip: YOU=${you} is no champion's id`);
  const id = champion as CharacterId;
  setSelected(id);
  if (!outfit) return;
  const skin = `${champion}-${outfit}`;
  if (!CHAMPION_SKINS.some((it) => it.id === skin))
    throw new Error(`comic-clip: YOU=${you}: the Shop has no skin ${skin}`);
  setWornSkins({ [id]: { skin, stage: 3 } });
}

/** The story's premiere, as a new player's Lobby opens it; or only its
 *  picture `only` (from 1), then the title. */
export function openPremiereFilmed({
  you,
  only,
}: {
  you?: string;
  only?: number;
}) {
  playAs(you);
  const { pages } = PREMIERE_FILM;
  if (only !== undefined) {
    const page = pages[only - 1];
    if (!page)
      throw new Error(`comic-clip: PICTURES has ${only}, of ${pages.length}`);
    pages.splice(0, pages.length, page);
  }
  makePremiere(recorder)
    .then((film) => film.show())
    .catch((error: unknown) => console.error(error));
}

export function openFilmed({ id, you }: { id: string; you?: string }) {
  playAs(you);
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

/**
 * The comic's place and its music as the game plays them: the same players,
 * asked the same things at the same moments of the mix as on the page.
 */
async function underIt(from: number): Promise<Behind> {
  const buffers = new Map<BedId, AudioBuffer>();
  for (const id of BED_IDS) buffers.set(id, await decoded(SOUND_FILES[id].url));
  return (ctx, out, lead) => {
    const beds = new SoundBeds(
      () => ({ ctx, bus: out }),
      (bed) => buffers.get(bed),
    );
    const music = ctx.createGain();
    music.gain.value = musicLevel(MUSIC_DEFAULT);
    music.connect(limiter(ctx, MUSIC_LIMIT)!);
    const reading = new ReadingSong(
      () => ctx,
      () => music,
      () => beds.heardThrough,
      () => {},
    );
    // (An offline context stops only where a block of samples ends, and
    // once in each.)
    const byBlock = new Map<number, Asked[]>();
    for (const a of asked) {
      const at = lead + Math.max(0, a.at - from) / 1000;
      const block = Math.ceil((at * RATE) / 128);
      byBlock.set(block, [...(byBlock.get(block) ?? []), a]);
    }
    for (const [block, asks] of byBlock) {
      const at = (block * 128) / RATE;
      if (at * RATE >= ctx.length) continue;
      void ctx.suspend(at).then(async () => {
        // (The mix waits for the music to load: on the page it had.)
        for (const a of asks) await a.ask({ beds, reading });
        return ctx.resume();
      });
    }
  };
}

const decoded = async (url: string) =>
  new OfflineAudioContext(1, 1, RATE).decodeAudioData(
    await (await fetch(url)).arrayBuffer(),
  );

/**
 * The sounds from page time `from` on, as 16-bit samples in base64. With
 * `placeAt` (0 to 1) every bed starts that far into its loop, not anywhere.
 */
export async function soundtrack(from: number, placeAt?: number) {
  // (The bed player rolls for it; this page is closed after its film.)
  if (placeAt !== undefined) Math.random = () => placeAt;
  const seconds = (performance.now() - from) / 1000;
  const plays = await Promise.all(
    heard.map(async (h) => ({
      at: Math.max(0, h.at - from) / 1000,
      level: SOUND_FILES[h.sound].gain * h.volume,
      pitch: h.pitch,
      cut: h.cut,
      cutFade: h.cutFade,
      recording: await decoded(SOUND_FILES[h.sound].url),
    })),
  );
  const mix = await renderRecordings(plays, DEFAULT_SLIDER * SFX_GAIN, {
    behind: await underIt(from),
    seconds,
    channels: 2,
  });
  const sides = [0, 1].map((side) => mix.getChannelData(side));
  const pcm = Int16Array.from({ length: mix.length * 2 }, (_, i) =>
    Math.round(Math.max(-1, Math.min(1, sides[i % 2][i >> 1])) * 32767),
  );
  const bytes = new Uint8Array(pcm.buffer);
  let text = "";
  for (let i = 0; i < bytes.length; i += 0x8000)
    text += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return {
    rate: RATE,
    pcm: btoa(text),
    heard: heard.map((h) => ({ ...h, at: Math.round(h.at - from) })),
  };
}
