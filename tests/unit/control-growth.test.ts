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
  raid = pair,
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
    controlGrowth(s.width, s.height, raid),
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
 * CSS px per inch, and a skill's size (px) until 25 Dec 2026, when the owner
 * found an iPad's buttons small and hard against the right edge.
 */
const BIG = (
  [
    ["Pixel Fold, open", 841, 701, 0, 144.8, 71.3],
    ["Galaxy Fold, open", 829, 690, 0, 142.5, 70.9],
    ["iPad mini", 1133, 744, 20, 163, 72.7],
    ["Android tablet 10", 1280, 800, 0, 149, 74.6],
    ["iPad 11", 1194, 834, 20, 132, 76],
    ["iPad 13", 1376, 1032, 20, 132, 78],
  ] as const
).map(([name, width, height, bottom, ppi, skillBefore]) => ({
  name,
  width,
  height,
  bottom,
  ppi,
  skillBefore,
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
/** A thumb's base is this far outside the glass (mm, an estimate). */
const THUMB_BASE = 22;
/** How far from its base a thumb goes: 100 mm on average, less one spread. */
const THUMB_REACH = 90;
/** CSS px on `screen` in mm. */
const mm = (px: number, screen: (typeof BIG)[number]) =>
  (px * 25.4) / screen.ppi;
/** From the glass's right edge to a button's middle (px). */
const fromEdge = (
  layout: Layout,
  button: Circle,
  screen: (typeof BIG)[number],
  raid = false,
) =>
  layout.width +
  16 +
  controlGrowth(screen.width, screen.height, raid).inset -
  button.x;
/**
 * How far a button's middle is (mm) from the base of a thumb level with the
 * basic attack, where it rests (docs/mobile-combat-layout.md, "Bigger
 * screens").
 */
const reach = (
  layout: Layout,
  button: Circle,
  screen: (typeof BIG)[number],
  raid = false,
) => {
  const basic = layout.targets.find((t) => t.action === "attack")!;
  return Math.hypot(
    mm(fromEdge(layout, button, screen, raid), screen) + THUMB_BASE,
    mm(basic.y - button.y, screen),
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
      for (const raid of [false, true])
        expect(controlGrowth(width, height, raid)).toEqual({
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
  it.each([
    ["a fight", false],
    ["a raid", true],
  ])("grow with the short side, with no jump, and stop: %s", (_name, raid) => {
    let last = controlGrowth(1400, 440, raid);
    for (let short = 441; short <= 1300; short++) {
      const now = controlGrowth(1400, short, raid);
      for (const key of ["size", "gap", "lift", "inset"] as const) {
        expect(now[key]).toBeGreaterThanOrEqual(last[key]);
        // Less than a pixel a pixel, for the two measured in them.
        expect(now[key] - last[key]).toBeLessThan(
          key === "size" || key === "gap" ? 0.01 : 1,
        );
      }
      last = now;
    }
    expect(controlGrowth(3000, 2000, raid)).toEqual(
      controlGrowth(1376, 1032, raid),
    );
    // The short side, whichever way the screen is held; a narrow Split View
    // has a phone's.
    expect(controlGrowth(701, 841, raid)).toEqual(
      controlGrowth(841, 701, raid),
    );
    expect(controlGrowth(375, 1032, raid).size).toBe(1);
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
  for (const [screen, [button, stick], raid] of BIG.flatMap((screen) =>
    SETTINGS.flatMap((setting) =>
      [false, true].map((raid) => [screen, setting, raid] as const),
    ),
  ))
    it(`are apart, even and on the screen: ${screen.name}, button ${button}, stick ${stick}${raid ? ", raid" : ""}`, () => {
      const layout = layoutOn(screen, button, stick, false, raid),
        growth = controlGrowth(screen.width, screen.height, raid),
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
    it(`are clearly bigger than they were, in from the edge and in a thumb's reach: ${screen.name}`, () => {
      const layout = layoutOn(screen),
        [skill] = layout.targets,
        basic = layout.targets.find((t) => t.action === "attack")!;
      expect(skill.size / screen.skillBefore).toBeGreaterThan(1.08);
      // The basic attack's own edge: about 4 to 5 mm in until then.
      expect(
        mm(fromEdge(layout, basic, screen) - basic.size / 2, screen),
      ).toBeGreaterThan(6);
      for (const t of [...layout.targets, layout.aim])
        expect(reach(layout, t, screen)).toBeLessThan(THUMB_REACH);
    });
});

describe("a raid's controls on a bigger screen", () => {
  for (const screen of BIG)
    it(`are no smaller than they were, further in, in a thumb's reach: ${screen.name}`, () => {
      const layout = layoutOn(screen, 1, 1, false, true),
        [skill] = layout.targets,
        basic = layout.targets.find((t) => t.action === "attack")!;
      expect(skill.size).toBeGreaterThanOrEqual(screen.skillBefore - 0.1);
      expect(
        mm(fromEdge(layout, basic, screen, true) - basic.size / 2, screen),
      ).toBeGreaterThan(5.5);
      for (const t of [...layout.targets, layout.aim])
        expect(reach(layout, t, screen, true)).toBeLessThan(THUMB_REACH);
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
    it(`are in reach, with every other button where it always is: ${screen.name}`, () => {
      const layout = layoutOn(screen, 1, 1, true),
        { away, turn } = pairOf(layout);
      expect(layout.context.shape).toBe("arc");
      // The same pad in every raid, so a hand learns it once.
      const { targets, aim } = layoutOn(screen, 1, 1, false, true);
      expect(layout.targets).toEqual(targets);
      expect(layout.aim).toEqual(aim);
      for (const b of [away, turn])
        expect(reach(layout, b, screen, true)).toBeLessThan(THUMB_REACH);
    });
    for (const [button, stick] of SETTINGS)
      it(`are clear of every button and the HUD: ${screen.name}, button ${button}, stick ${stick}`, () => {
        const layout = layoutOn(screen, button, stick, true),
          { away, turn } = pairOf(layout),
          { lift } = controlGrowth(screen.width, screen.height, true);
        expect(away.size).toBeGreaterThanOrEqual(44);
        expect(gap(away, turn)).toBeGreaterThan(20);
        for (const t of [...layout.targets, layout.aim])
          for (const b of [away, turn])
            expect(gap(b, t)).toBeGreaterThan(MIN_GAP);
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
