// The story's own music (music/tune-player.ts; owner, 31 Dec: "nếu thêm nhạc
// nền vào mà bị cắt lẹ quá thì cũng như ko"): it goes on, a mood changes at a
// bar line, and only a written silence or the way out stops it.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { statSync } from "node:fs";
import {
  CHAPTER_TUNES,
  TUNE_PARTS,
} from "../../apps/client/src/music/chapter-tunes";
import type { TuneBuffers } from "../../apps/client/src/music/tune-library";
import {
  CROSS_S,
  END_S,
  HUSH_S,
  TunePlayer,
} from "../../apps/client/src/music/tune-player";

/** Bars of 2 s: 32 of them. */
const BAR = 2;
const { calm, trouble } = CHAPTER_TUNES.one.parts;

class Param {
  value = 1;
  ramps: { to: number; from: number; until: number }[] = [];
  private from = 0;
  cancelScheduledValues() {}
  setValueAtTime(_: number, at: number) {
    this.from = at;
  }
  setTargetAtTime(to: number) {
    this.value = to;
  }
  linearRampToValueAtTime(to: number, until: number) {
    this.ramps.push({ to, from: this.from, until });
    this.value = to;
  }
}
class Context {
  currentTime = 0;
  sources: {
    buffer: unknown;
    loop: boolean;
    started?: number;
    stopped?: number;
    level: () => Param;
  }[] = [];
  createGain() {
    const node = {
      gain: new Param(),
      connect: (to: unknown) => to,
      disconnect() {},
    };
    return node;
  }
  createBufferSource() {
    let gain: { gain: Param };
    const source = {
      buffer: undefined as unknown,
      loop: false,
      started: undefined as number | undefined,
      stopped: undefined as number | undefined,
      onended: null,
      level: () => gain.gain,
      connect: (to: { gain: Param }) => (gain = to),
      start: (at: number) => void (source.started = at),
      stop: (at: number) => void (source.stopped = at),
    };
    this.sources.push(source);
    return source;
  }
}

function player({ had = true, late = false } = {}) {
  const buffers = {
    calm: { duration: 32 * BAR, name: "calm" },
    trouble: { duration: 32 * BAR, name: "trouble" },
  } as unknown as TuneBuffers;
  const state = {
    ctx: new Context(),
    ready: !late,
    held: [] as boolean[],
    dropped: 0,
  };
  const tune = new TunePlayer({
    on: () => ({ ctx: state.ctx, bus: {} }) as never,
    load: async () => had,
    ready: () => (state.ready ? buffers : undefined),
    drop: () => void state.dropped++,
    hold: (held) => void state.held.push(held),
  });
  return { tune, state };
}

describe("the story's tune", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("starts both parts together, looping, calm heard and trouble not", () => {
    const { tune, state } = player();
    tune.play("one", "calm");
    expect(state.held).toEqual([true]);
    const [a, b] = state.ctx.sources;
    expect([a.started, b.started]).toEqual([0, 0]);
    expect([a.loop, b.loop]).toEqual([true, true]);
    expect(a.level().value).toBe(calm.gain);
    expect(b.level().value).toBe(0);
    // Asked again (the map redraws, a comic opens): it goes on.
    tune.play("one", "calm");
    tune.mood("calm");
    vi.advanceTimersByTime(5000);
    expect(state.ctx.sources).toHaveLength(2);
  });
  it("changes mood at the next bar line, and never starts again for it", () => {
    const { tune, state } = player();
    tune.play("one", "calm");
    state.ctx.currentTime = 5.5;
    tune.mood("trouble");
    const [a, b] = state.ctx.sources;
    expect(a.level().ramps).toEqual([{ to: 0, from: 6, until: 6 + CROSS_S }]);
    expect(b.level().ramps).toEqual([
      { to: trouble.gain, from: 6, until: 6 + CROSS_S },
    ]);
    expect(state.ctx.sources).toHaveLength(2);
    expect(a.stopped).toBeUndefined();
  });
  it("fades for a silence, and comes back from its first bar", () => {
    const { tune, state } = player();
    tune.play("one", "calm");
    state.ctx.currentTime = 10;
    tune.mood("silent");
    const [a] = state.ctx.sources;
    expect(a.stopped).toBeGreaterThanOrEqual(10 + HUSH_S);
    vi.advanceTimersByTime(3000);
    expect(state.ctx.sources).toHaveLength(2);
    state.ctx.currentTime = 13;
    tune.mood("calm");
    expect(state.ctx.sources).toHaveLength(4);
    expect(state.ctx.sources[2].started).toBe(13);
    // The scene's own song never came back in between.
    expect(state.held).toEqual([true]);
  });
  it("never sounds before a comic that opens in silence", () => {
    // Started calm and hushed at once, it was heard for half a second.
    const { tune, state } = player();
    tune.play("one", "silent");
    vi.advanceTimersByTime(3000);
    expect(state.ctx.sources).toHaveLength(0);
    tune.mood("calm");
    expect(state.ctx.sources).toHaveLength(2);
  });
  it("comes in as soon as its recording does, when that is late", async () => {
    const { tune, state } = player({ late: true });
    tune.play("one", "calm");
    await vi.advanceTimersByTimeAsync(1000);
    expect(state.ctx.sources).toHaveLength(0);
    state.ready = true;
    await vi.advanceTimersByTimeAsync(300);
    expect(state.ctx.sources).toHaveLength(2);
  });
  it("plays on a fresh context when the old one died", () => {
    const { tune, state } = player();
    tune.play("one", "calm");
    tune.mood("trouble");
    state.ctx = new Context();
    vi.advanceTimersByTime(300);
    const [a, b] = state.ctx.sources;
    expect(a.level().value).toBe(0);
    expect(b.level().value).toBe(trouble.gain);
  });
  it("gives the scene its song back when its recording can't be had", async () => {
    const { tune, state } = player({ had: false, late: true });
    tune.play("one", "calm");
    await vi.advanceTimersByTimeAsync(0);
    expect(state.held).toEqual([true, false]);
    expect(tune.tune).toBeUndefined();
  });
  it("ends in a fade, and lets its recordings go; quietly for a fight", () => {
    for (const quiet of [false, true]) {
      const { tune, state } = player();
      tune.play("one", "calm");
      state.ctx.currentTime = 4;
      tune.end(quiet);
      expect(state.ctx.sources[0].stopped).toBeGreaterThanOrEqual(4 + END_S);
      expect(state.dropped).toBe(1);
      expect(state.held).toEqual(quiet ? [true] : [true, false]);
      vi.advanceTimersByTime(3000);
      expect(state.ctx.sources).toHaveLength(2);
    }
  });
});

it("a chapter's tune is under 2 MB, both parts", () => {
  for (const [id, { parts }] of Object.entries(CHAPTER_TUNES)) {
    const bytes = TUNE_PARTS.map(
      (p) => statSync(`apps/client/src/music/tune-${id}-${p}.m4a`).size,
    );
    expect(bytes[0] + bytes[1], id).toBeLessThan(2_000_000);
    for (const p of TUNE_PARTS) expect(parts[p].gain, id).toBeGreaterThan(0);
  }
});
