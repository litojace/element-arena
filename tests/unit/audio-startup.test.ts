import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AudioManager } from "../../apps/client/src/audio";
import { MusicLibrary } from "../../apps/client/src/music-files";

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
    resolve({ theme: new TextDecoder().decode(data) });
    return undefined;
  };
}
/** No recordings: the music stays quiet (there is no other music). */
function quiet() {
  const audio = new AudioManager();
  audio.tracks = new MusicLibrary(null);
  return audio;
}
/** Recordings that download at once; the bytes name their file. */
function recorded() {
  const audio = new AudioManager();
  audio.tracks = new MusicLibrary(
    async (url) => new TextEncoder().encode(url).buffer as ArrayBuffer,
  );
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
  const old = contexts[0].gains[1];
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
