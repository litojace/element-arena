import { describe, expect, it } from "vitest";
import {
  footPath,
  isDense,
} from "../../apps/client/src/battle/ult-name/lettering";
import { namePalette } from "../../apps/client/src/battle/ult-name/palette";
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
