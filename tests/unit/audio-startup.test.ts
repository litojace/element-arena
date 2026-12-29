import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AudioManager } from "../../apps/client/src/audio";
import { MUSIC_TRACKS, MusicLibrary } from "../../apps/client/src/music-files";
import { PVP_SONGS } from "../../apps/client/src/music/pvp-song";
import { SONG_RISE_TAU } from "../../apps/client/src/music/song-cue";
import type {
  ClipCall,
  ClipVoice,
} from "../../apps/client/src/skill-audio/skill-audio";
import { GameAudio } from "../../apps/client/src/game-audio/game-audio";
import {
  SOUND_FILES,
  SoundLibrary,
} from "../../apps/client/src/sounds/sound-files";
import { matchSounds } from "../../apps/client/src/battle-music";
import { keeperNote, NOTE_IDS } from "../../packages/shared/src/keeper-notes";
import {
  playNote,
  prepareNotes,
} from "../../apps/client/src/plaza/notes/note-sounds";
import {
  comicRecordings,
  panelCues,
  SOUND_WAIT_MS,
  withRecordings,
} from "../../apps/client/src/story/comic/comic-cues";
import {
  comicBeds,
  strayRecordings,
} from "../../apps/client/src/story/comic/comic-recordings";
import {
  comicCall,
  type ComicAudio,
} from "../../apps/client/src/story/comic/comic-sounds";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { COMIC_CUES } from "../../apps/client/src/story/comic/cues";
import type { Snapshot } from "@arena/shared";

let allowed: boolean, page: EventTarget & { hidden: boolean }, win: EventTarget;
let contexts: FakeAudioContext[];
let decodes = 0;
const parameter = () => ({
  value: 1,
  setValueAtTime: vi.fn(),
  setTargetAtTime: vi.fn(),
  linearRampToValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
  cancelScheduledValues: vi.fn(),
});
const node = () => ({
  gain: parameter(),
  playbackRate: parameter(),
  frequency: parameter(),
  detune: parameter(),
  delayTime: parameter(),
  pan: parameter(),
  Q: parameter(),
  connect: vi.fn(function (target: unknown) {
    return target;
  }),
  disconnect: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
  type: "sine",
  onended: null,
});
class FakeAudioContext {
  state = "suspended";
  currentTime = 0;
  sampleRate = 100;
  destination = {};
  gains: ReturnType<typeof node>[] = [];
  oscillators: ReturnType<typeof node>[] = [];
  constructor() {
    contexts.push(this);
  }
  resume = vi.fn(async () => {
    if (!allowed) throw new Error("Gesture needed");
    this.state = "running";
  });
  suspend = vi.fn(async () => {
    this.state = "suspended";
  });
  close = vi.fn(async () => {
    this.state = "closed";
  });
  onstatechange: (() => void) | null = null;
  createGain = () => {
    const n = node();
    this.gains.push(n);
    return n;
  };
  createOscillator = () => {
    const n = node();
    this.oscillators.push(n);
    return n;
  };
  createBiquadFilter = node;
  createDelay = node;
  createStereoPanner = node;
  sources: (ReturnType<typeof node> & { buffer?: { theme: string } })[] = [];
  createBufferSource = () => {
    const n = node();
    this.sources.push(n);
    return n;
  };
  createBuffer = () => ({ getChannelData: () => new Float32Array(25) });
  decodeAudioData = (data: ArrayBuffer, resolve: (b: unknown) => void) => {
    decodes++;
    resolve({ theme: new TextDecoder().decode(data), duration: 180 });
    return undefined;
  };
}
/** No recordings: the music stays quiet (there is no other music). */
function quiet() {
  const audio = new AudioManager();
  audio.tracks = new MusicLibrary(null);
  audio.sounds = new SoundLibrary(null);
  audio.game = new GameAudio(() => undefined, null);
  return audio;
}
/** Recordings that download at once; the bytes name their file. */
function recorded() {
  const audio = new AudioManager();
  audio.tracks = new MusicLibrary(
    async (url) => new TextEncoder().encode(url).buffer as ArrayBuffer,
  );
  // The recorded sounds off, unless a test gives them their files.
  audio.sounds = new SoundLibrary(null);
  audio.game = new GameAudio(() => undefined, null);
  return audio;
}
const flush = async () => {
  for (let i = 0; i < 40; i++) await Promise.resolve();
};
/** The files the context has played, by name. */
const played = (ctx: FakeAudioContext) =>
  ctx.sources
    .filter((s) => s.buffer?.theme)
    .map((s) => s.buffer!.theme.replace(/^.*\/|\..*$/g, ""));
beforeEach(() => {
  vi.useFakeTimers();
  allowed = false;
  contexts = [];
  page = Object.assign(new EventTarget(), { hidden: false });
  win = new EventTarget();
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", win);
  vi.stubGlobal("AudioContext", FakeAudioContext);
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn() });
});
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
it("attempts autoplay at startup and plays the Lobby's recording without a click where permitted", async () => {
  allowed = true;
  const audio = recorded();
  audio.start();
  expect(contexts).toHaveLength(1);
  expect(contexts[0].resume).toHaveBeenCalledOnce();
  await flush();
  expect(played(contexts[0])).toEqual(["lobby"]);
  // No synthesized music (owner, 9 Dec).
  expect(contexts[0].oscillators).toHaveLength(0);
});
it("recovers blocked autoplay on any page interaction without a second context or music bus", async () => {
  const audio = quiet();
  audio.start();
  audio.start();
  await Promise.resolve();
  const buses = contexts[0].gains.length;
  allowed = true;
  page.dispatchEvent(new Event("pointerdown"));
  await Promise.resolve();
  page.dispatchEvent(new Event("keydown"));
  page.dispatchEvent(new Event("touchend"));
  expect(contexts).toHaveLength(1);
  expect(contexts[0].state).toBe("running");
  expect(contexts[0].gains).toHaveLength(buses);
  expect(contexts[0].oscillators).toHaveLength(0);
});
it("resumes an interrupted context when the app regains focus", async () => {
  allowed = true;
  const audio = quiet();
  audio.start();
  await Promise.resolve();
  contexts[0].state = "suspended";
  win.dispatchEvent(new Event("focus"));
  await Promise.resolve();
  expect(contexts[0].state).toBe("running");
  expect(contexts[0].resume).toHaveBeenCalledTimes(2);
});
it("respects a saved mute and silences sustained music when the app is hidden", () => {
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => (key === "arena-music" ? "0" : null),
    setItem: vi.fn(),
  });
  allowed = true;
  const audio = quiet();
  audio.start();
  expect(contexts[0].oscillators).toHaveLength(0);
  expect(contexts[0].gains[0].gain.setTargetAtTime).toHaveBeenLastCalledWith(
    0,
    0,
    0.08,
  );
  audio.set("music", 0.4);
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  expect(contexts[0].gains[0].gain.setTargetAtTime).toHaveBeenLastCalledWith(
    0,
    0,
    0.08,
  );
  page.hidden = false;
  page.dispatchEvent(new Event("visibilitychange"));
  // The slider's square: 40% plays at 0.16 (owner, 8 Dec).
  expect(contexts[0].gains[0].gain.setTargetAtTime).toHaveBeenLastCalledWith(
    0.4 * 0.4,
    0,
    0.08,
  );
});
it("crossfades theme changes and retires the old music bus", () => {
  allowed = true;
  const audio = quiet();
  audio.start();
  // The theme's own bus, after the music bus and the scene's hold.
  const old = contexts[0].gains[2];
  audio.setTheme("raid");
  expect(old.gain.setTargetAtTime).toHaveBeenCalledWith(0, 0, 0.25);
  vi.advanceTimersByTime(1850);
  expect(old.disconnect).toHaveBeenCalledOnce();
  expect(contexts).toHaveLength(1);
});
it("plays each result once across repeated snapshots, then the battle track on a rematch", async () => {
  allowed = true;
  const audio = recorded();
  audio.start();
  await flush();
  audio.prepare(["pvp", "victory", "defeat", "draw"]);
  await flush();
  for (const theme of ["victory", "defeat", "draw"] as const) {
    audio.setTheme(theme);
    for (let i = 0; i < 20; i++) audio.setTheme(theme);
    await flush();
    expect(played(contexts[0]).filter((t) => t === theme)).toHaveLength(1);
    const results = contexts[0].sources.find((s) =>
      s.buffer?.theme.includes(theme),
    )!;
    expect((results as unknown as { loop: boolean }).loop).toBe(false);
    const before = played(contexts[0]).filter((t) => t === "pvp").length;
    audio.setTheme("pvp");
    expect(played(contexts[0]).filter((t) => t === "pvp")).toHaveLength(
      before + 1,
    );
  }
  expect(contexts[0].oscillators).toHaveLength(0);
});
it("keeps result music on the music volume control even with sound effects muted", async () => {
  allowed = true;
  const audio = recorded();
  audio.start();
  audio.prepare(["victory"]);
  await flush();
  audio.set("effects", 0);
  audio.setTheme("victory");
  expect(played(contexts[0])).toContain("victory");
  contexts[0].currentTime = 0.1;
  audio.set("music", 0);
  expect(contexts[0].gains[0].gain.setTargetAtTime).toHaveBeenLastCalledWith(
    0,
    0.1,
    0.08,
  );
});

/** Going to the background and back (the iPhone's Home and app switcher). */
function away() {
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  page.hidden = false;
  page.dispatchEvent(new Event("visibilitychange"));
}
it("suspends the audio going to the background and resumes it on return", async () => {
  allowed = true;
  const audio = quiet();
  audio.start();
  await flush();
  page.hidden = true;
  page.dispatchEvent(new Event("visibilitychange"));
  expect(contexts[0].suspend).toHaveBeenCalledOnce();
  await flush();
  expect(contexts[0].state).toBe("suspended");
  page.hidden = false;
  page.dispatchEvent(new Event("visibilitychange"));
  await flush();
  expect(contexts[0].state).toBe("running");
});
it("keeps a context whose clock moves after a return", async () => {
  allowed = true;
  const audio = quiet();
  audio.start();
  await flush();
  away();
  await flush();
  contexts[0].currentTime += 0.6;
  await vi.advanceTimersByTimeAsync(2000);
  expect(contexts).toHaveLength(1);
});
it("replaces a context that comes back silent (running, its clock stopped), keeping the decoded songs", async () => {
  allowed = true;
  decodes = 0;
  const audio = recorded();
  audio.start();
  await flush();
  expect(played(contexts[0])).toEqual(["lobby"]);
  const decoded = decodes;
  away();
  await flush();
  // "running", but its clock never moves (WebKit after the app switcher).
  expect(contexts[0].state).toBe("running");
  await vi.advanceTimersByTimeAsync(600);
  // First a suspend and resume, as brings WebKit's back...
  expect(contexts[0].suspend).toHaveBeenCalledTimes(2);
  await vi.advanceTimersByTimeAsync(250 + 600);
  // ...and when that doesn't, a fresh context with the song on it.
  expect(contexts).toHaveLength(2);
  expect(contexts[0].close).toHaveBeenCalledOnce();
  await flush();
  expect(played(contexts[1])).toEqual(["lobby"]);
  // Nothing decoded again.
  expect(decodes).toBe(decoded);
  // Effects play on the new context too.
  contexts[1].state = "running";
  const before = contexts[1].gains.length;
  audio.cue("count");
  expect(contexts[1].gains.length).toBeGreaterThan(before);
});
it("resumes a context WebKit interrupts while the game is in front", async () => {
  allowed = true;
  const audio = quiet();
  audio.start();
  await flush();
  const ctx = contexts[0];
  ctx.state = "interrupted";
  ctx.onstatechange?.();
  await flush();
  expect(ctx.state).toBe("running");
});
it("doesn't fight WebKit in a loop when a resumed context keeps falling back to interrupted", async () => {
  allowed = true;
  const audio = quiet();
  audio.start();
  await flush();
  const ctx = contexts[0];
  // WebKit while iOS gives the audio back (after the app switcher): each
  // resume runs a moment, then the context is interrupted again.
  ctx.resume.mockImplementation(async () => {
    ctx.state = "running";
    setTimeout(() => {
      ctx.state = "interrupted";
      ctx.onstatechange?.();
    }, 5);
  });
  ctx.state = "interrupted";
  ctx.onstatechange?.();
  await vi.advanceTimersByTimeAsync(10_000);
  // A few tries, not one every few milliseconds (each is audio-session
  // work on WebKit's main thread: the game all but froze, owner 10 Dec).
  expect(ctx.resume.mock.calls.length).toBeLessThanOrEqual(6);
  // A tap still brings it back.
  const before = ctx.resume.mock.calls.length;
  page.dispatchEvent(new Event("pointerdown"));
  expect(ctx.resume.mock.calls.length).toBeGreaterThan(before);
});

/** A story comic's song over the held scene song (owner, 21 Dec). */
it("plays a song a comic cues from its moment, through the music bus, while the scene's song is held", async () => {
  allowed = true;
  const audio = recorded();
  audio.start();
  audio.prepare(["pvp"]);
  await flush();
  const ctx = contexts[0];
  const [musicBus, sceneBus] = ctx.gains;
  audio.holdMusic(true);
  // The scene's song fades; the music bus (the slider) stays where it is.
  expect(sceneBus.gain.setTargetAtTime).toHaveBeenLastCalledWith(0, 0, 0.3);
  expect(musicBus.gain.setTargetAtTime).toHaveBeenLastCalledWith(
    0.5 * 0.5,
    0,
    0.08,
  );
  ctx.currentTime = 2;
  expect(audio.cueSong("pvp", 9, 0.63)).toBe(true);
  const source = ctx.sources.at(-1)! as (typeof ctx.sources)[number] & {
    loop: boolean;
  };
  const level = ctx.gains.at(-1)!;
  expect(source.buffer?.theme).toContain("pvp");
  expect(source.loop).toBe(true);
  expect(source.start).toHaveBeenCalledWith(2, 9);
  // From silence, on a curve: no cut at the KRUMP.
  expect(level.gain.setValueAtTime).toHaveBeenCalledWith(0, 2);
  expect(level.gain.setTargetAtTime).toHaveBeenCalledWith(
    MUSIC_TRACKS.pvp.gain * 0.63,
    2,
    SONG_RISE_TAU,
  );
  expect(level.connect).toHaveBeenCalledWith(musicBus);
  // Out over a second as the scene's song comes back.
  ctx.currentTime = 6;
  audio.endSong();
  audio.holdMusic(false);
  expect(level.gain.linearRampToValueAtTime).toHaveBeenLastCalledWith(0, 7);
  expect(source.stop).toHaveBeenCalledWith(7.05);
  expect(sceneBus.gain.setTargetAtTime).toHaveBeenLastCalledWith(1, 6, 0.3);
  // Once only.
  audio.endSong();
  expect(source.stop).toHaveBeenCalledTimes(1);
});
it("cues only a song already decoded: nothing is fetched or decoded when it is due", async () => {
  allowed = true;
  const fetched: string[] = [];
  const audio = new AudioManager();
  audio.tracks = new MusicLibrary(async (url) => {
    fetched.push(url);
    return new TextEncoder().encode(url).buffer as ArrayBuffer;
  });
  audio.start();
  await flush();
  // The raid's song isn't decoded (launch warms the Lobby's, a duel's and
  // the endings): no song, and none fetched for it.
  expect(audio.cueSong("raid", 9, 0.63)).toBe(false);
  await flush();
  expect(fetched.filter((u) => u.includes("raid"))).toEqual([]);
  expect(played(contexts[0])).not.toContain("raid");
  // Decoded ahead, it plays; with the music off, it doesn't.
  audio.prepare(["raid"]);
  await flush();
  audio.set("music", 0);
  expect(audio.cueSong("raid", 9, 0.63)).toBe(false);
  audio.set("music", 0.5);
  expect(audio.cueSong("raid", 9, 0.63)).toBe(true);
});

it("launch's warm-up never drops the song a match has asked for", async () => {
  allowed = true;
  const audio = recorded();
  // A slow network: the Lobby's song is still coming when the raid room asks.
  let arrive = () => {};
  const held = new Promise<void>((resolve) => (arrive = resolve));
  audio.tracks = new MusicLibrary(async (url) => {
    if (url === MUSIC_TRACKS.lobby.url) await held;
    return new TextEncoder().encode(url).buffer as ArrayBuffer;
  });
  audio.start();
  await flush();
  audio.prepare(["raid"]);
  await flush();
  expect(audio.decoded()).toContain("raid");
  arrive();
  for (let i = 0; i < 6; i++) await flush();
  // The warm-up went on after it: the endings, but not a duel's song.
  expect(audio.decoded()).toEqual(
    expect.arrayContaining(["lobby", "raid", "victory"]),
  );
  for (const duel of PVP_SONGS) expect(audio.decoded()).not.toContain(duel);
});

it("moving the music slider in a raid keeps the raid's song", async () => {
  allowed = true;
  const audio = recorded();
  audio.start();
  for (let i = 0; i < 6; i++) await flush();
  audio.prepare(["raid"]);
  audio.setTheme("raid");
  await flush();
  expect(audio.decoded()).toContain("raid");
  audio.set("music", 0.3);
  for (let i = 0; i < 6; i++) await flush();
  expect(audio.decoded()).toContain("raid");
});

/** An AudioManager whose recorded sounds are noted as they are fetched. */
function withSounds() {
  const fetched: string[] = [];
  const audio = recorded();
  audio.sounds = new SoundLibrary(async (url) => {
    fetched.push(url);
    return new TextEncoder().encode(url).buffer as ArrayBuffer;
  });
  return { audio, fetched };
}
/** The story's recordings (sounds/sound-files.ts; owner, 21 Dec). */
it("loads no recorded sound at launch: a player who never opens the story pays nothing", async () => {
  allowed = true;
  const { audio, fetched } = withSounds();
  audio.start();
  for (let i = 0; i < 6; i++) await flush();
  // (Launch is over: its songs are in.)
  expect(audio.decoded()).toContain("victory");
  audio.set("effects", 0.3);
  audio.set("effects", 0.6);
  await flush();
  expect(fetched).toEqual([]);
  // A match that isn't the story's has none to wait for; a stage, its stars.
  expect(matchSounds({} as Snapshot)).toEqual([]);
  expect(matchSounds({ story: {} } as Snapshot).sort()).toEqual([
    "star-1",
    "star-2",
    "star-3",
    "star-fly",
    "stars-all",
  ]);
});
it("loads the Keepers' note as the Plaza asks, and plays all eight from it, not its recipe", async () => {
  allowed = true;
  const { audio, fetched } = withSounds();
  audio.start();
  await flush();
  await prepareNotes(audio);
  // One recording: the note the comics play (docs/keeper-notes.md).
  expect(fetched).toEqual([SOUND_FILES["story-keeper-note"].url]);
  const ctx = contexts[0]!,
    oscillators = ctx.oscillators.length;
  const before = ctx.sources.length;
  for (const id of NOTE_IDS) playNote(audio, id, 1);
  expect(ctx.oscillators).toHaveLength(oscillators);
  // All eight at once, each at its own pitch: DO as recorded, up to its octave.
  const rates = ctx.sources.slice(before).map((s) => s.playbackRate.value);
  expect(rates).toEqual(
    NOTE_IDS.map((id) => 2 ** (keeperNote(id).semitone / 12)),
  );
  expect(rates.at(-1)).toBe(2);
});

it("a floor game's notes are asked for behind its loading screen, not in its fight", () => {
  const told = (story: object) => matchSounds({ story } as Snapshot);
  const seven = ["do", "re", "mi", "fa", "sol", "la", "ti"];
  const octave = told({ octave: {} });
  for (const note of seven) expect(octave).toContain(`story-held-${note}`);
  expect(octave).toEqual(
    expect.arrayContaining(["story-keeper-note", "story-fawn-hum"]),
  );
  // Both rooms end on the eighth note, over the seven held.
  for (const sounds of [octave, told({ tussle: {} })])
    expect(sounds).toEqual(
      expect.arrayContaining(["story-seven-held", "story-eighth-note"]),
    );
});
it("loads a comic's own recordings before it opens, and no other", async () => {
  allowed = true;
  const { audio, fetched } = withSounds();
  audio.start();
  await flush();
  const comic = COMICS[0]!;
  // (Its cues', and what its places have behind them.)
  const own = [
    ...new Set([
      ...comicRecordings(comic),
      ...strayRecordings(comic),
      ...comicBeds(comic),
    ]),
  ];
  expect(own).toContain("story-bed-meadow");
  expect(audio.soundsPrepared(own)).toBe(false);
  await withRecordings(comic, audio, async () => {});
  expect(audio.soundsPrepared(own)).toBe(true);
  expect(audio.sounds.decoded().sort()).toEqual([...own].sort());
  expect(fetched).toHaveLength(own.length);
  // A comic that closed lets its long ones go, and asks again next time.
  audio.releaseSounds(comicBeds(comic));
  expect(audio.sounds.decoded()).not.toContain("story-bed-meadow");
  expect(audio.sounds.decoded()).toContain("story-turn");
  await withRecordings(comic, audio, async () => {});
  expect(audio.sounds.decoded()).toContain("story-bed-meadow");
});
it.each(COMICS.map((comic) => [comic.id, comic] as const))(
  "%s asks for every recording its panels play",
  (_, comic) => {
    const own = comicRecordings(comic);
    for (const panel of comic.pages.flatMap((p) => p.panels))
      for (const [, cue] of panelCues(panel))
        expect(own, cue).toContain(COMIC_CUES[cue].recording);
  },
);
it("shows a comic once its recordings are in, and without one that never comes", async () => {
  vi.useFakeTimers();
  try {
    const wait = (ms: number) =>
      new Promise<void>((resolve) => setTimeout(resolve, ms));
    /** Pictures 8 s, sounds `ms`: a slow network. */
    const opening = (sounds: Promise<void>) => {
      const audio = { prepareSounds: () => sounds } as unknown as ComicAudio;
      return withRecordings(COMICS[0]!, audio, () => wait(8000));
    };
    let open = false;
    // In a second after the pictures: the comic waits for them.
    void opening(wait(9000)).then(() => (open = true));
    await vi.advanceTimersByTimeAsync(8999);
    expect(open).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(open).toBe(true);
    // Never: their recipes play, SOUND_WAIT_MS after the pictures.
    open = false;
    void opening(new Promise(() => {})).then(() => (open = true));
    await vi.advanceTimersByTimeAsync(8000 + SOUND_WAIT_MS - 1);
    expect(open).toBe(false);
    await vi.advanceTimersByTimeAsync(1);
    expect(open).toBe(true);
  } finally {
    vi.useRealTimers();
  }
});
it("plays a cue's recording once it is decoded, its recipe until then", async () => {
  allowed = true;
  const { audio } = withSounds();
  audio.start();
  const ctx = contexts[0];
  // Not decoded yet: the star's ting is its recipe (oscillators).
  const before = ctx.oscillators.length;
  audio.cue("star-1");
  expect(ctx.oscillators.length).toBeGreaterThan(before);
  await audio.prepareSounds(["star-2"]);
  const oscillators = ctx.oscillators.length;
  ctx.currentTime = 5;
  audio.cue("star-2");
  const ting = ctx.sources.at(-1)!;
  expect(ting.buffer?.theme).toContain("star-2");
  expect(ting.start).toHaveBeenCalledWith(5.005);
  expect(ctx.oscillators.length).toBe(oscillators);
  // A cue with no recording keeps its recipe.
  audio.cue("dash");
  expect(ctx.oscillators.length).toBeGreaterThan(oscillators);
});
it("plays a comic's cue at its own pitch, and cut off where the page says", async () => {
  allowed = true;
  const { audio } = withSounds();
  audio.start();
  const ctx = contexts[0];
  await flush();
  const { recording } = COMIC_CUES.keeperNote;
  await audio.prepareSounds([recording]);
  ctx.currentTime = 5;
  const gates = ctx.gains.length;
  audio.sfx(
    comicCall("keeperNote", 1, { semitones: 12, cutAfter: 400 }),
    recording,
  );
  const note = ctx.sources.at(-1)!;
  expect(note.buffer?.theme).toContain(recording);
  expect(note.playbackRate.value).toBe(2);
  const cuts = ctx.gains
    .slice(gates)
    .filter((g) =>
      g.gain.linearRampToValueAtTime.mock.calls.some(
        ([to, at]) => to === 0 && at > 5.4 && at < 5.5,
      ),
    );
  expect(cuts).toHaveLength(1);
  // Whole, and at its own pitch, without them.
  ctx.currentTime = 10;
  audio.sfx(comicCall("keeperNote"), recording);
  expect(ctx.sources.at(-1)!.playbackRate.value).toBe(1);
});
it("leaves the recordings alone with the effects off, and fetches those asked for when they come up", async () => {
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => (key === "arena-effects" ? "0" : null),
    setItem: vi.fn(),
  });
  allowed = true;
  const { audio, fetched } = withSounds();
  audio.start();
  await audio.prepareSounds(["star-1", "star-2"]);
  expect(fetched).toEqual([]);
  // Nothing to wait for: they will not play.
  expect(audio.soundsPrepared(["star-1", "star-2"])).toBe(true);
  audio.set("effects", 0.6);
  await flush();
  await flush();
  expect(audio.sounds.decoded().sort()).toEqual(["star-1", "star-2"]);
});

/** The game's own recordings (game-audio/), with their files. */
function withGameSheets() {
  const audio = recorded();
  audio.game = new GameAudio(
    () => undefined,
    async (url) => new TextEncoder().encode(url).buffer as ArrayBuffer,
  );
  return audio;
}
const saved = (settings: Record<string, string>) =>
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => settings[key] ?? null,
    setItem: vi.fn(),
  });
it("has the fight's and the menus' recordings with the music off", async () => {
  saved({ "arena-music": "0" });
  allowed = true;
  const audio = withGameSheets();
  audio.start();
  await flush();
  expect(audio.game.settled()).toBe(true);
  expect(audio.game.has({ sheet: "fight", part: "taken" })).toBe(true);
  expect(audio.game.has({ sheet: "menus", part: "tap" })).toBe(true);
});
it("fetches them when the effects come up", async () => {
  saved({ "arena-effects": "0" });
  allowed = true;
  const audio = withGameSheets();
  audio.start();
  await flush();
  expect(audio.game.has({ sheet: "fight", part: "taken" })).toBe(false);
  audio.set("effects", 0.6);
  await flush();
  expect(audio.game.has({ sheet: "fight", part: "taken" })).toBe(true);
});
it("keeps the boss's recordings when the effects are turned up or down in its raid", async () => {
  allowed = true;
  const audio = withGameSheets();
  audio.start();
  for (let i = 0; i < 6; i++) await flush();
  audio.prepareBoss("grumblecrag");
  await flush();
  expect(audio.game.hasBoss("grumblecrag")).toBe(true);
  audio.set("effects", 0.3);
  await flush();
  expect(audio.game.hasBoss("grumblecrag")).toBe(true);
});

/** The champions' recorded skills (skill-audio/) share the effects' voices. */
it("keeps room for others' skills over their basics, and for yours over both", () => {
  allowed = true;
  const audio = recorded();
  audio.start();
  const ctx = contexts[0];
  ctx.state = "running";
  const game = audio as unknown as {
    playClip: (call: ClipCall) => ClipVoice | undefined;
  };
  let n = 0;
  /** How many of 20 more such clips get a voice. */
  const started = (priority: 1 | 2, basic: boolean) =>
    Array.from({ length: 20 }, () =>
      game.playClip({
        buffer: {} as AudioBuffer,
        gain: 1,
        rate: 1,
        pan: 0,
        key: `clip-${n++}`,
        gap: 0,
        priority,
        basic,
      }),
    ).filter(Boolean).length;
  expect(started(1, true)).toBe(9);
  expect(started(1, false)).toBe(3);
  expect(started(2, true)).toBe(2);
  // Muted: none at all.
  audio.set("effects", 0);
  ctx.sources.forEach((s) => (s.onended as (() => void) | null)?.());
  expect(started(2, false)).toBe(0);
});
