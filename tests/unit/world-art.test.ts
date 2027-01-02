import { describe, expect, it } from "vitest";

import { MODELED_ARENAS } from "../../apps/client/src/courts/modeled-raid";
import { RAID_BOSS_ARENA } from "../../apps/client/src/raid-arena-art";
import {
  RAID_OVERSCROLL,
  raidCameraView,
} from "../../apps/client/src/raid-camera";
import {
  RAID_WORLDS,
  WORLD,
  WORLD_DENSITY,
} from "../../apps/client/src/world-art";

describe("the raid worlds painted in code", () => {
  it("every boss's arena has a model or a painter, never both: no old look is left behind a new one", () => {
    expect(
      [...Object.keys(MODELED_ARENAS), ...Object.keys(RAID_WORLDS)].sort(),
    ).toEqual(Object.values(RAID_BOSS_ARENA).sort());
  });

  it("each world is centred on the court and reaches past every landscape view", () => {
    expect(WORLD.x + WORLD.width / 2).toBe(800);
    expect(WORLD.y + WORLD.height / 2).toBe(450);
    // The widest the raid camera ever looks: the whole court below its HUD
    // (raid-camera.ts), on phones, tablets and desktops in landscape.
    const screens = [
      [667, 375],
      [844, 390],
      [852, 393],
      [932, 430],
      [844, 280],
      [1024, 500],
      [1280, 589],
      [1280, 720],
      [1440, 900],
      [1280, 1024],
      [1024, 768],
      [1180, 820],
      [1366, 1024],
      [1720, 1392],
      [2560, 1080],
      [3440, 1440],
    ];
    for (const [w, h] of screens)
      for (const hud of [0, 40, 64]) {
        const v = raidCameraView(w, h, hud);
        const hw = w / v.zoomX / 2,
          hh = h / v.zoomY / 2;
        const at = `${w}x${h} (HUD ${hud})`;
        expect(v.x - hw, at).toBeGreaterThanOrEqual(WORLD.x);
        expect(v.x + hw, at).toBeLessThanOrEqual(WORLD.x + WORLD.width);
        expect(v.y - hh, at).toBeGreaterThanOrEqual(WORLD.y);
        expect(v.y + hh, at).toBeLessThanOrEqual(WORLD.y + WORLD.height);
      }
    // The follow camera looks RAID_OVERSCROLL past every wall.
    expect(-WORLD.y).toBeGreaterThanOrEqual(RAID_OVERSCROLL * 3);
  });

  it("paints no more than the camera can show (owner, 5 Dec 2026)", () => {
    // Under two thirds of the 3600 x 2700 it used to paint.
    expect(WORLD.width * WORLD.height).toBeLessThanOrEqual(3600 * 1800);
  });

  it("the painting round the court stays one texture of about 8 MB", () => {
    const px =
      Math.round(WORLD.width * WORLD_DENSITY) *
      Math.round(WORLD.height * WORLD_DENSITY);
    expect(px * 4).toBeLessThanOrEqual(8_000_000);
  });

  it("each world names the colour it fades to at its edges", () => {
    for (const [id, w] of Object.entries(RAID_WORLDS))
      expect(w.edge, id).toMatch(/^rgba\(\d+,\d+,\d+,1\)$/);
  });
});
