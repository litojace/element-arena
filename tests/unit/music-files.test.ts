import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { AudioManager } from "../../apps/client/src/audio";
import {
  MUSIC_TRACKS,
  MusicLibrary,
  warmOrder,
} from "../../apps/client/src/music-files";
import { SoundLibrary } from "../../apps/client/src/sounds/sound-files";
import { matchMusic } from "../../apps/client/src/battle-music";
import {
  forgetTurns,
  songOf,
  SONGS,
} from "../../apps/client/src/music/song-turns";
import type { MusicTheme } from "../../apps/client/src/music-files";
import type { Snapshot } from "@arena/shared";
/** Resolves once no story is in front (story-in-front.ts). */
const story = vi.hoisted(() => ({ away: async () => {} }));
vi.mock("../../apps/client/src/story/story-in-front", () => ({
  storyOutOfTheWay: () => story.away(),
}));

const BACKGROUNDS = Object.values(SONGS).flat();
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
      // A three-minute song at 128 kbps is about 3 MB.
      expect(statSync(file).size, theme).toBeLessThan(3.2e6);
    }
    // The whole songs loop, soft intro to ending (owner, 8 Dec).
    for (const theme of BACKGROUNDS)
      expect(MUSIC_TRACKS[theme].loop).toBe(true);
    for (const theme of RESULTS) expect(MUSIC_TRACKS[theme].loop).toBe(false);
  });
  it("fetches a match's battle track and endings from its room", () => {
    const room = (raid?: object) => ({ raid }) as unknown as Snapshot;
    expect(matchMusic(room())).toEqual(["pvp", "victory", "defeat", "draw"]);
    expect(matchMusic(room({}))[0]).toBe("raid");
    expect(matchMusic(room({ spire: {} }))[0]).toBe("spire");
  });
});

// A Web Audio stand-in: enough for the music bus and buffers.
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
    await flush();
  };
  const fetched = (theme: MusicTheme) =>
    asked.filter((url) => url === MUSIC_TRACKS[theme].url).length;
  return { fetcher, finish, fetched };
}
/** Let the promise chains (download, decode queue, decode) run. */
async function flush() {
  for (let i = 0; i < 40; i++) await Promise.resolve();
}
let page: EventTarget & { hidden: boolean };
beforeEach(() => {
  story.away = async () => {};
  forgetTurns();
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
  // The recorded sound effects off: these tests are the songs'.
  audio.sounds = new SoundLibrary(null);
  audio.start();
  return { audio, net, ctx: contexts[0] };
}
/** Let time pass, on the clock and the audio context's. */
function run(ctx: FakeContext, ms: number) {
  for (let t = 0; t < ms; t += 25) {
    ctx.currentTime += 0.025;
    vi.advanceTimersByTime(25);
  }
}
const playing = (ctx: FakeContext) =>
  ctx.sources.filter((s) => s.buffer?.theme).map((s) => s.buffer!.theme);

describe("playing the recordings", () => {
  it("downloads the Lobby's recording at startup and loops the whole song", async () => {
    const { net, ctx } = manager();
    expect(net.fetched("lobby")).toBe(1);
    await net.finish("lobby");
    expect(playing(ctx)).toEqual(["lobby"]);
    const source = ctx.sources.find((s) => s.buffer?.theme)!;
    expect(source.loop).toBe(true);
    // From the top, the buffer's whole length.
    expect(source.loopStart).toBe(undefined);
    expect(source.loopEnd).toBe(undefined);
    expect(source.start).toHaveBeenCalledWith(0);
    // No synthesized music, ever (owner, 9 Dec).
    run(ctx, 1000);
    expect(ctx.oscillators).toHaveLength(0);
  });
  it("is quiet until a late recording arrives, then plays it, with no synthesized tune", async () => {
    const { net, ctx } = manager();
    run(ctx, 5000);
    expect(ctx.oscillators).toHaveLength(0);
    expect(playing(ctx)).toEqual([]);
    await net.finish("lobby");
    expect(playing(ctx)).toEqual(["lobby"]);
    expect(ctx.oscillators).toHaveLength(0);
  });
  it("plays a result once, a little late too, but not long after its moment", async () => {
    const { audio, net, ctx } = manager();
    await net.finish("lobby");
    audio.prepare(["victory"]);
    await net.finish("victory");
    audio.setTheme("victory");
    const victory = ctx.sources.find((s) => s.buffer?.theme === "victory")!;
    expect(victory.loop).toBe(false);
    expect(victory.start).toHaveBeenCalledWith(ctx.currentTime);
    // A second late: still its moment.
    audio.setTheme("draw");
    run(ctx, 1000);
    await net.finish("draw");
    expect(playing(ctx)).toContain("draw");
    // Long after: quiet, and never a synthesized jingle.
    audio.setTheme("defeat");
    run(ctx, 4000);
    await net.finish("defeat");
    expect(playing(ctx)).not.toContain("defeat");
    expect(ctx.oscillators).toHaveLength(0);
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
  it("stays quiet on a failed download and tries again next time", async () => {
    const { audio, net, ctx } = manager();
    await net.finish("lobby", false);
    run(ctx, 1000);
    expect(ctx.oscillators).toHaveLength(0);
    audio.setTheme("pvp");
    audio.setTheme("lobby");
    expect(net.fetched("lobby")).toBe(2);
    await net.finish("lobby");
    expect(playing(ctx)).toEqual(["lobby"]);
  });
  it("asks again a few seconds after a background's load fails", async () => {
    const { net, ctx } = manager();
    await net.finish("lobby", false);
    expect(net.fetched("lobby")).toBe(1);
    vi.advanceTimersByTime(3000);
    expect(net.fetched("lobby")).toBe(2);
    await net.finish("lobby");
    expect(playing(ctx)).toEqual(["lobby"]);
  });
  it("says when a match's music is decoded, so its loading screen can wait for it", async () => {
    const { audio, net } = manager();
    await net.finish("lobby");
    const match = ["pvp", "victory", "defeat", "draw"] as const;
    expect(audio.prepared(match)).toBe(false);
    audio.prepare(match);
    expect(audio.prepared(match)).toBe(false);
    for (const theme of ["pvp", "victory", "defeat"] as const)
      await net.finish(theme);
    // One still to come.
    expect(audio.prepared(match)).toBe(false);
    await net.finish("draw");
    expect(audio.prepared(match)).toBe(true);
  });
  it("doesn't wait for a recording that failed to download, and asks again next match", async () => {
    const { audio, net } = manager();
    await net.finish("lobby");
    const match = ["raid", "victory", "defeat", "draw"] as const;
    audio.prepare(match);
    await net.finish("raid", false);
    for (const theme of ["victory", "defeat", "draw"] as const)
      await net.finish(theme);
    // Not coming this time: the synthesized tune plays, nothing waits.
    expect(audio.prepared(match)).toBe(true);
    expect(net.fetched("raid")).toBe(1);
    // In the fight, nothing is fetched again (CI's browser can't decode
    // the files at all: every room in a fight would fetch them).
    audio.setTheme("raid");
    audio.prepare(match);
    vi.advanceTimersByTime(10_000);
    expect(net.fetched("raid")).toBe(1);
    // Back in the hub, the next room asks for it again, and then it is ready.
    audio.setTheme("lobby");
    audio.prepare(match);
    expect(net.fetched("raid")).toBe(2);
    await net.finish("raid");
    expect(audio.prepared(match)).toBe(true);
  });
  it("waits for no music with the music off, or after a decode failed", async () => {
    const off = manager();
    off.audio.set("music", 0);
    expect(off.audio.prepared(["pvp", "victory"])).toBe(true);
    decodable = false;
    const plain = manager();
    plain.audio.prepare(["pvp", "victory"]);
    await plain.net.finish("lobby");
    await plain.net.finish("pvp");
    await plain.net.finish("victory");
    expect(plain.audio.prepared(["pvp", "victory"])).toBe(true);
  });
  it("never turns the recordings off for good after a decode fails", async () => {
    decodable = false;
    const { audio, net, ctx } = manager();
    await net.finish("lobby");
    expect(playing(ctx)).toEqual([]);
    decodable = true;
    audio.setTheme("pvp");
    expect(net.fetched("pvp")).toBe(1);
    await net.finish("pvp");
    expect(playing(ctx)).toEqual(["pvp"]);
    expect(ctx.oscillators).toHaveLength(0);
  });
  it("decodes one song at a time", async () => {
    const { audio, net, ctx } = manager();
    let decoding = 0,
      most = 0;
    const done: (() => void)[] = [];
    ctx.decodeAudioData = (data, resolve) => {
      decoding++;
      most = Math.max(most, decoding);
      const theme = new TextDecoder().decode(data) as MusicTheme;
      done.push(() => {
        decoding--;
        resolve({ theme });
      });
      return undefined;
    };
    audio.prepare(matchMusic({} as Snapshot));
    for (const theme of ["lobby", "pvp", ...RESULTS] as const)
      await net.finish(theme);
    while (done.length) {
      done.shift()!();
      await flush();
    }
    expect(most).toBe(1);
    expect(audio.prepared(matchMusic({} as Snapshot))).toBe(true);
  });
  it("keeps the Lobby's, the endings and one battle track decoded", async () => {
    const { net, ctx } = manager();
    const library = new MusicLibrary(net.fetcher);
    for (const theme of ["lobby", "victory", "pvp", "raid"] as const) {
      const loading = library.load(ctx as unknown as BaseAudioContext, theme);
      await net.finish(theme);
      await loading;
    }
    expect(library.ready("lobby")).toBeTruthy();
    expect(library.ready("victory")).toBeTruthy();
    expect(library.ready("pvp")).toBe(undefined);
    expect(library.ready("raid")).toBeTruthy();
  });
  it("keeps the battle track asked for last, even when an earlier one decodes after it", async () => {
    const { net, ctx } = manager();
    const library = new MusicLibrary(net.fetcher);
    const c = ctx as unknown as BaseAudioContext;
    // The launch asks for a duel's; then a raid room asks for the raid's.
    const pvp = library.load(c, "pvp");
    const raid = library.load(c, "raid");
    await net.finish("raid");
    await raid;
    await net.finish("pvp");
    await pvp;
    expect(library.ready("raid")).toBeTruthy();
    expect(library.ready("pvp")).toBe(undefined);
    expect(library.settled("raid")).toBe(true);
  });
  it("leaves the line to the story while that is in front; a match's own song never waits", async () => {
    let leave = () => {};
    story.away = () => new Promise((done) => (leave = done));
    const { audio, net } = manager();
    await net.finish("lobby");
    for (const theme of warmOrder().slice(1))
      expect(net.fetched(theme), theme).toBe(0);
    audio.prepare(matchMusic({} as Snapshot));
    expect(net.fetched("pvp")).toBe(1);
    leave();
    await net.finish("pvp");
    for (const theme of warmOrder()) expect(net.fetched(theme), theme).toBe(1);
  });

  it("decodes the Lobby's song at launch, then a duel's and the endings, one at a time", async () => {
    const { audio, net, ctx } = manager();
    const order: string[] = [];
    const decode = ctx.decodeAudioData;
    ctx.decodeAudioData = (data, resolve, reject) => {
      order.push(new TextDecoder().decode(data));
      return decode(data, resolve, reject);
    };
    // Only the Lobby's is asked for until it is decoded.
    expect(net.fetched("lobby")).toBe(1);
    expect(net.fetched("pvp")).toBe(0);
    await net.finish("lobby");
    expect(playing(ctx)).toEqual(["lobby"]);
    for (const theme of warmOrder()) expect(net.fetched(theme), theme).toBe(1);
    // The raid's and the Spire's wait for their rooms.
    expect(net.fetched("raid")).toBe(0);
    expect(net.fetched("spire")).toBe(0);
    expect(audio.idle).toBe(false);
    for (const theme of warmOrder().slice(1)) await net.finish(theme);
    expect(order).toEqual(warmOrder());
    expect(audio.decoded().sort()).toEqual(warmOrder().sort());
    expect(audio.idle).toBe(true);
    // A duel then waits for nothing, and nothing is fetched again.
    expect(audio.prepared(matchMusic({} as Snapshot))).toBe(true);
    audio.prepare(matchMusic({} as Snapshot));
    for (const theme of warmOrder()) expect(net.fetched(theme), theme).toBe(1);
    // A raid room decodes its song, which takes the duel's place.
    const raid = matchMusic({ raid: {} } as unknown as Snapshot);
    expect(audio.prepared(raid)).toBe(false);
    audio.prepare(raid);
    await net.finish("raid");
    expect(audio.prepared(raid) && audio.idle).toBe(true);
    expect(audio.decoded()).not.toContain("pvp");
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
  it("starts a recorded background at full level, fades out the last theme, and brings a result in at once", async () => {
    const { audio, net, ctx } = manager();
    const ramps = () =>
      ctx.gains.flatMap((g) => g.gain.linearRampToValueAtTime.mock.calls);
    await net.finish("lobby");
    // The song's own soft intro brings it in (owner, 8 Dec): no fade-in.
    expect(ramps()).toEqual([]);
    expect(
      ctx.gains.some((g) =>
        g.gain.setValueAtTime.mock.calls.some(([v]) => v === 1),
      ),
    ).toBe(true);
    audio.prepare(["victory"]);
    await net.finish("victory");
    const lobbyBus = ctx.gains.find((g) =>
      g.gain.setValueAtTime.mock.calls.some(([v]) => v === 1),
    )!;
    audio.setTheme("victory");
    expect(ramps()).toEqual([[1, ctx.currentTime + 0.12]]);
    // What is left fades out rather than cutting.
    expect(lobbyBus.gain.setTargetAtTime).toHaveBeenCalledWith(
      0,
      ctx.currentTime,
      0.08,
    );
    // Back to the Lobby after the result: at full level again.
    audio.setTheme("lobby");
    expect(ramps()).toHaveLength(1);
  });
  it("plays PvP's songs in turns, one a match, and remembers whose turn it is", async () => {
    const saved = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => void saved.set(key, value),
    });
    const { audio, net, ctx } = manager();
    const duel = () => matchMusic({} as Snapshot)[0];
    for (const theme of warmOrder()) await net.finish(theme);
    audio.setTheme(duel());
    expect(playing(ctx)).toContain("pvp");
    // Dropping out mid-match and coming back: the same song.
    audio.setTheme("lobby");
    expect(duel()).toBe("pvp");
    audio.setTheme(duel());
    // The result: the match on screen keeps asking for its own song.
    audio.setTheme("victory");
    expect(duel()).toBe("pvp");
    expect(net.fetched("pvp-alt")).toBe(0);
    // Back in the hub: the next song, decoded before the next match.
    audio.setTheme("lobby");
    expect(duel()).toBe("pvp-alt");
    expect(net.fetched("pvp-alt")).toBe(1);
    await net.finish("pvp-alt");
    expect(audio.prepared([duel()])).toBe(true);
    expect(audio.decoded()).not.toContain("pvp");
    audio.setTheme(duel());
    expect(playing(ctx)).toContain("pvp-alt");
    // The next visit goes on from there.
    forgetTurns();
    expect(songOf("pvp")).toBe("pvp-alt");
    audio.setTheme("draw");
    audio.setTheme("lobby");
    expect(duel()).toBe("pvp-funk");
    // A raid doesn't use up a turn.
    audio.setTheme("raid");
    audio.setTheme("victory");
    audio.setTheme("lobby");
    expect(duel()).toBe("pvp-funk");
  });
  it("plays all four PvP songs before any comes round again, one decoded at a time", async () => {
    const { audio, net } = manager();
    for (const theme of warmOrder()) await net.finish(theme);
    const heard: string[] = [];
    for (let match = 0; match < 8; match++) {
      const song = matchMusic({} as Snapshot)[0];
      heard.push(song);
      expect(audio.prepared([song]), `match ${match}`).toBe(true);
      // The only battle song in memory.
      expect(audio.decoded().sort()).toEqual(
        ["lobby", song, ...RESULTS].sort(),
      );
      audio.setTheme(song);
      audio.setTheme("victory");
      audio.setTheme("lobby");
      await net.finish(songOf("pvp"));
    }
    const round = ["pvp", "pvp-alt", "pvp-funk", "pvp-hero"];
    expect(heard).toEqual([...round, ...round]);
  });
  it("takes turns in raids and in the Spire, one song a fight or a climb, each place on its own", async () => {
    const { audio, net } = manager();
    for (const theme of warmOrder()) await net.finish(theme);
    const raid = { raid: {} } as unknown as Snapshot;
    const spire = { raid: { spire: {} } } as unknown as Snapshot;
    for (const [room, round] of [
      [raid, ["raid", "raid-charge"]],
      [spire, ["spire", "spire-climb"]],
    ] as const) {
      const heard: string[] = [];
      for (let fight = 0; fight < 4; fight++) {
        const song = matchMusic(room)[0];
        heard.push(song);
        audio.prepare([song]);
        await net.finish(song);
        audio.setTheme(song);
        // A climb's next floor, and the result, still ask for this one.
        expect(matchMusic(room)[0]).toBe(song);
        audio.setTheme("victory");
        expect(matchMusic(room)[0]).toBe(song);
        expect(audio.decoded().sort()).toEqual(
          [songOf("lobby"), song, ...RESULTS].sort(),
        );
        audio.setTheme(songOf("lobby"));
      }
      expect(heard).toEqual([...round, ...round]);
    }
    // PvP's turn is its own.
    expect(songOf("pvp")).toBe("pvp");
  });
  it("plays one Lobby song a visit, whatever is played in it, and the other the next", async () => {
    const saved = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => saved.get(key) ?? null,
      setItem: (key: string, value: string) => void saved.set(key, value),
    });
    for (const [song, other] of [
      ["lobby", "lobby-stroll"],
      ["lobby-stroll", "lobby"],
      ["lobby", "lobby-stroll"],
    ] as const) {
      forgetTurns();
      const { audio, net } = manager();
      expect(songOf("lobby")).toBe(song);
      for (const theme of warmOrder()) await net.finish(theme);
      // After a match, and after a result opened straight from the hub.
      for (const theme of [matchMusic({} as Snapshot)[0], "victory", "draw"]) {
        audio.setTheme(theme as MusicTheme);
        audio.setTheme(songOf("lobby"));
        expect(songOf("lobby")).toBe(song);
      }
      expect(net.fetched(song)).toBe(1);
      expect(net.fetched(other)).toBe(0);
    }
  });
  it("carries on from the turn a device saved, and starts the round again from a song it doesn't know", () => {
    const saved = (song: string | null) => {
      vi.stubGlobal("localStorage", {
        getItem: (key: string) => (key === "arena-pvp-song" ? song : null),
        setItem: vi.fn(),
      });
      forgetTurns();
      return songOf("pvp");
    };
    // What the two-song builds saved.
    expect(saved("pvp")).toBe("pvp");
    expect(saved("pvp-alt")).toBe("pvp-alt");
    expect(saved("pvp-hero")).toBe("pvp-hero");
    // A newer build's fifth song, junk, or nothing.
    for (const song of ["pvp-fifth", "", null]) expect(saved(song)).toBe("pvp");
  });
  it("decodes at the context's own rate where the 32 kHz decode fails", async () => {
    vi.stubGlobal(
      "OfflineAudioContext",
      class extends FakeContext {
        decodeAudioData = (
          _data: ArrayBuffer,
          _resolve: (buffer: unknown) => void,
          reject: (error: Error) => void,
        ) => {
          reject(new Error("Not at this rate"));
          return undefined;
        };
      },
    );
    const { net } = manager();
    const ctx = contexts.find((c) => c.constructor === FakeContext)!;
    await net.finish("lobby");
    expect(playing(ctx)).toEqual(["lobby"]);
  });
  it("decodes at 32 kHz where the browser can, to keep memory down", async () => {
    const rates: number[] = [];
    vi.stubGlobal(
      "OfflineAudioContext",
      class extends FakeContext {
        constructor(_channels: number, _length: number, rate: number) {
          super();
          rates.push(rate);
        }
      },
    );
    const { net, ctx } = manager();
    await net.finish("lobby");
    expect(rates).toEqual([32000]);
    expect(playing(ctx)).toEqual(["lobby"]);
  });
});

describe("reading a song's response", () => {
  const response = (status: number, bytes: number) =>
    ({
      ok: status >= 200 && status < 300,
      status,
      arrayBuffer: async () => new ArrayBuffer(bytes),
    }) as unknown as Response;
  it("takes a status-0 answer with bytes: the iOS app's own files (Capacitor serves audio without an HTTP status)", async () => {
    const { readSong } = await import("../../apps/client/src/music-files");
    expect((await readSong(response(0, 3000))).byteLength).toBe(3000);
    expect((await readSong(response(200, 3000))).byteLength).toBe(3000);
  });
  it("fails on an HTTP error or an empty answer", async () => {
    const { readSong } = await import("../../apps/client/src/music-files");
    await expect(readSong(response(404, 10))).rejects.toThrow("404");
    await expect(readSong(response(0, 0))).rejects.toThrow("no bytes");
    await expect(readSong(response(200, 0))).rejects.toThrow("no bytes");
  });
});
