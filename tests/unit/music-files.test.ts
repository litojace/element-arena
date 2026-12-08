import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { AudioManager } from "../../apps/client/src/audio";
import { MUSIC_TRACKS, MusicLibrary } from "../../apps/client/src/music-files";
import { matchMusic } from "../../apps/client/src/battle-music";
import type { MusicTheme } from "../../apps/client/src/music-score";
import type { Snapshot } from "@arena/shared";

const BACKGROUNDS = ["lobby", "pvp", "raid", "spire"] as const;
const RESULTS = ["victory", "defeat", "draw"] as const;

describe("the recordings", () => {
  it("has a file for every theme, loops for the backgrounds and none for the results", () => {
    for (const theme of [...BACKGROUNDS, ...RESULTS]) {
      const file = resolve(
        __dirname,
        "../../apps/client/src/music",
        `${theme}.m4a`,
      );
      expect(existsSync(file), theme).toBe(true);
      // About 1-2 MB a background at 128 kbps (owner, 8 Dec).
      expect(statSync(file).size, theme).toBeLessThan(2.2e6);
    }
    for (const theme of BACKGROUNDS) {
      const loop = MUSIC_TRACKS[theme].loop!;
      // Padding before the loop absorbs an AAC decoder's priming samples.
      expect(loop.start, theme).toBeGreaterThanOrEqual(0.2);
      // A minute and a half to two minutes (owner, 8 Dec).
      expect(loop.end - loop.start, theme).toBeGreaterThan(85);
      expect(loop.end - loop.start, theme).toBeLessThan(125);
    }
    for (const theme of RESULTS)
      expect(MUSIC_TRACKS[theme].loop).toBe(undefined);
  });
  it("loops on whole bars of each track's tempo", () => {
    const bars = (theme: (typeof BACKGROUNDS)[number], bpm: number) => {
      const loop = MUSIC_TRACKS[theme].loop!;
      return ((loop.end - loop.start) * bpm) / 60 / 4;
    };
    expect(bars("lobby", 120)).toBeCloseTo(60, 1);
    expect(bars("pvp", 140)).toBeCloseTo(68, 1);
    expect(bars("raid", 140)).toBeCloseTo(52, 1);
    expect(bars("spire", 150)).toBeCloseTo(56, 1);
  });
  it("fetches a match's battle track and endings from its room", () => {
    const room = (raid?: object) => ({ raid }) as unknown as Snapshot;
    expect(matchMusic(room())).toEqual(["pvp", "victory", "defeat", "draw"]);
    expect(matchMusic(room({}))[0]).toBe("raid");
    expect(matchMusic(room({ spire: {} }))[0]).toBe("spire");
  });
});

// A Web Audio stand-in: enough for the music bus, the synth and buffers.
const parameter = () => ({
  value: 1,
  setValueAtTime: vi.fn(),
  setTargetAtTime: vi.fn(),
  linearRampToValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
  cancelScheduledValues: vi.fn(),
  setValueCurveAtTime: vi.fn(),
});
const node = () => ({
  gain: parameter(),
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
type Source = ReturnType<typeof node> & {
  buffer?: { theme: MusicTheme };
  loop?: boolean;
  loopStart?: number;
  loopEnd?: number;
};
let contexts: FakeContext[];
let decodable: boolean;
class FakeContext {
  state = "running";
  currentTime = 0;
  sampleRate = 100;
  destination = {};
  oscillators: ReturnType<typeof node>[] = [];
  sources: Source[] = [];
  constructor() {
    contexts.push(this);
  }
  resume = vi.fn(async () => {});
  gains: ReturnType<typeof node>[] = [];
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
  createBufferSource = () => {
    const n: Source = node();
    this.sources.push(n);
    return n;
  };
  createBuffer = () => ({ getChannelData: () => new Float32Array(25) });
  decodeAudioData = (
    data: ArrayBuffer,
    resolve: (buffer: unknown) => void,
    reject: (error: Error) => void,
  ) => {
    // The test's bytes name their theme.
    const theme = new TextDecoder().decode(data) as MusicTheme;
    if (decodable) resolve({ theme });
    else reject(new Error("Unsupported"));
    return undefined;
  };
}
/** Downloads that finish when the test says so. */
function slowFetcher() {
  const asked: string[] = [];
  const pending = new Map<string, (ok: boolean) => void>();
  const fetcher = (url: string) => {
    asked.push(url);
    return new Promise<ArrayBuffer>((done, fail) =>
      pending.set(url, (ok) => {
        const theme = Object.entries(MUSIC_TRACKS).find(
          ([, track]) => track.url === url,
        )![0];
        if (ok) done(new TextEncoder().encode(theme).buffer as ArrayBuffer);
        else fail(new Error("Offline"));
      }),
    );
  };
  const finish = async (theme: MusicTheme, ok = true) => {
    pending.get(MUSIC_TRACKS[theme].url)!(ok);
    pending.delete(MUSIC_TRACKS[theme].url);
    for (let i = 0; i < 10; i++) await Promise.resolve();
  };
  const fetched = (theme: MusicTheme) =>
    asked.filter((url) => url === MUSIC_TRACKS[theme].url).length;
  return { fetcher, finish, fetched };
}
let page: EventTarget & { hidden: boolean };
beforeEach(() => {
  vi.useFakeTimers();
  contexts = [];
  decodable = true;
  page = Object.assign(new EventTarget(), { hidden: false });
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("AudioContext", FakeContext);
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn() });
});
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
function manager() {
  const net = slowFetcher();
  const audio = new AudioManager();
  audio.tracks = new MusicLibrary(net.fetcher);
  audio.start();
  return { audio, net, ctx: contexts[0] };
}
/** Let the synth's look-ahead scheduler run. */
function run(ctx: FakeContext, ms: number) {
  for (let t = 0; t < ms; t += 25) {
    ctx.currentTime += 0.025;
    vi.advanceTimersByTime(25);
  }
}
const playing = (ctx: FakeContext) =>
  ctx.sources.filter((s) => s.buffer?.theme).map((s) => s.buffer!.theme);

describe("playing the recordings", () => {
  it("downloads the Lobby's recording at startup and loops it with no gap", async () => {
    const { net, ctx } = manager();
    expect(net.fetched("lobby")).toBe(1);
    await net.finish("lobby");
    expect(playing(ctx)).toEqual(["lobby"]);
    const source = ctx.sources.find((s) => s.buffer?.theme)!;
    const loop = MUSIC_TRACKS.lobby.loop!;
    expect(source.loop).toBe(true);
    expect(source.loopStart).toBe(loop.start);
    expect(source.loopEnd).toBe(loop.end);
    expect(source.start).toHaveBeenCalledWith(0, loop.start);
    // The recording arrived within its moment: the synth never started.
    run(ctx, 1000);
    expect(ctx.oscillators).toHaveLength(0);
  });
  it("lets the synth stand in until a late recording, then crossfades to it", async () => {
    const { net, ctx } = manager();
    run(ctx, 1000);
    expect(ctx.oscillators.length).toBeGreaterThan(0);
    await net.finish("lobby");
    expect(playing(ctx)).toEqual(["lobby"]);
    const notes = ctx.oscillators.length;
    run(ctx, 2000);
    // The synth stops scheduling once the recording plays.
    expect(ctx.oscillators).toHaveLength(notes);
  });
  it("plays a result once, and keeps the synthesized jingle if its recording is late", async () => {
    const { audio, net, ctx } = manager();
    await net.finish("lobby");
    audio.prepare(["victory"]);
    await net.finish("victory");
    audio.setTheme("victory");
    const victory = ctx.sources.find((s) => s.buffer?.theme === "victory")!;
    expect(victory.loop).not.toBe(true);
    expect(victory.start).toHaveBeenCalledWith(ctx.currentTime, 0);
    audio.setTheme("defeat");
    run(ctx, 1000);
    const jingle = ctx.oscillators.length;
    expect(jingle).toBeGreaterThan(0);
    await net.finish("defeat");
    expect(playing(ctx)).not.toContain("defeat");
  });
  it("fetches a match's music from its room, never twice", async () => {
    const { audio, net } = manager();
    audio.prepare(matchMusic({} as Snapshot));
    audio.prepare(matchMusic({} as Snapshot));
    for (const theme of ["pvp", ...RESULTS] as const)
      expect(net.fetched(theme), theme).toBe(1);
    expect(net.fetched("raid")).toBe(0);
  });
  it("fetches nothing more while the music is off, and fetches when it is turned up", async () => {
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => (key === "arena-music" ? "0" : null),
      setItem: vi.fn(),
    });
    const { audio, net, ctx } = manager();
    audio.prepare(["pvp"]);
    expect(net.fetched("lobby")).toBe(0);
    expect(net.fetched("pvp")).toBe(0);
    audio.set("music", 0.5);
    expect(net.fetched("lobby")).toBe(1);
    await net.finish("lobby");
    expect(playing(ctx)).toEqual(["lobby"]);
  });
  it("keeps the synth on a failed download and tries again next time", async () => {
    const { audio, net, ctx } = manager();
    await net.finish("lobby", false);
    run(ctx, 1000);
    expect(ctx.oscillators.length).toBeGreaterThan(0);
    audio.setTheme("pvp");
    audio.setTheme("lobby");
    expect(net.fetched("lobby")).toBe(2);
    await net.finish("lobby");
    expect(playing(ctx)).toEqual(["lobby"]);
  });
  it("plays the synth at once, and fetches no more, where the browser can't decode them", async () => {
    decodable = false;
    const { audio, net, ctx } = manager();
    await net.finish("lobby");
    audio.setTheme("pvp");
    run(ctx, 50);
    expect(ctx.oscillators.length).toBeGreaterThan(0);
    expect(net.fetched("pvp")).toBe(0);
    expect(playing(ctx)).toEqual([]);
  });
  it("keeps the Lobby's and one battle track decoded", async () => {
    const { net, ctx } = manager();
    const library = new MusicLibrary(net.fetcher);
    for (const theme of ["lobby", "pvp", "raid"] as const) {
      const loading = library.load(ctx as unknown as BaseAudioContext, theme);
      await net.finish(theme);
      await loading;
    }
    expect(library.ready("lobby")).toBeTruthy();
    expect(library.ready("pvp")).toBe(undefined);
    expect(library.ready("raid")).toBeTruthy();
  });
  it("retires the last theme's recording after the crossfade", async () => {
    const { audio, net, ctx } = manager();
    await net.finish("lobby");
    audio.prepare(["pvp"]);
    await net.finish("pvp");
    const lobby = ctx.sources.find((s) => s.buffer?.theme === "lobby")!;
    audio.setTheme("pvp");
    expect(playing(ctx)).toEqual(["lobby", "pvp"]);
    vi.advanceTimersByTime(1850);
    expect(lobby.stop).toHaveBeenCalled();
  });
  it("eases each background in over 2 s, and a result in at once", async () => {
    const { audio, net, ctx } = manager();
    const eased = () =>
      ctx.gains.flatMap((g) => g.gain.setValueCurveAtTime.mock.calls);
    expect(eased()).toHaveLength(0);
    await net.finish("lobby");
    // The Lobby at the first start: from silence to full, slowly at first.
    expect(eased()).toHaveLength(1);
    const [curve, at, seconds] = eased()[0] as [Float32Array, number, number];
    expect([at, seconds]).toEqual([0, 2]);
    expect(curve[0]).toBe(0);
    expect(curve.at(-1)).toBeCloseTo(1);
    expect(curve[8]).toBeLessThan(0.25);
    audio.prepare(["victory"]);
    await net.finish("victory");
    audio.setTheme("victory");
    expect(eased()).toHaveLength(1);
    const quick = ctx.gains.flatMap(
      (g) => g.gain.linearRampToValueAtTime.mock.calls,
    );
    expect(quick).toEqual([[1, ctx.currentTime + 0.12]]);
    // Back to the Lobby after the result: eased in again.
    audio.setTheme("lobby");
    expect(eased()).toHaveLength(2);
  });
});
