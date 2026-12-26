import { describe, expect, it } from "vitest";
import {
  footPath,
  isDense,
} from "../../apps/client/src/battle/ult-name/lettering";
import { namePalette } from "../../apps/client/src/battle/ult-name/palette";
import {
  boxAt,
  nameSpot,
  overlap,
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
  const plate = boxAt(300, 200, 80, 30);
  const scene = (over: Partial<SpotScene> = {}): SpotScene => ({
    plate,
    feet: 280,
    width: 160,
    height: 40,
    view: { width: 667, height: 375 },
    hud: [],
    controls: [],
    plates: [],
    names: [],
    body: boxAt(300, 247, 50, 65),
    bodies: [],
    ...over,
  });
  const boxOf = (s: SpotScene) => {
    const at = nameSpot(s);
    return boxAt(at.x, at.y, s.width, s.height);
  };
  const clearOf = (s: SpotScene) => {
    const box = boxOf(s);
    for (const other of [
      s.plate,
      ...s.hud,
      ...s.controls,
      ...s.plates,
      ...s.names,
      s.body,
      ...s.bodies,
    ])
      expect(overlap(box, other)).toBe(0);
    expect(box.top).toBeGreaterThanOrEqual(0);
    expect(box.bottom).toBeLessThanOrEqual(s.view.height);
    expect(box.left).toBeGreaterThanOrEqual(0);
    expect(box.right).toBeLessThanOrEqual(s.view.width);
    return box;
  };

  it("is right over the caster's plate when nothing is in the way", () => {
    const box = clearOf(scene());
    expect((box.left + box.right) / 2).toBe(300);
    expect(box.bottom).toBeLessThan(plate.top);
  });

  it("finds a clear place past another plate, the score, or another name", () => {
    clearOf(scene({ plates: [boxAt(300, 165, 80, 30)] }));
    clearOf(scene({ controls: [boxAt(400, 165, 60, 60)] }));
    clearOf(scene({ names: [boxAt(300, 160, 160, 40)] }));
    const high = boxAt(300, 70, 80, 30);
    clearOf(
      scene({
        plate: high,
        feet: 150,
        body: boxAt(300, 117, 50, 65),
        hud: [{ left: 200, right: 460, top: 0, bottom: 50 }],
      }),
    );
  });

  it("does not stand on another fighter where there is room beside it", () => {
    clearOf(scene({ bodies: [boxAt(300, 150, 50, 65)] }));
  });

  it("stays by its caster: no other fighter is nearer to it", () => {
    // Another fighter's plate right above: past it, the name would be theirs.
    const s = scene({
      plates: [boxAt(300, 100, 80, 30)],
      bodies: [boxAt(300, 147, 50, 65)],
    });
    const box = clearOf(s);
    const away = (b: { top: number; bottom: number }) =>
      Math.max(0, b.top - box.bottom, box.top - b.bottom);
    expect(Math.min(away(s.plate), away(s.body))).toBeLessThan(10);
  });

  it("stays in the view for a caster in the corner", () => {
    clearOf(
      scene({
        plate: boxAt(45, 20, 80, 30),
        feet: 100,
        body: boxAt(45, 67, 50, 65),
      }),
    );
  });
});
