// The one line for all that is downloaded ahead (art/ahead-line.ts): what
// the player has open comes first, then what they can reach soonest.
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Snapshot } from "@arena/shared";
import { setState } from "../../apps/client/src/app/app-state";
import {
  ahead,
  AHEAD_AT_ONCE,
  downloadAhead,
  LONGEST_HOLD_MS,
  LOOK_AGAIN_MS,
  playerWaitsFor,
  type AheadOf,
} from "../../apps/client/src/art/ahead-line";

/** What has started, in order, and how to end each. */
let started: string[], ends: (() => void)[];
/** The pictures on the screen. */
let images: ReturnType<typeof picture>[];
/** A page of the story is up. */
let comic: boolean;
const picture = (top = 0) => ({
  complete: false,
  src: "poster.webp",
  currentSrc: "poster.webp",
  getBoundingClientRect: () => ({
    width: 100,
    left: 0,
    right: 100,
    top,
    bottom: top + 150,
  }),
});
const run = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
const ask = (of: AheadOf, name: string, signal?: AbortSignal) =>
  ahead(
    of,
    () => {
      started.push(name);
      return new Promise<void>((end) => ends.push(end));
    },
    signal,
  );
const many = (of: AheadOf, n: number) => {
  for (let i = 0; i < n; i++) void ask(of, `${of} ${i}`);
};
const endAll = async () => {
  while (ends.length) {
    ends.splice(0).forEach((end) => end());
    await run();
  }
};

beforeEach(() => {
  vi.useFakeTimers();
  started = [];
  ends = [];
  images = [];
  comic = false;
  vi.stubGlobal("innerWidth", 844);
  vi.stubGlobal("innerHeight", 390);
  vi.stubGlobal("document", {
    get images() {
      return images;
    },
    querySelector: (selector: string) =>
      comic && selector.includes(".story-comic") ? {} : null,
  });
});
afterEach(async () => {
  images = [];
  comic = false;
  setState(undefined);
  await run(LOOK_AGAIN_MS);
  await endAll();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("keeps only a few on their way", async () => {
  many("plaza", AHEAD_AT_ONCE * 2 + 1);
  await run();
  expect(started).toHaveLength(AHEAD_AT_ONCE);
  ends.shift()!();
  await run();
  expect(started).toHaveLength(AHEAD_AT_ONCE + 1);
});

it("starts nothing while the screen's own pictures come, then goes on", async () => {
  many("plaza", AHEAD_AT_ONCE + 5);
  await run();
  const poster = picture();
  images = [poster];
  ends.splice(0).forEach((end) => end());
  await run(5_000);
  expect(started).toHaveLength(AHEAD_AT_ONCE);
  poster.complete = true;
  await run(LOOK_AGAIN_MS);
  expect(started).toHaveLength(AHEAD_AT_ONCE + 5);
});

it("isn't held by a lazy picture out of sight, nor for good by one that never comes", async () => {
  images = [picture(2_000)];
  many("plaza", 1);
  await run();
  expect(started).toHaveLength(1);
  images = [picture()];
  many("plaza", 1);
  await run(LONGEST_HOLD_MS - LOOK_AGAIN_MS);
  expect(started).toHaveLength(1);
  await run(LOOK_AGAIN_MS * 3);
  expect(started).toHaveLength(2);
});

it("waits for what a screen loads before it shows, come or failed", async () => {
  for (const settle of ["resolve", "reject"] as const) {
    started = [];
    const load = Promise.withResolvers<void>();
    playerWaitsFor(load.promise).catch(() => undefined);
    many("courts", 1);
    await run(1_000);
    expect(started, settle).toEqual([]);
    load[settle]();
    await run(LOOK_AGAIN_MS);
    expect(started, settle).toHaveLength(1);
  }
});

it("behind the story, starts only the ground of a room they are in", async () => {
  comic = true;
  many("plaza", 1);
  void ask("raid room", "its ground");
  await run(5_000);
  expect(started).toEqual(["its ground"]);
  comic = false;
  await run(LOOK_AGAIN_MS);
  expect(started).toEqual(["its ground", "plaza 0"]);
});

it("starts nothing in a match", async () => {
  setState({ phase: "playing" } as Snapshot);
  many("plaza", 1);
  await run(5_000);
  expect(started).toEqual([]);
  setState(undefined);
  await run();
  expect(started).toHaveLength(1);
});

it("lets what a player reaches first pass the rest", async () => {
  many("plaza", AHEAD_AT_ONCE);
  await run();
  void ask("courts", "a court");
  void ask("plaza", "a tree");
  void ask("raids", "a poster");
  started = [];
  ends.splice(0).forEach((end) => end());
  await run();
  expect(started).toEqual(["a poster", "a tree", "a court"]);
});

it("skips what was called off while it waited", async () => {
  const off = new AbortController();
  many("plaza", AHEAD_AT_ONCE);
  const skipped = ask("plaza", "called off", off.signal);
  await run();
  off.abort();
  await endAll();
  await expect(skipped).resolves.toBeUndefined();
  expect(started).not.toContain("called off");
});

it("downloads a file once, and again only if it failed, saying so in one line", async () => {
  const asked: string[] = [];
  let offline = true;
  vi.stubGlobal("fetch", (url: string) => {
    asked.push(url);
    return offline
      ? Promise.reject(new TypeError("Failed to fetch"))
      : Promise.resolve(new Response("webp"));
  });
  const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
  await downloadAhead("raids", ["a.webp", "b.webp"]);
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn.mock.calls[0][0]).toContain("2 of 2 files didn't come");
  offline = false;
  await downloadAhead("raids", ["a.webp", "b.webp"]);
  await downloadAhead("raids", ["a.webp", "b.webp"]);
  expect(asked).toEqual(["a.webp", "b.webp", "a.webp", "b.webp"]);
  expect(warn).toHaveBeenCalledTimes(1);
});
