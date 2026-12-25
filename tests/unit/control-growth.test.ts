import { describe, expect, it } from "vitest";
import {
  controlGrowth,
  controlShare,
} from "../../apps/client/src/input/control-growth";
import {
  COMBAT_LAYOUT,
  controlPreferences,
  mobileLayout,
  safeViewport,
} from "../../apps/client/src/mobile-input";
/**
 * Every phone's controls as they were on 22 Dec 2026, before bigger screens
 * got bigger ones (sizes and places in CSS px, to a millionth): the default
 * settings and the two ends of the sizes the layout takes, with and without
 * safe areas, compact phones included.
 */
import PHONES from "./phone-controls.json";

type Screen = {
  width: number;
  height: number;
  side: number;
  bottom: number;
};
const layoutOn = (
  s: Screen,
  buttonSize = 1,
  joystickSize = 1,
  pair = false,
) => {
  const room = safeViewport(s.width, s.height, {
    left: s.side,
    right: s.side,
    top: 0,
    bottom: s.bottom,
  });
  return mobileLayout(
    room.width,
    Math.max(180, room.height - 64),
    controlPreferences({ buttonSize, joystickSize }),
    COMBAT_LAYOUT,
    controlGrowth(s.width, s.height, pair),
    pair,
  );
};
const rounded = (value: unknown) =>
  JSON.parse(
    JSON.stringify(value, (_key, v) =>
      typeof v === "number" ? Math.round(v * 1e6) / 1e6 : v,
    ),
  );
/**
 * Screens bigger than a phone: width, height and bottom safe area (CSS px),
 * CSS px per inch, and how far Turn mirror was (mm) before they got bigger
 * controls.
 */
const BIG = (
  [
    ["Pixel Fold, open", 841, 701, 0, 144.8, 56.1],
    ["Galaxy Fold, open", 829, 690, 0, 142.5, 56.1],
    ["iPad mini", 1133, 744, 20, 163, 49.9],
    ["iPad 11", 1210, 834, 20, 132, 61.6],
    ["iPad 13", 1376, 1032, 20, 132, 61.6],
  ] as const
).map(([name, width, height, bottom, ppi, turnBefore]) => ({
  name,
  width,
  height,
  bottom,
  ppi,
  turnBefore,
  side: 0,
}));
type Circle = { x: number; y: number; size: number };
type Layout = ReturnType<typeof layoutOn>;
const gap = (a: Circle, b: Circle) =>
  Math.hypot(a.x - b.x, a.y - b.y) - (a.size + b.size) / 2;
/** The boss's two buttons in an arc: opposite corners of their box. */
const pairOf = ({ context: c }: Layout) => ({
  away: {
    x: c.x - (c.width - c.size) / 2,
    y: c.y + (c.height - c.size) / 2,
    size: c.size,
  },
  turn: {
    x: c.x + (c.width - c.size) / 2,
    y: c.y - (c.height - c.size) / 2,
    size: c.size,
  },
});
/**
 * How far a button is (mm) from the glass's edge level with the basic
 * attack's foot, where the hand holds the device
 * (docs/mobile-combat-layout.md, "Bigger screens").
 */
const reach = (
  layout: Layout,
  button: Circle,
  screen: (typeof BIG)[number],
  pair: boolean,
) => {
  const { inset } = controlGrowth(screen.width, screen.height, pair),
    basic = layout.targets.find((t) => t.action === "attack")!;
  return (
    (Math.hypot(
      layout.width + 16 + inset - button.x,
      basic.y + basic.size / 2 - button.y,
    ) *
      25.4) /
    screen.ppi
  );
};
const SETTINGS = [
  [0.85, 0.8],
  [1, 1],
  [1.2, 1.25],
] as const;

/** Between a boss's button and its nearest neighbor on a phone (px). */
const MIN_GAP = 8;
/** A phone of PHONES, read from its name. */
const phoneOf = (name: string) => {
  const [, width, height, side, bottom, button, stick] = name
    .match(/^(\d+)x(\d+) safe (\d+),(\d+) button ([\d.]+) stick ([\d.]+)$/)!
    .map(Number);
  return { width, height, side, bottom, button, stick };
};

describe("a phone's controls", () => {
  for (const [name, before] of Object.entries(PHONES))
    it(`are what they were: ${name}`, () => {
      const { width, height, side, bottom, button, stick } = phoneOf(name);
      expect(controlGrowth(width, height)).toEqual({
        size: 1,
        gap: 1,
        lift: 0,
        inset: 0,
      });
      for (const pair of [false, true]) {
        const {
          scale,
          context: { shape, ...context },
          ...now
        } = layoutOn({ width, height, side, bottom }, button, stick, pair);
        expect(scale).toBe(1);
        // A boss's pair moves only itself, and only where the arc has room.
        if (shape === "row")
          expect(rounded({ ...now, context })).toEqual(before);
        else {
          expect(pair).toBe(true);
          expect(rounded(now)).toEqual({ ...before, context: undefined });
        }
      }
    });
});

describe("a bigger screen's controls", () => {
  it("grow with the short side, with no jump, and stop", () => {
    let last = controlGrowth(1400, 440);
    for (let short = 441; short <= 1300; short++) {
      const now = controlGrowth(1400, short);
      for (const key of ["size", "gap", "lift", "inset"] as const) {
        expect(now[key]).toBeGreaterThanOrEqual(last[key]);
        expect(now[key] - last[key]).toBeLessThan(0.2);
      }
      // The gaps grow more than the buttons.
      expect(now.gap).toBeGreaterThanOrEqual(now.size);
      last = now;
    }
    expect(controlGrowth(3000, 2000)).toEqual(controlGrowth(1376, 1032));
    // The short side, whichever way the screen is held; a narrow Split View
    // has a phone's.
    expect(controlGrowth(701, 841)).toEqual(controlGrowth(841, 701));
    expect(controlGrowth(375, 1032).size).toBe(1);
  });
  it("come out larger as the screen does, one pixel at a time", () => {
    const at = (height: number) =>
      layoutOn({ width: height * 1.4, height, side: 0, bottom: 0 });
    let last = at(480);
    for (let height = 481; height <= 1100; height++) {
      const now = at(height);
      expect(now.joystick - last.joystick).toBeGreaterThanOrEqual(-1e-9);
      expect(now.joystick - last.joystick).toBeLessThan(1);
      now.targets.forEach((t, i) => {
        const grew = t.size - last.targets[i].size;
        expect(grew).toBeGreaterThanOrEqual(-1e-9);
        expect(grew).toBeLessThan(1);
      });
      last = now;
    }
  });
  for (const screen of BIG)
    for (const [button, stick] of SETTINGS)
      it(`are apart, even and on the screen: ${screen.name}, button ${button}, stick ${stick}`, () => {
        const layout = layoutOn(screen, button, stick),
          growth = controlGrowth(screen.width, screen.height),
          at = Object.fromEntries(layout.targets.map((t) => [t.action, t])),
          circles = [...layout.targets, layout.aim];
        const even = gap(at["0"], at.attack);
        for (const [a, b] of [
          ["1", "attack"],
          ["2", "attack"],
          ["0", "1"],
          ["1", "2"],
          ["3", "0"],
          ["3", "1"],
          ["dash", "1"],
          ["dash", "2"],
          ["jump", "0"],
          ["jump", "3"],
        ])
          expect(gap(at[a], at[b])).toBeCloseTo(even, 6);
        circles.forEach((a, i) => {
          expect(a.size).toBeGreaterThanOrEqual(44);
          for (const b of circles.slice(i + 1))
            expect(gap(a, b)).toBeGreaterThan(even - 0.01);
        });
        // Both hands' controls side by side with the middle free, and the
        // cluster under the HUD.
        const used = layout.width + layout.joystick + 2 * (16 + growth.inset);
        expect(screen.width - used).toBeGreaterThan(screen.width * 0.25);
        const top =
          screen.height -
          screen.bottom -
          14 -
          growth.lift -
          layout.height +
          Math.min(0, layout.aim.y - layout.aim.size / 2);
        expect(top).toBeGreaterThan(110);
      });
  for (const screen of BIG)
    it(`stay in a small hand's reach: ${screen.name}`, () => {
      const layout = layoutOn(screen);
      for (const t of [...layout.targets, layout.aim])
        expect(reach(layout, t, screen, false)).toBeLessThan(60);
    });
});

describe("a boss's two buttons on a phone", () => {
  for (const name of Object.keys(PHONES))
    it(`stand round Dash as on a bigger screen, where there is room: ${name}`, () => {
      const { width, height, side, bottom, button, stick } = phoneOf(name);
      const screen = { width, height, side, bottom },
        layout = layoutOn(screen, button, stick, true),
        { context } = layout;
      // A squat screen's boss bar, or a narrow one's compact cluster, leaves
      // room for a row only; so do the largest buttons the layout takes (no
      // player can choose a size: touch-controls.ts).
      if (height < 360 || layout.compact || button > 1) {
        expect(context.shape).toBe("row");
        return;
      }
      expect(context.shape).toBe("arc");
      const { away, turn } = pairOf(layout);
      expect(away.size).toBeGreaterThanOrEqual(44);
      expect(gap(away, turn)).toBeGreaterThan(20);
      for (const t of [...layout.targets, layout.aim])
        for (const b of [away, turn])
          expect(gap(b, t), "action" in t ? t.action : "aim").toBeGreaterThan(
            MIN_GAP,
          );
    });
});

describe("a boss's two buttons on a bigger screen", () => {
  for (const screen of BIG) {
    it(`are in reach, and no farther than they were: ${screen.name}`, () => {
      const layout = layoutOn(screen, 1, 1, true),
        { away, turn } = pairOf(layout);
      expect(layout.context.shape).toBe("arc");
      for (const t of [...layout.targets, layout.aim, away])
        expect(reach(layout, t, screen, true)).toBeLessThan(60);
      expect(reach(layout, turn, screen, true)).toBeLessThan(screen.turnBefore);
    });
    for (const [button, stick] of SETTINGS)
      it(`are clear of every button and the HUD: ${screen.name}, button ${button}, stick ${stick}`, () => {
        const layout = layoutOn(screen, button, stick, true),
          { away, turn } = pairOf(layout),
          { lift } = controlGrowth(screen.width, screen.height, true);
        expect(away.size).toBeGreaterThanOrEqual(44);
        expect(gap(away, turn)).toBeGreaterThan(20);
        for (const t of [...layout.targets, layout.aim])
          for (const b of [away, turn]) expect(gap(b, t)).toBeGreaterThan(12);
        const top =
          screen.height -
          screen.bottom -
          14 -
          lift -
          layout.height +
          turn.y -
          turn.size / 2 -
          14 * layout.scale;
        expect(top).toBeGreaterThan(110);
      });
  }
});

describe("how far a screen is from a phone's controls to the largest's", () => {
  it("is none on a phone, all from 900 px, and even between", () => {
    for (const [w, h] of [
      [667, 375],
      [844, 390],
      [932, 430],
      [390, 844],
      [1100, 480],
    ] as const)
      expect(controlShare(w, h)).toBe(0);
    for (const [w, h] of [
      [1376, 1032],
      [1200, 900],
    ] as const)
      expect(controlShare(w, h)).toBe(1);
    expect(controlShare(1000, 690)).toBeCloseTo(0.5);
    // Whichever way the screen is held.
    expect(controlShare(744, 1133)).toBe(controlShare(1133, 744));
  });
});
