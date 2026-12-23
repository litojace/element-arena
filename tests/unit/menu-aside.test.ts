import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountMenuAside } from "../../apps/client/src/lobby/menu-aside";
import { spreadPast } from "../../apps/client/src/skins/effect-spread";
import { fakeClassList } from "../helpers/class-list";

const WIDE = "borealis-entrance",
  SMALL = "candy-entrance",
  // A 667 px phone: the menu ends at 120 px, a unit is 1.3 px.
  AT = { x: 333, y: 200, unit: 1.3 },
  EDGE = 120,
  { from, to } = spreadPast(WIDE, (AT.x - EDGE) / AT.unit)!;

/** A pointer event as the Lobby's layer sees it. */
const touch = (clientX: number) =>
  Object.assign(new Event("pointerdown"), { clientX });

function mount() {
  const layer = Object.assign(new EventTarget(), {
      classList: fakeClassList(),
    }),
    rail = Object.assign(new EventTarget(), {
      focused: false,
      querySelector: () => (rail.focused ? {} : null),
    }),
    edge = {
      getBoundingClientRect: () => ({
        top: 0,
        height: 400,
        width: 0,
        right: EDGE,
      }),
    };
  const menu = mountMenuAside(layer as never, rail as never, edge as never);
  return {
    layer,
    rail,
    menu,
    /** A tap that starts an effect. */
    play: (id: string) => {
      menu.tapped();
      menu.makeWay(id, AT);
    },
    aside: () => layer.classList.contains("is-menu-aside"),
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("addEventListener", vi.fn());
  vi.stubGlobal("removeEventListener", vi.fn());
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("the Lobby's menu makes way", () => {
  it("while a wide effect is where it is, and is back once that clears", () => {
    const { play, aside } = mount();
    play(WIDE);
    vi.advanceTimersByTime(from * 1000 + 1);
    expect(aside()).toBe(true);
    vi.advanceTimersByTime((to - from) * 1000 - 10);
    expect(aside()).toBe(true);
    vi.advanceTimersByTime(20);
    expect(aside()).toBe(false);
  });

  it("not for an effect that doesn't reach it", () => {
    const { play, aside } = mount();
    play(SMALL);
    for (let ms = 0; ms < 3000; ms += 50) {
      vi.advanceTimersByTime(50);
      expect(aside()).toBe(false);
    }
  });

  it("without coming back between taps on and on", () => {
    const { menu, play, aside } = mount();
    play(WIDE);
    vi.advanceTimersByTime(from * 1000 + 1);
    // Taps while it plays only talk; the first after it starts another.
    for (let ms = 0; ms < to * 1000; ms += 400) {
      vi.advanceTimersByTime(400);
      menu.tapped();
      expect(aside()).toBe(true);
    }
    play(WIDE);
    vi.advanceTimersByTime(to * 1000 - 10);
    expect(aside()).toBe(true);
    vi.advanceTimersByTime(20);
    expect(aside()).toBe(false);
  });

  it("back at once for a touch where it is, and for the rest of the effect", () => {
    const { layer, play, aside } = mount();
    play(WIDE);
    vi.advanceTimersByTime(500);
    layer.dispatchEvent(touch(EDGE + 40));
    expect(aside()).toBe(true);
    layer.dispatchEvent(touch(EDGE - 40));
    expect(aside()).toBe(false);
    vi.advanceTimersByTime(3000);
    expect(aside()).toBe(false);
  });

  it("back for the keyboard, which keeps it", () => {
    const { rail, play, aside } = mount();
    play(WIDE);
    vi.advanceTimersByTime(500);
    rail.dispatchEvent(new Event("focusin"));
    expect(aside()).toBe(false);
    rail.focused = true;
    play(WIDE);
    vi.advanceTimersByTime(500);
    expect(aside()).toBe(false);
  });

  it("never left hidden: a screen, and the Lobby closing", () => {
    const { menu, play, aside } = mount();
    play(WIDE);
    vi.advanceTimersByTime(500);
    menu.back();
    expect(aside()).toBe(false);
    play(WIDE);
    vi.advanceTimersByTime(500);
    menu.destroy();
    expect(aside()).toBe(false);
    vi.advanceTimersByTime(3000);
    expect(aside()).toBe(false);
  });
});
