import { describe, expect, it } from "vitest";
import { controlGrowth } from "../../apps/client/src/control-growth";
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
const layoutOn = (s: Screen, buttonSize = 1, joystickSize = 1) => {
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
    controlGrowth(s.width, s.height),
  );
};
const rounded = (value: unknown) =>
  JSON.parse(
    JSON.stringify(value, (_key, v) =>
      typeof v === "number" ? Math.round(v * 1e6) / 1e6 : v,
    ),
  );
/** Screens bigger than a phone, with their CSS px per inch. */
const BIG = [
  { name: "Pixel Fold, open", width: 841, height: 701, bottom: 0, ppi: 144.8 },
  { name: "Galaxy Fold, open", width: 829, height: 690, bottom: 0, ppi: 142.5 },
  { name: "iPad mini", width: 1133, height: 744, bottom: 20, ppi: 163 },
  { name: "iPad 11", width: 1210, height: 834, bottom: 20, ppi: 132 },
  { name: "iPad 13", width: 1376, height: 1032, bottom: 20, ppi: 132 },
].map((s) => ({ ...s, side: 0 }));
const SETTINGS = [
  [0.85, 0.8],
  [1, 1],
  [1.2, 1.25],
] as const;

describe("a phone's controls", () => {
  for (const [name, before] of Object.entries(PHONES))
    it(`are what they were: ${name}`, () => {
      const [, w, h, side, bottom, button, stick] = name
        .match(/^(\d+)x(\d+) safe (\d+),(\d+) button ([\d.]+) stick ([\d.]+)$/)!
        .map(Number);
      expect(controlGrowth(w, h)).toEqual({
        size: 1,
        gap: 1,
        lift: 0,
        inset: 0,
      });
      const { scale, ...now } = layoutOn(
        { width: w, height: h, side, bottom },
        button,
        stick,
      );
      expect(scale).toBe(1);
      expect(rounded(now)).toEqual(before);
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
        const gap = (
          a: { x: number; y: number; size: number },
          b: { x: number; y: number; size: number },
        ) => Math.hypot(a.x - b.x, a.y - b.y) - (a.size + b.size) / 2;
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
        // The boss's two buttons and their names: left of the target
        // button, over every other.
        const pair = layout.context;
        expect(pair.x + pair.width / 2).toBeLessThan(
          layout.aim.x - layout.aim.size / 2,
        );
        for (const t of layout.targets)
          if (Math.abs(t.x - pair.x) < (pair.width + t.size) / 2)
            expect(pair.y + pair.size / 2 + 12 * layout.scale).toBeLessThan(
              t.y - t.size / 2,
            );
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
          Math.min(
            0,
            pair.y - pair.size / 2,
            layout.aim.y - layout.aim.size / 2,
          );
        expect(top).toBeGreaterThan(110);
      });
  for (const screen of BIG)
    it(`stay in a small hand's reach: ${screen.name}`, () => {
      // From the glass's edge level with the basic attack's foot, where the
      // hand holds the device (docs/mobile-combat-layout.md, "Bigger
      // screens": about 60 mm).
      const layout = layoutOn(screen),
        { inset } = controlGrowth(screen.width, screen.height),
        basic = layout.targets.find((t) => t.action === "attack")!,
        edge = layout.width + 16 + inset,
        foot = basic.y + basic.size / 2;
      for (const t of [...layout.targets, layout.aim])
        expect(
          (Math.hypot(edge - t.x, foot - t.y) * 25.4) / screen.ppi,
        ).toBeLessThan(60);
    });
});
