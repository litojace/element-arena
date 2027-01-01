import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import { fighterDepth } from "../../apps/client/src/battle/scene-draw";
import { fxFor, STAND_STEP } from "../../apps/client/src/fx-engine";
import * as drake from "../../apps/client/src/ultimate-fx/fire-drake";
import { lavaFloor } from "../../apps/client/src/ultimate-fx/lava-floor";
import * as tornado from "../../apps/client/src/ultimate-fx/fire-tornado";
import { SUNFIRE_PILLAR } from "../../apps/client/src/ultimate-fx/sunfire-pillar";
import { viewTop } from "../../apps/client/src/ultimate-fx/view-top";
import { area, paper } from "./flat-shapes";
import { fakeScene } from "./ultimate-scene";

vi.mock("../../apps/client/src/ultimate-fx/fire-tornado", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/fire-drake", { spy: true });

const ability = CHARACTERS.cindrake.skills[ULT_SLOT]!,
  zone = {
    ...{ id: 7, owner: "me", x: 500, y: 400, radius: ability.radius },
    ...{ born: 0, until: ability.duration, nextTick: 0, ability },
    color: CHARACTERS.cindrake.color,
  };
/** Every frame of it, 60 a second, warning and all: the tornado, and its drake
 * (its path, how far its head is, how much of it is seen). */
function wholePillar(reduced = false) {
  const { scene, graphics } = fakeScene({ held: true }),
    fx = fxFor(scene),
    frames = Math.floor(ability.duration * 60);
  vi.spyOn(fx, "reduced", "get").mockReturnValue(reduced);
  vi.mocked(tornado.fireTornado).mockClear();
  vi.mocked(drake.fireDrake).mockClear();
  for (let i = 0; i < frames; i++) {
    fx.time += 1000 / 60;
    SUNFIRE_PILLAR.zone(graphics(), zone, i / frames, (i * 1000) / 60);
  }
  return {
    tornadoes: vi.mocked(tornado.fireTornado).mock.calls.map(([, , , t]) => t),
    drakes: vi
      .mocked(drake.fireDrake)
      .mock.calls.filter(([, , , half]) => half === "before")
      .map(([, path, head, , size, seen]) => ({ path, head, size, seen })),
  };
}

describe("Sunfire Pillar", () => {
  it("comes down to the floor as its warning ends, and rises as it goes", () => {
    const tips = wholePillar().tornadoes.map((t) => t.tip),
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
    const standing = wholePillar().tornadoes.filter((t) => !t.pointed);
    expect(standing.length).toBeGreaterThan(60);
    for (const t of standing) {
      const wide = new tornado.Funnel(t).half(0);
      expect(t.x).toBe(zone.x);
      expect(Math.abs(t.foot - zone.y)).toBeLessThan(zone.radius * 0.25);
      expect(wide).toBeGreaterThan(zone.radius * 0.2);
      expect(wide).toBeLessThan(zone.radius * 0.8);
    }
  });

  it("has a drake that climbs on and on, for as long as it burns", () => {
    const { drakes, tornadoes } = wholePillar(),
      standing = tornadoes.filter((t) => t.winds);
    expect(drakes.length).toBeGreaterThan(100);
    expect(drakes.length).toBeGreaterThanOrEqual(standing.length - 1);
    for (let i = 1; i < drakes.length; i++) {
      const up = drakes[i].head - drakes[i - 1].head;
      expect(up, `frame ${i}`).toBeGreaterThan(0);
      // At no moment does it jump.
      expect(up, `frame ${i}`).toBeLessThan(0.08);
    }
  });

  it("has its drake wind clear of the tornado's sides", () => {
    const { drakes, tornadoes } = wholePillar(),
      { path } = drakes[60],
      funnel = new tornado.Funnel(tornadoes[tornadoes.length >> 1]);
    for (let k = 0.05; k < 1; k += 0.01) {
      const { x, front } = path(k);
      // Right at its side it is past the funnel's edge there.
      if (Math.abs(front) > 0.1) continue;
      expect(Math.abs(x - zone.x), `at ${k.toFixed(2)}`).toBeGreaterThan(
        funnel.half(k * 330),
      );
    }
  });

  it("holds its drake still with less motion, and only fades it in", () => {
    const { drakes } = wholePillar(true);
    expect(new Set(drakes.map((d) => d.head)).size).toBe(1);
    expect(drakes[0].seen).toBeLessThan(0.2);
    expect(drakes.at(-1)!.seen).toBe(1);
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

it("its fire lies between the drake's two halves, however near a block is", () => {
  // Just past a block's front edge the rows things stand on are hardly apart
  // in depth, and which two are depends on where a row begins.
  for (let y = zone.y; y < zone.y + STAND_STEP; y += 3)
    for (let edge = y - 40; edge < y + 40; edge += 2) {
      const { scene, graphics } = fakeScene({ held: true }),
        fx = fxFor(scene),
        strip = vi.spyOn(fx, "strip");
      fx.setOccluders([edge], fighterDepth);
      vi.mocked(tornado.fireTornado).mockClear();
      SUNFIRE_PILLAR.zone(graphics(), { ...zone, y }, 0.4, 1000);
      const [, behind, before] = vi.mocked(tornado.fireTornado).mock.calls[0],
        at = `at ${y}, a block at ${edge}`,
        fire = strip.mock.calls[0][0].depth;
      expect(fire, at).toBeGreaterThan((behind as any).depth);
      expect(fire, at).toBeLessThan((before as any).depth);
    }
});

it("covers nobody as it goes up, with the drake's tail hanging under it", () => {
  // At its foot, a little behind it: where the tail passes last.
  const fighter = { x: zone.x + 20, y: zone.y - 10 };
  let drawn = 0;
  for (let left = 0.3; left > 0; left -= 0.01) {
    const { scene, graphics } = fakeScene({ held: true }),
      fx = fxFor(scene);
    fx.setOccluders([], fighterDepth);
    vi.spyOn(fx, "fighters").mockImplementation(function* () {
      yield fighter as any;
    });
    vi.mocked(drake.fireDrake).mockClear();
    SUNFIRE_PILLAR.zone(graphics(), zone, 1 - left, 1000);
    for (const [layer] of vi.mocked(drake.fireDrake).mock.calls) {
      drawn++;
      expect((layer as any).depth, `${left.toFixed(2)} left`).toBeLessThan(
        fighterDepth(fighter.y),
      );
    }
  }
  expect(drawn).toBeGreaterThan(0);
});
