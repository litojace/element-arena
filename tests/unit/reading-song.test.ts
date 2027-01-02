// The music a story comic is read to (music/reading-song.ts) on a stand-in
// audio context: it keeps its place, follows the game onto a fresh context,
// and leaves nothing behind.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { UNDER, dipAt } from "../../apps/client/src/music/give-way";
import {
  ReadingSong,
  type ReadingTrack,
} from "../../apps/client/src/music/reading-song";

const TRACK: ReadingTrack = {
  url: "chapter-1.m4a",
  gain: 0.1,
  loop: { from: 0.5, to: 160.5 },
  rate: 16000,
};
class Param {
  value = 1;
  to?: number;
  setTargetAtTime(to: number) {
    this.to = to;
  }
  cancelScheduledValues() {}
}
class Node {
  gain = new Param();
  loop = false;
  loopStart = 0;
  loopEnd = 0;
  starts: [at: number, from: number][] = [];
  stops: number[] = [];
  links: unknown[] = [];
  onended?: () => void;
  constructor(readonly context: Context) {}
  connect(to: unknown) {
    this.links.push(to);
    return to;
  }
  disconnect(from?: unknown) {
    this.links = from ? this.links.filter((n) => n !== from) : [];
  }
  start(at: number, from: number) {
    this.starts.push([at, from]);
  }
  stop(at: number) {
    this.stops.push(at);
  }
}
class Context {
  currentTime = 0;
  sampleRate = 48000;
  sources: Node[] = [];
  gains: Node[] = [];
  createGain() {
    this.gains.push(new Node(this));
    return this.gains.at(-1)!;
  }
  createBufferSource() {
    this.sources.push(new Node(this));
    return this.sources.at(-1)!;
  }
  createWaveShaper = () => new Node(this);
  createIIRFilter = () => new Node(this);
}

let ctx: Context;
let heard: boolean;
let place: Node | undefined;
const hold = vi.fn();
const load = vi.fn(
  async (_: BaseAudioContext, __: ReadingTrack, _signal: AbortSignal) =>
    ({}) as AudioBuffer,
);
const song = () =>
  new ReadingSong(
    () => ctx as never,
    () => (heard ? (new Node(ctx) as never) : undefined),
    () => place as never,
    hold,
    load,
  );
/** What plays on `context`: where in its loop each start was. */
const startsOn = (context: Context) => context.sources.map((s) => s.starts[0]);
beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  ctx = new Context();
  heard = true;
  place = undefined;
});
afterEach(() => void vi.useRealTimers());

it("loops inside its file, in from nothing, and holds the scene's song", async () => {
  await song().play(TRACK);
  const [source] = ctx.sources;
  expect(source).toMatchObject({ loop: true, loopStart: 0.5, loopEnd: 160.5 });
  expect(source.starts).toEqual([[0, 0.5]]);
  const [rise] = ctx.gains;
  expect([rise.gain.value, rise.gain.to]).toEqual([0, TRACK.gain]);
  expect(hold.mock.calls).toEqual([[true]]);
});

it("goes on from where the last comic left it, round its loop", async () => {
  const music = song();
  await music.play(TRACK);
  ctx.currentTime = 100;
  music.leave();
  ctx.currentTime = 300;
  await music.play(TRACK);
  expect(ctx.sources[1].starts).toEqual([[300, 100.5]]);
  ctx.currentTime = 370;
  music.leave();
  await music.play(TRACK);
  // (170 s of a piece of 160.)
  expect(ctx.sources[2].starts).toEqual([[370, 10.5]]);
});

it("leaves: gone within a second, its song's room given back, nothing kept", async () => {
  const music = song();
  await music.play(TRACK);
  ctx.currentTime = 10;
  music.leave();
  expect(ctx.gains[0].gain.to).toBe(0);
  expect(ctx.sources[0].stops).toEqual([11.5]);
  expect(hold).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(1000);
  expect(hold.mock.lastCall).toEqual([false]);
  expect(vi.getTimerCount()).toBe(0);
  // (Let go: the next comic has it read again.)
  await music.play(TRACK);
  expect(load).toHaveBeenCalledTimes(2);
});

it("the next comic's music holds the scene's song before it is back", async () => {
  const music = song();
  await music.play(TRACK);
  music.leave();
  await music.play(TRACK);
  vi.advanceTimersByTime(5000);
  expect(hold.mock.lastCall).toEqual([true]);
});

it("a comic closed before its music came: the download stops, nothing plays", async () => {
  const music = song();
  let arrive!: (b: AudioBuffer) => void;
  load.mockImplementationOnce(() => new Promise((go) => (arrive = go)));
  const played = music.play(TRACK);
  music.leave();
  expect(load.mock.lastCall![2].aborted).toBe(true);
  arrive({} as AudioBuffer);
  await played;
  vi.advanceTimersByTime(5000);
  expect(ctx.sources).toEqual([]);
  expect(hold).not.toHaveBeenCalled();
});

it("isn't fetched while no music can be heard, and comes when it can", async () => {
  heard = false;
  const music = song();
  await music.play(TRACK);
  vi.advanceTimersByTime(2000);
  expect(load).not.toHaveBeenCalled();
  heard = true;
  await vi.advanceTimersByTimeAsync(300);
  expect(startsOn(ctx)).toEqual([[0, 0.5]]);
});

it("one that failed is asked for again by the next comic, not before", async () => {
  const warned = vi.spyOn(console, "warn").mockImplementation(() => {});
  load.mockRejectedValueOnce(new Error("offline"));
  const music = song();
  await music.play(TRACK);
  await vi.advanceTimersByTimeAsync(5000);
  expect(load).toHaveBeenCalledTimes(1);
  expect(warned.mock.lastCall![0]).toContain(TRACK.url);
  music.leave();
  await music.play(TRACK);
  expect(ctx.sources).toHaveLength(1);
});

it("goes on where it was on a fresh audio context, at the page's level", async () => {
  const music = song();
  await music.play(TRACK);
  music.level(0.06, 0.4);
  ctx.currentTime = 42;
  const old = ctx;
  ctx = new Context();
  vi.advanceTimersByTime(300);
  expect(old.sources).toHaveLength(1);
  expect(startsOn(ctx)).toEqual([[0, 42.5]]);
  expect(ctx.gains[1].gain.value).toBe(0.06);
});

it("listens to the page's place from when it has one, and lets it go", async () => {
  const music = song();
  await music.play(TRACK);
  place = new Node(ctx);
  vi.advanceTimersByTime(1000);
  expect(place.links).toHaveLength(1);
  music.leave();
  ctx.sources[0].onended!();
  expect(place.links).toEqual([]);
});

it("is 6 dB down under a place that sounds, and not at all under one at rest", () => {
  expect(dipAt(0)).toBe(0);
  expect(dipAt(0.0015)).toBe(0);
  expect(1 - dipAt(0.01)).toBe(UNDER);
  for (let size = 0; size < 0.02; size += 0.0001)
    expect(dipAt(size + 0.0001)).toBeGreaterThanOrEqual(dipAt(size));
});
