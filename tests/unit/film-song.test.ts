// The song of the story's film (music/film-song.ts) on a stand-in audio
// context: it starts where the film is, goes on untouched, and catches up
// only where it was held up.
import { beforeEach, expect, it, vi } from "vitest";
import { FilmSong } from "../../apps/client/src/music/film-song";

const TRACK = { url: "a-song.m4a", gain: 0.2 };

class Param {
  ramps: [string, number, number][] = [];
  setValueAtTime(to: number, at: number) {
    this.ramps.push(["jump", to, at]);
  }
  linearRampToValueAtTime(to: number, at: number) {
    this.ramps.push(["line", to, at]);
  }
  setTargetAtTime(to: number, at: number) {
    this.ramps.push(["curve", to, at]);
  }
  cancelScheduledValues() {}
}
class Node {
  gain = new Param();
  starts: [at: number, from: number][] = [];
  stops: number[] = [];
  connect = (to: Node) => to;
  disconnect() {}
  start(at: number, from: number) {
    this.starts.push([at, from]);
  }
  stop(at: number) {
    this.stops.push(at);
  }
}
class Context {
  currentTime = 0;
  sources: Node[] = [];
  gains: Node[] = [];
  createGain() {
    this.gains.push(new Node());
    return this.gains.at(-1)!;
  }
  createBufferSource() {
    this.sources.push(new Node());
    return this.sources.at(-1)!;
  }
}

let ctx: Context | undefined;
let heard: boolean;
const load = vi.fn(async () => ({ duration: 42 }) as AudioBuffer);
const song = () =>
  new FilmSong(
    () => ctx as unknown as BaseAudioContext,
    () => (heard ? (new Node() as unknown as AudioNode) : undefined),
    load,
  );
beforeEach(() => {
  ctx = new Context();
  heard = true;
  load.mockClear();
});

it("plays once from the top, and each picture finds it where it should be", async () => {
  const music = song();
  await music.prepare(TRACK);
  ctx!.currentTime = 100;
  music.follow(0);
  for (const [clock, at] of [
    [106.02, 6],
    [109.99, 10],
    [136.05, 36],
  ]) {
    ctx!.currentTime = clock;
    music.follow(at);
  }
  expect(ctx!.sources.map(({ starts }) => starts)).toEqual([[[100, 0]]]);
  // It comes in and goes at its own level, never at a click.
  const [jump, line] = ctx!.gains[0].gain.ramps;
  expect(jump).toEqual(["jump", 0, 100]);
  expect(line.slice(0, 2)).toEqual(["line", TRACK.gain]);
  expect(line[2]).toBeGreaterThan(100);
});

it("joins the film where it is after the game was away", async () => {
  const music = song();
  await music.prepare(TRACK);
  music.follow(0);
  // (Its context slept for 4 s of the film.)
  ctx!.currentTime = 6;
  music.follow(10);
  expect(ctx!.sources).toHaveLength(2);
  expect(ctx!.sources[0].stops[0]).toBeGreaterThan(6);
  expect(ctx!.sources[1].starts).toEqual([[6, 10]]);
});

it("comes in late where the first tap, or its download, was", async () => {
  const music = song();
  const context = ctx;
  ctx = undefined;
  await music.prepare(TRACK);
  music.follow(0);
  expect(load).not.toHaveBeenCalled();
  ctx = context;
  music.follow(6);
  await vi.waitFor(() => expect(load).toHaveBeenCalledOnce());
  await Promise.resolve();
  ctx!.currentTime = 9;
  await vi.waitFor(() => {
    music.follow(10);
    expect(ctx!.sources.map(({ starts }) => starts)).toEqual([[[9, 10]]]);
  });
});

it("is silent with the music off, and once it has been let go", async () => {
  const music = song();
  await music.prepare(TRACK);
  heard = false;
  music.follow(0);
  expect(ctx!.sources).toHaveLength(0);
  heard = true;
  music.follow(4);
  music.fade(0.8);
  expect(ctx!.gains[0].gain.ramps.at(-1)).toEqual(["curve", 0, 0]);
  expect(ctx!.sources[0].stops).toHaveLength(1);
  music.release();
  music.follow(5);
  expect(ctx!.sources).toHaveLength(1);
});

it("lets the film play on without a song that doesn't load", async () => {
  const told = vi.spyOn(console, "warn").mockImplementation(() => {});
  load.mockRejectedValueOnce(new Error("HTTP 404"));
  const music = song();
  await music.prepare(TRACK);
  expect(told.mock.calls[0][0]).toContain(TRACK.url);
  told.mockRestore();
});
