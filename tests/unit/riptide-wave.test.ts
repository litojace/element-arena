import { beforeEach, describe, expect, it, vi } from "vitest";
import { CHARACTERS, ULT_SLOT, type Zone } from "@arena/shared";
import { fxFor } from "../../apps/client/src/fx-engine";
import { inView } from "../../apps/client/src/battle/in-view";
import { breakingWave } from "../../apps/client/src/ultimate-fx/breaking-wave";
import { laneAt, laneInView } from "../../apps/client/src/ultimate-fx/lane";
import {
  DEEP,
  RIPTIDE_WAVE,
  WET,
} from "../../apps/client/src/ultimate-fx/riptide-wave";
import * as wetSheets from "../../apps/client/src/ultimate-fx/wet-sheet";
import { fakeScene } from "./ultimate-scene";

vi.mock("../../apps/client/src/ultimate-fx/breaking-wave", () => ({
  breakingWave: vi.fn(),
  behindWave: () => false,
}));
beforeEach(() => vi.mocked(breakingWave).mockClear());

/** A scene whose camera shows this much of the court. */
function sceneShowing(x: number, y: number, width: number, height: number) {
  const made = fakeScene({ held: true });
  made.scene.cameras.main.worldView = { x, y, width, height };
  return made;
}

describe("what is in view", () => {
  it("is what lies on the screen or near it", () => {
    const { scene } = sceneShowing(500, 200, 800, 400);
    expect(inView(scene, 600, 300, 700, 350)).toBe(true);
    expect(inView(scene, 440, 300, 480, 350), "just off its left").toBe(true);
    expect(inView(scene, 0, 0, 3000, 3000), "all round it").toBe(true);
    expect(inView(scene, 100, 300, 300, 350), "far left").toBe(false);
    expect(inView(scene, 1500, 300, 1600, 350), "far right").toBe(false);
    expect(inView(scene, 600, -300, 700, 0), "far above").toBe(false);
    expect(inView(scene, 600, 800, 700, 900), "far below").toBe(false);
  });

  it("is everything until the camera has a view", () => {
    expect(inView(fakeScene().scene, 9e5, 9e5, 9e5, 9e5)).toBe(true);
    expect(inView(sceneShowing(0, 0, 0, 0).scene, 9e5, 0, 9e5, 0)).toBe(true);
  });

  it("knows a lane that leans, and what stands on it", () => {
    const { scene } = sceneShowing(500, 200, 800, 400),
      down = laneAt(900, 200, Math.PI / 2, 190);
    expect(laneInView(scene, down, 0, 400)).toBe(true);
    expect(laneInView(scene, down, 600, 700)).toBe(false);
    expect(laneInView(scene, down, 600, 700, 200), "its top shows").toBe(true);
    expect(laneInView(scene, laneAt(900, 400, Math.PI, 190), 800, 900)).toBe(
      false,
    );
  });
});

describe("Riptide Wave", () => {
  const ability = CHARACTERS.tidefin.skills[ULT_SLOT],
    wave = (made: ReturnType<typeof fakeScene>) =>
      RIPTIDE_WAVE.zone(
        made.graphics(),
        {
          id: 3,
          owner: "me",
          x: 640,
          y: 360,
          radius: ability.radius,
          angle: 0,
          ability,
          color: CHARACTERS.tidefin.color,
          until: ability.duration,
        } as unknown as Zone,
        0.5,
        1000,
      );

  it("draws its wall while any of it can be seen", () => {
    wave(sceneShowing(700, 0, 1280, 720));
    expect(breakingWave).toHaveBeenCalledTimes(1);
  });

  it("keeps only its lane once it has rolled off the screen", () => {
    const made = sceneShowing(0, 0, 600, 720);
    wave(made);
    expect(breakingWave).not.toHaveBeenCalled();
    expect(made.lines.length, "the lane's edges").toBeGreaterThan(0);
  });

  it("leaves the floor dry before the second wave comes over it", () => {
    const { speed, wave: waves } = ability;
    expect(DEEP / speed + WET).toBeLessThan(waves!.second);
  });

  it("dries to the lane's very end before the last of its water goes", () => {
    const sheet = vi.spyOn(wetSheets, "wetSheet");
    // Its zone is over after one frame; near the end of what it leaves.
    wave(fakeScene({ moments: [0.98] }));
    const atTheEnd = sheet.mock.calls.filter(
      ([, , , , to]) => to === ability.range,
    );
    sheet.mockRestore();
    expect(atTheEnd).toHaveLength(1);
    const [[, , , , to, ageAt]] = atTheEnd;
    expect(ageAt(to), "1 is dry").toBeGreaterThan(0.95);
  });

  /** How high the wall stands in the frame just drawn. */
  const height = () => vi.mocked(breakingWave).mock.lastCall![2].high;
  const wall = (made: ReturnType<typeof fakeScene>, id: number, at: number) =>
    RIPTIDE_WAVE.zone(
      made.graphics(),
      {
        ...{ id, owner: "me", x: 640, y: 360, radius: ability.radius },
        ...{ angle: 0, ability, color: CHARACTERS.tidefin.color },
        until: ability.duration,
      } as unknown as Zone,
      at,
      1000,
    );

  it("rolls on from the swell of its wind-up", () => {
    const made = sceneShowing(0, 0, 1280, 720);
    RIPTIDE_WAVE.windup(
      made.graphics(),
      ability,
      ...([640, 360, 0, 900, 360, CHARACTERS.tidefin.color, 1, 900] as const),
    );
    const swell = height();
    expect(swell).toBeGreaterThan(10);
    wall(made, 3, 0);
    expect(height()).toBeCloseTo(swell, 0);
  });

  it("comes up out of the floor where there was no swell: the second", () => {
    const made = sceneShowing(0, 0, 1280, 720),
      fx = fxFor(made.scene);
    // Late by a moment, as the network can bring it.
    let last = 0;
    for (let frame = 0; frame < 12; frame++) {
      wall(made, 4, (0.01 + frame / 60) * (ability.speed / ability.range));
      const high = height();
      if (!frame) expect(high).toBeLessThan(4);
      expect(high - last, `frame ${frame}`).toBeLessThan(16);
      last = high;
      fx.time += 1000 / 60;
    }
    expect(last).toBeGreaterThan(60);
  });
});
