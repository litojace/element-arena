import { describe, expect, it, vi } from "vitest";
import { CHARACTERS, ULT_SLOT } from "@arena/shared";
import * as burning from "../../apps/client/src/fire/burning";
import { fxFor } from "../../apps/client/src/fx-engine";
import * as drake from "../../apps/client/src/ultimate-fx/fire-drake";
import { lavaFloor } from "../../apps/client/src/ultimate-fx/lava-floor";
import { SUNFIRE_PILLAR } from "../../apps/client/src/ultimate-fx/sunfire-pillar";
import { viewTop } from "../../apps/client/src/ultimate-fx/view-top";
import { FIRE } from "../../apps/client/src/fire/tones";
import { FIRE_SHEETS } from "./fire-boxes";
import { area, paper } from "./flat-shapes";
import { fakeScene } from "./ultimate-scene";

vi.mock("../../apps/client/src/fire/burning", { spy: true });
vi.mock("../../apps/client/src/ultimate-fx/fire-drake", { spy: true });

/**
 * Found on the films of 26 Dec: the pillar left the floor with its foot cut
 * flat and a pale line across it, the drake was cut off at the column's side,
 * and the crust shrank to specks.
 */
const ability = CHARACTERS.cindrake.skills[ULT_SLOT]!,
  zone = {
    ...{ id: 7, owner: "me", x: 500, y: 400, radius: ability.radius },
    ...{ born: 0, until: ability.duration, nextTick: 0, ability },
    color: CHARACTERS.cindrake.color,
  };
/** Every frame of its burning, 60 a second: the column and the drake in it. */
function wholePillar() {
  const { scene, graphics } = fakeScene({ held: true }),
    frames = Math.floor(ability.duration * 60);
  vi.mocked(burning.fireColumn).mockClear();
  vi.mocked(drake.fireDrake).mockClear();
  for (let i = 0; i < frames; i++) {
    fxFor(scene).time += 1000 / 60;
    SUNFIRE_PILLAR.zone(graphics(), zone, i / frames, (i * 1000) / 60);
  }
  return {
    columns: vi.mocked(burning.fireColumn).mock.calls.map(([, c]) => c),
    drakes: vi.mocked(drake.fireDrake).mock.calls.map(([, path]) => path),
    top: viewTop(scene, zone.y),
  };
}

describe("Sunfire Pillar", () => {
  it("has a torn end for whenever it is off the floor", () => {
    const { columns } = wholePillar(),
      floor = Math.max(...columns.map((c) => c.foot)),
      off = columns.filter((c) => c.foot < floor - 0.01);
    expect(off.length).toBeGreaterThan(10);
    expect(off.every((c) => c.loose)).toBe(true);
    // Standing, it has its foot.
    expect(columns.filter((c) => !c.loose).length).toBeGreaterThan(60);
  });

  it("draws that end from a picture of its own, for every beat", () => {
    const { scene } = fakeScene(),
      fx = fxFor(scene),
      put = vi.spyOn(fx, "picture").mockImplementation(() => undefined);
    for (const loose of [true, false]) {
      put.mockClear();
      for (let time = 0; time < 2000; time += 20)
        burning.fireColumn(fx, {
          ...{ x: 0, foot: 300, top: 0, half: 40, time, depth: 2, loose },
          tones: FIRE,
        });
      const ends = new Set(
        put.mock.calls
          .map(([p]) => String(p.frame))
          .filter((name) => !name.startsWith("column")),
      );
      expect(ends.size).toBe(10);
      for (const name of ends) {
        expect(name).toMatch(loose ? /^torn-/ : /^footing-/);
        expect(FIRE_SHEETS.molten[name], name).toBeDefined();
      }
    }
  });

  it("is seen through only when it is all but out of the picture", () => {
    const { columns, top } = wholePillar(),
      floor = Math.max(...columns.map((c) => c.foot));
    for (const { foot, alpha = 1 } of columns)
      if ((foot - top) / (floor - top) > 0.2) expect(alpha).toBe(1);
  });

  it("has its drake wind clear of the column's own flames", () => {
    const { columns, drakes } = wholePillar(),
      // The column's flames lick out to about one and a half of its half.
      licks = 1.5 * Math.max(...columns.map((c) => c.half));
    expect(drakes.length).toBeGreaterThan(20);
    for (const { round } of drakes) expect(round).toBeGreaterThan(licks);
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
