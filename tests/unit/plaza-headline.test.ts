import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createHeadline,
  HEADLINE_STAYS,
} from "../../apps/client/src/plaza/plaza-headline";

// The Plaza's headline and a catch's card stand in one place: they take
// turns. In the page: tests/visual/plaza-catch-headline.spec.ts.
const SHOWER = { name: "ORB SHOWER!", sub: "grab orbs", color: "#000" };
function setup() {
  const on = new Set<string>(),
    box = {
      style: { setProperty: vi.fn() },
      classList: {
        add: (c: string) => on.add(c),
        remove: (c: string) => on.delete(c),
      },
      innerHTML: "",
    } as unknown as HTMLElement;
  let card = false,
    waiting: (() => void)[] = [],
    /** What waits for the next frame. */
    frames: (() => void)[] = [];
  const headline = createHeadline(
    box,
    (run) => (card ? waiting.push(run) : run()),
    (run) => {
      frames.push(run);
      return () => void (frames = frames.filter((f) => f !== run));
    },
  );
  return {
    headline,
    up: () => on.has("on"),
    /** The page draws a frame. */
    frame() {
      for (const run of frames.splice(0)) run();
    },
    cardOpens() {
      card = true;
      headline.stepAside();
    },
    cardGoes() {
      card = false;
      for (const run of waiting.splice(0)) run();
    },
  };
}
describe("the Plaza's headline", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("shows at once, and goes on its own", () => {
    const s = setup();
    s.headline.show(SHOWER);
    expect(s.up()).toBe(true);
    s.frame();
    vi.advanceTimersByTime(HEADLINE_STAYS);
    expect(s.up()).toBe(false);
  });
  // Main's full run 52087530298 (shard 1): the page drew no frame for most
  // of the stay, and the headline went while still fading in.
  it("stays its whole time from the frame that first draws it", () => {
    const s = setup();
    s.headline.show(SHOWER);
    vi.advanceTimersByTime(HEADLINE_STAYS - 300);
    expect(s.up()).toBe(true);
    s.frame();
    vi.advanceTimersByTime(HEADLINE_STAYS - 1);
    expect(s.up()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(s.up()).toBe(false);
  });
  it("a card that comes before its first frame still takes its place", () => {
    const s = setup();
    s.headline.show(SHOWER);
    s.cardOpens();
    expect(s.up()).toBe(false);
    s.frame();
    vi.advanceTimersByTime(HEADLINE_STAYS);
    expect(s.up()).toBe(false);
    s.cardGoes();
    expect(s.up()).toBe(true);
  });
  it("waits for a card already there", () => {
    const s = setup();
    s.cardOpens();
    s.headline.show(SHOWER);
    expect(s.up()).toBe(false);
    s.cardGoes();
    expect(s.up()).toBe(true);
  });
  it("steps aside for a card and comes back once, for its whole time", () => {
    const s = setup();
    s.headline.show(SHOWER);
    s.frame();
    vi.advanceTimersByTime(HEADLINE_STAYS - 100);
    s.cardOpens();
    s.headline.stepAside();
    expect(s.up()).toBe(false);
    s.cardGoes();
    s.frame();
    vi.advanceTimersByTime(HEADLINE_STAYS - 1);
    expect(s.up()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(s.up()).toBe(false);
  });
  it("with none up, a card brings none", () => {
    const s = setup();
    s.cardOpens();
    s.cardGoes();
    expect(s.up()).toBe(false);
  });
});
