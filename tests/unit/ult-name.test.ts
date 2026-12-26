import { describe, expect, it } from "vitest";
import {
  footPath,
  isDense,
} from "../../apps/client/src/battle/ult-name/lettering";
import { namePalette } from "../../apps/client/src/battle/ult-name/palette";
import {
  boxAt,
  MIN_SHRINK,
  nameSpot,
  SPOT_GAP,
  type SpotScene,
} from "../../apps/client/src/battle/ult-name/spot";
import {
  TOUCHES,
  ULT_TOUCH,
} from "../../apps/client/src/battle/ult-name/touches";
import { CHARACTERS } from "../../packages/shared/src/index";

const lightness = (hsl: string) => Number(hsl.match(/(\d+)%\)$/)![1]);
const saturation = (hsl: string) => Number(hsl.match(/ (\d+)% /)![1]);

describe("an ultimate's lettering", () => {
  it("has a touch for every champion, each its own", () => {
    expect(new Set(Object.values(ULT_TOUCH)).size).toBe(
      Object.keys(CHARACTERS).length,
    );
    expect(Object.keys(ULT_TOUCH).sort()).toEqual(
      Object.keys(CHARACTERS).sort(),
    );
    expect([...new Set(Object.values(ULT_TOUCH))].sort()).toEqual(
      Object.keys(TOUCHES).sort(),
    );
  });

  it("cuts end where they start, so the pattern repeats without a jump", () => {
    for (const [id, { cut }] of Object.entries(TOUCHES)) {
      const last = cut.steps.at(-1)!;
      expect(last.slice(-2), id).toEqual([cut.period, 0]);
    }
  });

  it("the foot covers the whole name, from the cut down", () => {
    const path = footPath(
      {
        period: 10,
        steps: [
          [5, 4],
          [10, 0],
        ],
      },
      25,
      30,
      60,
    );
    const xs = [...path.matchAll(/[ML](-?[\d.]+)/g)].map((m) => Number(m[1]));
    expect(Math.min(...xs)).toBeLessThanOrEqual(0);
    expect(Math.max(...xs)).toBeGreaterThanOrEqual(25);
    expect(path).toMatch(/V60H-10Z$/);
  });

  it("knows the scripts whose strokes are dense", () => {
    expect(["满月", "サンダー", "보름달"].map(isDense)).toEqual([
      true,
      true,
      true,
    ]);
    expect(["Full Moon", "Thương Chân Trời"].map(isDense)).toEqual([
      false,
      false,
    ]);
  });

  it("keeps every champion's foot off the ink and off the cream", () => {
    for (const c of Object.values(CHARACTERS)) {
      const p = namePalette(c.color);
      expect(lightness(p.foot), c.id).toBeGreaterThanOrEqual(65);
      expect(lightness(p.foot), c.id).toBeLessThanOrEqual(78);
      expect(lightness(p.side), c.id).toBeLessThan(lightness(p.foot) - 20);
      expect(lightness(p.light), c.id).toBeGreaterThan(lightness(p.foot));
    }
  });

  it("leaves a grey skin's name grey", () => {
    expect(saturation(namePalette(0x808080).foot)).toBe(0);
  });
});

describe("where an ultimate's name goes", () => {
  const scene = (over: Partial<SpotScene> = {}): SpotScene => ({
    anchor: { x: 300, top: 185 },
    width: 160,
    height: 40,
    viewWidth: 667,
    hud: [],
    names: [],
    lift: null,
    ease: 1,
    ...over,
  });
  const boxOf = (s: SpotScene) => {
    const at = nameSpot(s);
    return boxAt(at.x, at.y, s.width * at.shrink, s.height * at.shrink);
  };
  const score = { left: 200, right: 460, top: 0, bottom: 50 };

  it("is centered right over its caster's plate, wherever the caster goes", () => {
    for (const anchor of [
      { x: 300, top: 185 },
      { x: 420, top: 240 },
    ]) {
      const at = nameSpot(scene({ anchor }));
      expect(at.x).toBe(anchor.x);
      expect(boxOf(scene({ anchor })).bottom).toBe(anchor.top - SPOT_GAP);
      expect(at.shrink).toBe(1);
    }
  });

  it("slides in at the view's edge just enough to stay whole", () => {
    expect(boxOf(scene({ anchor: { x: 20, top: 185 } })).left).toBe(0);
    expect(boxOf(scene({ anchor: { x: 650, top: 185 } })).right).toBe(667);
  });

  it("steps up over the names already there, still over its caster", () => {
    const first = boxOf(scene()),
      second = boxOf(scene({ anchor: { x: 340, top: 190 }, names: [first] }));
    expect(second.bottom).toBe(first.top - SPOT_GAP);
    expect((second.left + second.right) / 2).toBe(340);
    // And over the next, when that is where the step up leads.
    const third = boxOf(
      scene({ anchor: { x: 320, top: 188 }, names: [second, first] }),
    );
    expect(third.bottom).toBe(second.top - SPOT_GAP);
  });

  it("moves to a new line bit by bit, never at once", () => {
    const names = [boxAt(300, 160, 160, 40)];
    const at = nameSpot(scene({ names, lift: 0, ease: 0.25 }));
    const whole = nameSpot(scene({ names })).lift;
    expect(at.lift).toBeCloseTo(whole / 4);
  });

  it("shrinks where there is no room under the score, on the same foot", () => {
    const s = scene({ anchor: { x: 300, top: 90 }, hud: [score] }),
      box = boxOf(s);
    expect(box.top).toBeCloseTo(score.bottom + SPOT_GAP);
    expect(box.bottom).toBeCloseTo(90 - SPOT_GAP);
  });

  it("comes down over the plate only past its smallest size", () => {
    const s = scene({ anchor: { x: 300, top: 60 }, hud: [score] }),
      box = boxOf(s);
    expect(nameSpot(s).shrink).toBe(MIN_SHRINK);
    expect(box.top).toBeCloseTo(score.bottom + SPOT_GAP);
  });

  it("slides under the score as the caster walks there, and never jumps", () => {
    let last: number | null = null;
    for (let x = 60; x < 400; x++) {
      const { y } = nameSpot(scene({ anchor: { x, top: 60 }, hud: [score] }));
      if (last !== null) expect(Math.abs(y - last)).toBeLessThanOrEqual(2.01);
      last = y;
    }
  });
});
