import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CHARACTERS } from "@arena/shared";
import {
  AudioManager,
  MUSIC_DEFAULT,
  musicLevel,
} from "../../apps/client/src/audio";
import type { Lane } from "../../apps/client/src/game-audio/mix-bus";

/** A Web Audio stand-in that counts what each sound started. */
const parameter = () => ({
  value: 1,
  setValueAtTime: vi.fn(),
  setTargetAtTime: vi.fn(),
  linearRampToValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
  cancelScheduledValues: vi.fn(),
});
let started: { onended: (() => void) | null }[];
/** Every node something was connected to. */
let connectedTo: unknown[];
const node = () => {
  const n = {
    gain: parameter(),
    frequency: parameter(),
    detune: parameter(),
    delayTime: parameter(),
    pan: parameter(),
    Q: parameter(),
    connect: vi.fn((target: unknown) => {
      connectedTo.push(target);
      return target;
    }),
    disconnect: vi.fn(),
    start: vi.fn(() => started.push(n)),
    stop: vi.fn(),
    type: "sine",
    onended: null as (() => void) | null,
  };
  return n;
};
class FakeAudioContext {
  state = "running";
  currentTime = 0;
  sampleRate = 100;
  destination = {};
  resume = vi.fn(async () => {});
  createGain = node;
  createOscillator = node;
  createBiquadFilter = node;
  createDelay = node;
  createStereoPanner = node;
  createBufferSource = node;
  createBuffer = () => ({
    duration: 1,
    getChannelData: () => new Float32Array(100),
  });
}
let page: EventTarget & { hidden: boolean };
beforeEach(() => {
  vi.useFakeTimers();
  started = [];
  connectedTo = [];
  page = Object.assign(new EventTarget(), { hidden: false });
  vi.stubGlobal("document", page);
  vi.stubGlobal("window", new EventTarget());
  vi.stubGlobal("AudioContext", FakeAudioContext);
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn() });
});
afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
/** A started manager, with music off so only effects start sources. */
function manager() {
  const audio = new AudioManager();
  audio.music = 0;
  audio.start();
  started.length = 0;
  return audio;
}
const ability = CHARACTERS.cindrake.skills[1].id;

it("plays a cast once per gap, however many times it is asked", () => {
  const audio = manager();
  audio.cast(ability, "me");
  const one = started.length;
  expect(one).toBeGreaterThan(0);
  audio.cast(ability, "me");
  expect(started.length).toBe(one);
  (audio.context as unknown as FakeAudioContext).currentTime = 0.2;
  audio.cast(ability, "me");
  expect(started.length).toBe(one * 2);
});

it("stays silent with effects muted or the app hidden", () => {
  const audio = manager();
  audio.set("effects", 0);
  audio.cue("dash");
  expect(started).toHaveLength(0);
  audio.set("effects", 0.5);
  page.hidden = true;
  audio.cue("dash");
  expect(started).toHaveLength(0);
  page.hidden = false;
  audio.cue("dash");
  expect(started.length).toBeGreaterThan(0);
});

it("lets other players' sounds give way when many play at once", () => {
  const audio = manager();
  const cast = (owner: string) =>
    audio.event(
      {
        id: 1,
        kind: "cast",
        x: 800,
        y: 450,
        color: 0,
        owner,
        abilityId: ability,
      },
      { me: "me" },
    );
  for (let i = 0; i < 30; i++) cast(`rival${i}`);
  const others = started.length;
  // Others stop well before the cap on yours.
  for (let i = 0; i < 30; i++) cast(`rival-late${i}`);
  expect(started.length).toBe(others);
  audio.cue("ult-ready");
  expect(started.length).toBeGreaterThan(others);
  // As sounds end, room comes back.
  for (const s of [...started]) s.onended?.();
  const before = started.length;
  cast("rival-after");
  expect(started.length).toBeGreaterThan(before);
});

it("ticks each second of the countdown once, then calls the fight", () => {
  const audio = manager();
  const ctx = audio.context as unknown as FakeAudioContext;
  const counts: number[] = [];
  for (const [phase, remaining] of [
    ["countdown", 2.9],
    ["countdown", 2.5],
    ["countdown", 1.9],
    ["countdown", 0.9],
    ["countdown", 0.2],
    ["playing", 60],
    ["playing", 59],
  ] as const) {
    ctx.currentTime += 0.5;
    const before = started.length;
    audio.countdown(phase, remaining);
    counts.push(started.length - before > 0 ? 1 : 0);
  }
  expect(counts).toEqual([1, 0, 1, 1, 0, 1, 0]);
});

it("starts at the louder defaults for a player who never moved the sliders", () => {
  const audio = new AudioManager();
  // 50% music (its square, a quarter's level; 8 Dec) and 60% effects for
  // a player who never moved the sliders (they were 12% and 30%, too
  // quiet on a phone; then 35% music, played straight, too loud).
  expect(audio.music).toBe(0.5);
  expect(audio.effects).toBe(0.6);
});

it("plays raid boss cues through the effects bus, so its limiter guards them", () => {
  const audio = manager();
  type Lanes = { lane(name: Lane): ReturnType<typeof node> };
  const inside = audio as unknown as { effectsBus(): Lanes; sfxBus: unknown };
  const mix = inside.effectsBus();
  // A warning is never held down; the rest gives way to one.
  for (const [cue, lane] of [
    ["roar", "alerts"],
    ["slam", "small"],
  ] as const) {
    started.length = 0;
    connectedTo.length = 0;
    audio.playRaid(cue);
    expect(started.length).toBeGreaterThan(0);
    // The cue's last nodes connect to its lane, and that to the effects bus.
    expect(connectedTo).toContain(mix.lane(lane));
    expect(mix.lane(lane).connect).toHaveBeenCalledWith(inside.sfxBus);
    expect(connectedTo).not.toContain(audio.context!.destination);
  }
});

it("plays the Music slider as its square, so its low end is really quiet", () => {
  // 0 and 100% mean what they did; 50% is a quarter, 10% a hundredth.
  expect(musicLevel(0)).toBe(0);
  expect(musicLevel(1)).toBe(1);
  expect(musicLevel(0.5)).toBeCloseTo(0.25);
  expect(20 * Math.log10(musicLevel(0.3))).toBeLessThan(-20);
  expect(20 * Math.log10(musicLevel(MUSIC_DEFAULT) / 0.35)).toBeCloseTo(
    -2.9,
    1,
  );
});

it("plays a call at its own pitch, and falls silent where it is cut", () => {
  const audio = manager();
  const tone = {
    recipe: {
      layers: [
        { tone: "sine" as const, from: 400, to: 400, length: 1, level: 0.2 },
      ],
    },
    key: "test:tone",
    gap: 0,
    volume: 1,
    pan: 0,
    priority: 2 as const,
    vary: false,
  };
  const pitches = () =>
    started.map(
      (s) =>
        (s as unknown as { frequency: ReturnType<typeof parameter> }).frequency
          .setValueAtTime.mock.calls[0]?.[0],
    );
  audio.sfx(tone);
  audio.sfx({ ...tone, pitch: 1.5 });
  expect(pitches()).toEqual([400, 600]);
  // Cut: a gate between the sound and the bus closes, after the cut only.
  const gates = () =>
    connectedTo.filter((n) =>
      (
        n as { gain?: ReturnType<typeof parameter> }
      ).gain?.linearRampToValueAtTime.mock.calls.some(([v]) => v === 0),
    ) as { gain: ReturnType<typeof parameter> }[];
  expect(gates()).toHaveLength(0);
  audio.sfx({ ...tone, cut: 0.4 });
  expect(gates()).toHaveLength(1);
  expect(gates()[0].gain.setValueAtTime).toHaveBeenCalledWith(1, 0.4);
  // Or dies away from there, over as long as the call says.
  audio.sfx({ ...tone, cut: 0.4, cutFade: 0.5 });
  const ends = gates().map(
    (g) => g.gain.linearRampToValueAtTime.mock.calls.at(-1)![1],
  );
  expect(ends[0]).toBeCloseTo(0.45);
  expect(ends[1]).toBeCloseTo(0.9);
});
