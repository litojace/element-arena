import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mountStageAside } from "../../apps/client/src/lobby/stage-aside";
import { spreadPast } from "../../apps/client/src/skins/effect-spread";
import {
  heldMoment,
  STILL_PIECE_S,
} from "../../apps/client/src/skins/still-piece";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { fakeClassList } from "../helpers/class-list";

const WIDE = "borealis-entrance",
  SMALL = "smoke-entrance",
  // A 667 px phone: the menu ends at 120 px, a unit is 2 px, and INVITE's
  // word stands from 465 to 509 px, 10 px over the floor.
  AT = { x: 333, y: 237, unit: 2 },
  EDGE = 120,
  FLOOR = AT.y + WORLD_ART.fighterFeet * AT.unit,
  ALONE = { left: 465, right: 509, bottom: FLOOR - 10, top: FLOOR - 72 },
  PARTY = { left: 141, right: 188, bottom: FLOOR - 35, top: FLOOR - 104 };
const wayFor = {
  menu: spreadPast(WIDE, {
    side: "left",
    room: (AT.x - EDGE) / AT.unit,
    low: -Infinity,
    tall: Infinity,
  })!,
  invite: spreadPast(WIDE, {
    side: "right",
    room: (ALONE.left - AT.x) / AT.unit + 4,
    low: 10 / AT.unit + 4,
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

type Seat = typeof ALONE;
function mount(seat: Seat | null = ALONE) {
  const word = seat ? { ...seat, width: seat.right - seat.left } : { width: 0 },
    rail = buttons(),
    invite = buttons({
      small: { getBoundingClientRect: () => word },
      ".lobby-slot": { getBoundingClientRect: () => word },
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
  const tabs = Object.assign(buttons(), { classList: fakeClassList() }),
    stage = mountStageAside(layer as never, tabs as never);
  return {
    layer,
    stage,
    tabs,
    el: { menu: rail, invite },
    /** A tap that starts an effect. */
    play: (id: string, at = AT) => {
      stage.tapped();
      stage.makeWay(id, at);
    },
    /** The same where nothing moves: its still version. */
    playStill: (id: string) => {
      stage.tapped();
      stage.makeWay(id, AT, { held: heldMoment("entrance", id) });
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

    it("from first to last for a still version that reaches it", () => {
      const { playStill, aside } = mount();
      playStill(SMALL);
      vi.advanceTimersByTime(500);
      expect(aside(what)).toBe(false);
      playStill(WIDE);
      vi.advanceTimersByTime(1);
      expect(aside(what)).toBe(true);
      vi.advanceTimersByTime(STILL_PIECE_S.entrance * 1000 - 10);
      expect(aside(what)).toBe(true);
      vi.advanceTimersByTime(20);
      expect(aside(what)).toBe(false);
    });

    it("until a slow stage has played the effect past it", () => {
      const { stage, aside } = mount();
      let clock = 5000;
      stage.makeWay(WIDE, AT, { clock: () => clock });
      // The stage plays 2 ms in every 3.
      for (let ms = 0; ms < to * 1000 * 1.5 - 30; ms += 30) {
        vi.advanceTimersByTime(30);
        clock += 20;
      }
      expect(aside(what)).toBe(true);
      clock += 40;
      vi.advanceTimersByTime(60);
      expect(aside(what)).toBe(false);
    });

    it("never for long on a stage that stands still or began anew", () => {
      const { stage, aside } = mount();
      stage.makeWay(WIDE, AT, { clock: () => 5000 });
      vi.advanceTimersByTime(to * 1000 * 2 + 10);
      expect(aside(what)).toBe(false);
      let clock = 5000;
      stage.makeWay(WIDE, AT, { clock: () => clock });
      clock = 0;
      vi.advanceTimersByTime(to * 1000 + 10);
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

describe("the menu", () => {
  // Nova's longest blade is out for a tenth of a second.
  it("stays for a touch that is over before it could fade out", () => {
    const room = 172,
      past = spreadPast("nova-entrance", {
        side: "left",
        room,
        low: -Infinity,
        tall: Infinity,
      })!;
    expect(past.to - past.from).toBeCloseTo(0.1);
    const { play, aside } = mount();
    play("nova-entrance", { ...AT, unit: (AT.x - EDGE) / room });
    for (let ms = 0; ms < 3000; ms += 50) {
      vi.advanceTimersByTime(50);
      expect(aside("menu")).toBe(false);
    }
  });
});

describe("INVITE", () => {
  it("makes way on the left too, where it stands in a party", () => {
    const { play, aside } = mount(PARTY);
    play(WIDE);
    vi.advanceTimersByTime(700);
    expect(aside("invite")).toBe(true);
  });

  it("stays for a scene that only brushes its word", () => {
    const { play, aside } = mount();
    play("sunburst");
    vi.advanceTimersByTime(700);
    expect(aside("invite")).toBe(false);
  });

  // Sunburst's rays run along the floor, past its word but under it.
  it("stays for light on the floor at its foot", () => {
    const { play, aside } = mount({ ...ALONE, bottom: FLOOR - 6 });
    play("sunburst");
    for (let ms = 0; ms < 3000; ms += 50) {
      vi.advanceTimersByTime(50);
      expect(aside("invite")).toBe(false);
    }
  });

  it("is left alone in a full party, which has none", () => {
    const { play, aside } = mount(null);
    play(WIDE);
    vi.advanceTimersByTime(700);
    expect(aside("menu")).toBe(true);
    expect(aside("invite")).toBe(false);
  });
});

describe("a friend's entrance as they join", () => {
  const { from, to } = wayFor.invite;

  it.each([undefined, heldMoment("entrance", WIDE)])(
    "sends INVITE off when it reaches it, never the menu (held: %o)",
    (held) => {
      const { stage, aside } = mount();
      stage.friendArrives(SMALL, AT, {
        held: held && heldMoment("entrance", SMALL),
      });
      vi.advanceTimersByTime(3000);
      expect(aside("invite")).toBe(false);
      stage.friendArrives(WIDE, AT, { held });
      vi.advanceTimersByTime(from * 1000 + 1);
      expect(aside("invite")).toBe(true);
      expect(aside("menu")).toBe(false);
      vi.advanceTimersByTime(3000);
      expect(aside("invite")).toBe(false);
    },
  );

  it("keeps INVITE away until the last of two that overlap", () => {
    const { stage, aside } = mount();
    stage.friendArrives(WIDE, AT);
    // Another, over long before the first one.
    stage.friendArrives(WIDE, AT, {
      held: { ...heldMoment("entrance", WIDE), seconds: from + 0.3 },
    });
    vi.advanceTimersByTime(to * 1000 - 10);
    expect(aside("invite")).toBe(true);
    vi.advanceTimersByTime(20);
    expect(aside("invite")).toBe(false);
  });
});

describe("the tabs over the fighter", () => {
  const away = (tabs: { classList: { contains(name: string): boolean } }) =>
    tabs.classList.contains("is-tabs-aside");

  it("make way for a scene that needs their room, and come back", () => {
    const { stage, tabs, play } = mount();
    play(WIDE);
    vi.advanceTimersByTime(500);
    expect(away(tabs)).toBe(false);
    stage.tabsGo(2.6);
    vi.advanceTimersByTime(1);
    expect(away(tabs)).toBe(true);
    vi.advanceTimersByTime(2580);
    expect(away(tabs)).toBe(true);
    vi.advanceTimersByTime(30);
    expect(away(tabs)).toBe(false);
  });

  it("are never left hidden: a touch where they are, a screen, the end", () => {
    const { stage, tabs } = mount();
    for (const end of [
      () => tabs.dispatchEvent(touch(333)),
      () => stage.back(),
      () => stage.destroy(),
    ]) {
      stage.tabsGo(2.6);
      vi.advanceTimersByTime(1);
      expect(away(tabs)).toBe(true);
      end();
      expect(away(tabs)).toBe(false);
    }
  });
});
