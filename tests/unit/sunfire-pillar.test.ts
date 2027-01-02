import { describe, expect, it, vi } from "vitest";
import { coverWithFront } from "./cover-at";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { fighterDepth } from "../../apps/client/src/battle/scene-draw";
import { fxFor, STAND_STEP } from "../../apps/client/src/fx-engine";
import { lavaFloor } from "../../apps/client/src/ultimate-fx/lava-floor";
import * as tornado from "../../apps/client/src/ultimate-fx/fire-tornado";
import { SUNFIRE_PILLAR } from "../../apps/client/src/ultimate-fx/sunfire-pillar";
import { viewTop } from "../../apps/client/src/ultimate-fx/view-top";
import { area, paper } from "./flat-shapes";
import { fakeScene } from "./ultimate-scene";

vi.mock("../../apps/client/src/ultimate-fx/fire-tornado", { spy: true });

const ability = CHARACTERS.cindrake.skills[ULT_SLOT]!,
  zone = {
    ...{ id: 7, owner: "me", x: 500, y: 400, radius: ability.radius },
    ...{ born: 0, until: ability.duration, nextTick: 0, ability },
    color: CHARACTERS.cindrake.color,
  };
/** Its tornado in every frame, 60 a second, warning and all. */
function wholePillar(reduced = false) {
  const { scene, graphics } = fakeScene({ held: true }),
    fx = fxFor(scene),
    frames = Math.floor(ability.duration * 60);
  vi.spyOn(fx, "reduced", "get").mockReturnValue(reduced);
  vi.mocked(tornado.fireTornado).mockClear();
  for (let i = 0; i < frames; i++) {
    fx.time += 1000 / 60;
    SUNFIRE_PILLAR.zone(graphics(), zone, i / frames, (i * 1000) / 60);
  }
  return vi.mocked(tornado.fireTornado).mock.calls.map(([, , , t]) => t);
}

describe("Sunfire Pillar", () => {
  it("comes down to the floor as its warning ends, and rises as it goes", () => {
    const tips = wholePillar().map((t) => t.tip),
      lands = tips.findIndex((tip) => tip < 0.01),
      goes = tips.findIndex((tip, i) => i > lands && tip > 0.01),
      warned = (ability.tickDelay ?? 0.25) * 60;
    expect(Math.abs(lands - warned)).toBeLessThan(2);
    for (let i = 1; i < lands; i++)
      expect(tips[i]).toBeLessThanOrEqual(tips[i - 1]);
    // It stands until its last moments, then leaves the floor for good.
    expect(goes).toBeGreaterThan(tips.length - 20);
    for (let i = goes + 1; i < tips.length; i++)
      expect(tips[i]).toBeGreaterThan(tips[i - 1]);
  });

  it("stands in the middle of its lava, its foot well inside it", () => {
    const standing = wholePillar().filter((t) => !t.pointed);
    expect(standing.length).toBeGreaterThan(60);
    for (const t of standing) {
      const wide = new tornado.Funnel(t).half(0);
      expect(t.x).toBe(zone.x);
      expect(Math.abs(t.foot - zone.y)).toBeLessThan(zone.radius * 0.25);
      expect(wide).toBeGreaterThan(zone.radius * 0.2);
      expect(wide).toBeLessThan(zone.radius * 0.8);
    }
  });

  it("stands still with less motion, and only fades in and out", () => {
    const all = wholePillar(true);
    expect(new Set(all.map((t) => t.time))).toEqual(new Set([0]));
    expect(all.every((t) => t.tip === 0)).toBe(true);
  });
});

describe("the crust on a floor of lava", () => {
  /** Its plates, six corners each: how large, and in which colour. */
  const plates = (crust: number) => {
    const { g, shapes } = paper(),
      fx = { floorSolid: g, lavish: true };
    lavaFloor(fx as any, 0, 0, 90, 0, 1, 3, { crust });
    const floor = shapes.find((s) => s.points.length !== 6)!;
    return shapes
      .filter((s) => s.points.length === 6)
      .map(({ points, color }) => ({ size: area(points), color, floor }));
  };
  const whole = plates(1).map((p) => p.size);

  it("goes at its own size, never as specks", () => {
    expect(whole.length).toBeGreaterThan(5);
    for (let crust = 0.98; crust > 0; crust -= 0.02)
      plates(crust).forEach(({ size }, i) =>
        expect(size, `${crust.toFixed(2)} left`).toBeCloseTo(whole[i]),
      );
    expect(plates(0)).toEqual([]);
  });

  it("leaves a cold floor with no shape on another of its own tone", () => {
    const { g, shapes } = paper();
    lavaFloor({ floorSolid: g, lavish: true } as any, 0, 0, 90, 0, 0.5, 3, {
      crust: 0,
    });
    // Its crusted shore and the floor inside it.
    expect(shapes).toHaveLength(2);
  });

  it("is the dark floor's own tone before it is seen through", () => {
    const tones = new Set(plates(0.05).map((p) => p.color));
    // Plate, its shade and the floor: one tone.
    expect(tones.size).toBe(1);
  });
});

describe("the top of the picture", () => {
  const scene = (top?: number) =>
    ({ cameras: { main: { worldView: { y: top } } } }) as any;
  it("is over what is seen however tall the window: a burr falls in", () => {
    for (const top of [-300, -120, 0, 250])
      for (let y = Math.max(0, top); y < 900; y += 50)
        expect(viewTop(scene(top), y), `${y} under ${top}`).toBeLessThan(
          top - 30,
        );
  });
  it("is well over a mark at the very top, or with no camera", () => {
    expect(viewTop(scene(300), 310)).toBe(150);
    expect(viewTop(scene(), 700)).toBe(60);
  });
});

it("its fire lies between the stones behind it and before it, however near a block is", () => {
  // Just past a block's front edge the rows things stand on are hardly apart
  // in depth, and which two are depends on where a row begins.
  for (let y = zone.y; y < zone.y + STAND_STEP; y += 3)
    for (let edge = y - 40; edge < y + 40; edge += 2) {
      const { scene, graphics } = fakeScene({ held: true }),
        fx = fxFor(scene),
        strip = vi.spyOn(fx, "strip");
      fx.setOccluders([coverWithFront(edge)], fighterDepth);
      vi.mocked(tornado.fireTornado).mockClear();
      SUNFIRE_PILLAR.zone(graphics(), { ...zone, y }, 0.4, 1000);
      const [, behind, before] = vi.mocked(tornado.fireTornado).mock.calls[0],
        at = `at ${y}, a block at ${edge}`,
        fire = strip.mock.calls[0][0].depth;
      expect(fire, at).toBeGreaterThan((behind as any).depth);
      expect(fire, at).toBeLessThan((before as any).depth);
    }
});
