import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CHARACTERS, type Snapshot } from "@arena/shared";
import { AHEAD_AT_ONCE as AT_ONCE } from "../../apps/client/src/art/ahead-line";
import { createPicturesAtHand } from "../../apps/client/src/art/pictures-at-hand";
import { setState } from "../../apps/client/src/app/app-state";
import { resultsComeIn } from "../../apps/client/src/results/screen/entrance";
import { fetchSkillTiles } from "../../apps/client/src/skill-tiles";

/** A picture whose download and decode end when the test says. */
class FakeImage extends EventTarget {
  static all: FakeImage[] = [];
  src = "";
  complete = false;
  naturalWidth = 0;
  decodes = 0;
  private decoded = Promise.withResolvers<void>();
  constructor() {
    super();
    // (Not everyone asks for the decode.)
    this.decoded.promise.catch(() => undefined);
    FakeImage.all.push(this);
  }
  decode() {
    this.decodes++;
    return this.decoded.promise;
  }
  load() {
    this.complete = true;
    this.naturalWidth = 320;
    this.dispatchEvent(new Event("load"));
    this.decoded.resolve();
  }
  fail() {
    this.complete = true;
    this.dispatchEvent(new Event("error"));
    this.decoded.reject(new Error("EncodingError"));
  }
}
const coming = () => FakeImage.all.filter((i) => !i.complete);
const urls = Array.from({ length: 40 }, (_, i) => `tile-${i}.webp`);
/** Past the quiet before the first few, and any idle moment after. */
const quiet = () => vi.advanceTimersByTimeAsync(1_000);

describe("pictures at hand", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    FakeImage.all = [];
    vi.stubGlobal("Image", FakeImage);
  });
  afterEach(async () => {
    // The line is the whole game's: none of a test's is left in it.
    while (coming().length) {
      coming().forEach((i) => i.load());
      await quiet();
    }
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("downloads a few at a time, in order, and decodes none", async () => {
    createPicturesAtHand().stock("skill tiles", urls);
    const seen: number[] = [];
    while (FakeImage.all.length < urls.length || coming().length) {
      await quiet();
      seen.push(coming().length);
      coming().forEach((i) => i.load());
    }
    expect(seen).toEqual([AT_ONCE, AT_ONCE, AT_ONCE, 40 - 3 * AT_ONCE]);
    expect(FakeImage.all.map((i) => i.src)).toEqual(urls);
    expect(FakeImage.all.every((i) => i.decodes === 0)).toBe(true);
  });

  it("brings what a fight needs now, decoded, ahead of the rest", async () => {
    const atHand = createPicturesAtHand();
    atHand.stock("skill tiles", urls);
    await quiet();
    expect(atHand.ready("tile-39.webp")).toBe(false);
    const wanted = FakeImage.all.at(-1)!;
    expect(wanted.src).toBe("tile-39.webp");
    expect(wanted.decodes).toBe(1);
    wanted.load();
    await quiet();
    expect(atHand.ready("tile-39.webp")).toBe(true);
    // One already downloaded is decoded, not fetched again.
    FakeImage.all[0].load();
    expect(atHand.ready("tile-0.webp")).toBe(false);
    await quiet();
    expect(atHand.ready("tile-0.webp")).toBe(true);
    expect(FakeImage.all.filter((i) => i.src === "tile-0.webp")).toHaveLength(
      1,
    );
  });

  it("holds no match back for one that can't be had, and tries it again", async () => {
    const atHand = createPicturesAtHand();
    atHand.stock("skill tiles", ["a.webp"]);
    await quiet();
    FakeImage.all[0].fail();
    await quiet();
    expect(atHand.ready("a.webp")).toBe(false);
    expect(FakeImage.all).toHaveLength(2);
    FakeImage.all[1].fail();
    await quiet();
    expect(atHand.ready("a.webp")).toBe(true);
  });

  it("brings every skill tile, the champions' own first, and none in a match", async () => {
    // The game opened again in the middle of a match.
    setState({ phase: "playing" } as Snapshot);
    fetchSkillTiles();
    await quiet();
    expect(FakeImage.all).toHaveLength(0);
    for (const phase of ["intermission", "paused", "countdown"] as const) {
      setState({ phase } as Snapshot);
      await quiet();
      expect(FakeImage.all, phase).toHaveLength(0);
    }
    // Its end isn't on the screen yet, then it is all there.
    setState({ phase: "finished" } as Snapshot);
    await quiet();
    expect(FakeImage.all).toHaveLength(0);
    resultsComeIn({ getAnimations: () => [] } as unknown as Element, {
      saving: false,
      stageRestsAt: 0,
    });
    await quiet();
    expect(coming()).toHaveLength(AT_ONCE);
    // The next match starts with a few on their way: no more join them.
    setState({ phase: "briefing" } as Snapshot);
    coming().forEach((i) => i.load());
    await quiet();
    expect(FakeImage.all).toHaveLength(AT_ONCE);
    setState(undefined);
    await quiet();
    while (coming().length) {
      coming().forEach((i) => i.load());
      await quiet();
    }
    const moves = Object.values(CHARACTERS).flatMap(({ basic, skills }) =>
      [basic, ...skills].map(({ id }) => id),
    );
    const names = FakeImage.all.map((i) =>
      i.src.replace(/^.*\/tile-|\.webp.*$/g, ""),
    );
    expect(names.slice(0, moves.length)).toEqual(moves);
    expect(names.length).toBeGreaterThan(moves.length);
    expect(new Set(names).size).toBe(names.length);
  });
});
