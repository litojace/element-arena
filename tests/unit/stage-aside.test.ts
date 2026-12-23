import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStageAside } from "../../apps/client/src/lobby/stage-aside";
import { spreadPast } from "../../apps/client/src/skins/effect-spread";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { fakeClassList } from "../helpers/class-list";

const WIDE = "borealis-entrance",
  SMALL = "retro-entrance",
  // A 667 px phone: the menu ends at 120 px, a unit is 1.6 px, and INVITE
  // stands from 451 to 523 px, 72 px tall.
  AT = { x: 333, y: 252, unit: 1.6 },
  EDGE = 120,
  FLOOR = AT.y + WORLD_ART.fighterFeet * AT.unit,
  ALONE = { left: 451, right: 523, top: FLOOR - 72, width: 72 },
  PARTY = { left: 124, right: 205, top: FLOOR - 104, width: 81 };
const wayFor = {
  menu: spreadPast(WIDE, {
    side: "left",
    room: (AT.x - EDGE) / AT.unit,
    tall: Infinity,
  })!,
  invite: spreadPast(WIDE, {
    side: "right",
    room: (ALONE.left + ALONE.width / 10 - AT.x) / AT.unit,
    tall: 72 / AT.unit,
  })!,
};

/** A pointer event as the Lobby's layer sees it. */
const touch = (clientX: number, target?: unknown) => {
  const event = Object.assign(new Event("pointerdown"), { clientX });
  if (target) Object.defineProperty(event, "target", { value: target });
  return event;
};
const buttons = (parts: Record<string, unknown> = {}) => {
  const el = Object.assign(new EventTarget(), {
    focused: false,
    querySelector: (selector: string) =>
      selector === ":focus-visible"
        ? el.focused
          ? {}
          : null
        : parts[selector],
    contains: (target: unknown) => target === el,
  });
  return el;
};

function mount(seat: typeof ALONE | { width: 0 } = ALONE) {
  const rail = buttons(),
    invite = buttons({
      ".lobby-slot": { getBoundingClientRect: () => seat },
    }),
    edge = {
      getBoundingClientRect: () => ({
        top: 0,
        height: 400,
        width: 0,
        right: EDGE,
      }),
    },
    parts: Record<string, unknown> = {
      ".lobby-rail": rail,
      ".lobby-menu-edge": edge,
      "#lobby-invite": invite,
    };
  const layer = Object.assign(new EventTarget(), {
    classList: fakeClassList(),
    querySelector: (selector: string) => parts[selector],
  });
  const stage = mountStageAside(layer as never);
  return {
    layer,
    stage,
    el: { menu: rail, invite },
    /** A tap that starts an effect. */
    play: (id: string) => {
      stage.tapped();
      stage.makeWay(id, AT);
    },
    aside: (what: "menu" | "invite") =>
      layer.classList.contains(`is-${what}-aside`),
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

describe.each(["menu", "invite"] as const)(
  "the Lobby's %s makes way",
  (what) => {
    const { from, to } = wayFor[what];

    it("while a wide effect is where it is, and is back once that clears", () => {
      const { play, aside } = mount();
      play(WIDE);
      vi.advanceTimersByTime(from * 1000 + 1);
      expect(aside(what)).toBe(true);
      vi.advanceTimersByTime((to - from) * 1000 - 10);
      expect(aside(what)).toBe(true);
      vi.advanceTimersByTime(20);
      expect(aside(what)).toBe(false);
    });

    it("not for an effect that doesn't reach it", () => {
      const { play, aside } = mount();
      play(SMALL);
      for (let ms = 0; ms < 3000; ms += 50) {
        vi.advanceTimersByTime(50);
        expect(aside(what)).toBe(false);
      }
    });

    it("without coming back between taps on and on", () => {
      const { stage, play, aside } = mount();
      play(WIDE);
      vi.advanceTimersByTime(from * 1000 + 1);
      // Taps while it plays only talk; the first after it starts another.
      for (let ms = 0; ms < to * 1000; ms += 400) {
        vi.advanceTimersByTime(400);
        stage.tapped();
        expect(aside(what)).toBe(true);
      }
      play(WIDE);
      vi.advanceTimersByTime(to * 1000 - 10);
      expect(aside(what)).toBe(true);
      vi.advanceTimersByTime(20);
      expect(aside(what)).toBe(false);
    });

    it("back at once for a touch where it is, and for the rest of the effect", () => {
      const { layer, el, play, aside } = mount();
      play(WIDE);
      vi.advanceTimersByTime(500);
      layer.dispatchEvent(touch(EDGE + 40));
      expect(aside(what)).toBe(true);
      layer.dispatchEvent(
        what === "menu" ? touch(EDGE - 40) : touch(480, el.invite),
      );
      expect(aside(what)).toBe(false);
      // The other stays out of the scene's way.
      expect(aside(what === "menu" ? "invite" : "menu")).toBe(true);
      vi.advanceTimersByTime(3000);
      expect(aside(what)).toBe(false);
    });

    it("back for the keyboard, which keeps it", () => {
      const { el, play, aside } = mount();
      play(WIDE);
      vi.advanceTimersByTime(500);
      el[what].dispatchEvent(new Event("focusin"));
      expect(aside(what)).toBe(false);
      el[what].focused = true;
      play(WIDE);
      vi.advanceTimersByTime(500);
      expect(aside(what)).toBe(false);
    });

    it("never left hidden: a screen, and the Lobby closing", () => {
      const { stage, play, aside } = mount();
      play(WIDE);
      vi.advanceTimersByTime(500);
      stage.back();
      expect(aside(what)).toBe(false);
      play(WIDE);
      vi.advanceTimersByTime(500);
      stage.destroy();
      expect(aside(what)).toBe(false);
      vi.advanceTimersByTime(3000);
      expect(aside(what)).toBe(false);
    });
  },
);

describe("INVITE", () => {
  it("makes way on the left too, where it stands in a party", () => {
    const { play, aside } = mount(PARTY);
    play(WIDE);
    vi.advanceTimersByTime(700);
    expect(aside("invite")).toBe(true);
  });

  it("stays for a scene that only brushes its rim", () => {
    // Candy's sweets land 74 units out, INVITE's ring starts just there.
    const { play, aside } = mount();
    play("candy-entrance");
    vi.advanceTimersByTime(700);
    expect(aside("invite")).toBe(false);
  });

  it("is left alone in a full party, which has none", () => {
    const { play, aside } = mount({ width: 0 });
    play(WIDE);
    vi.advanceTimersByTime(700);
    expect(aside("menu")).toBe(true);
    expect(aside("invite")).toBe(false);
  });
});
