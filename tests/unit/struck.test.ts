import { describe, expect, it } from "vitest";
import { drawnByBeam, reachInto } from "../../apps/client/src/skill-fx/struck";
import { fxFor } from "../../apps/client/src/fx-engine";
import { fakeScene } from "./ultimate-scene";

/** A beam fired from the middle to the right that ended 200 px away. */
const FROM = { x: 0, y: 0 },
  LONG = 200;
type Scene = ReturnType<typeof fakeScene>["scene"];
const hitAt = (scene: Scene, x: number, y = 0, at?: () => typeof FROM) =>
  drawnByBeam(scene, x, y, 0xffffff, () => {}, at);
const tip = (scene: Scene, since = fxFor(scene).time) =>
  reachInto(scene, FROM, 0, LONG, since);

describe("a beam is drawn into whoever stops it", () => {
  it("ends where the server ended it when it hit nobody", () => {
    expect(tip(fakeScene().scene)).toBe(LONG);
  });
  it("reaches past the middle of whoever it hit, at whose edge it ended", () => {
    const { scene } = fakeScene();
    hitAt(scene, 238);
    expect(tip(scene)).toBeGreaterThan(238);
  });
  it("stays in them as they are thrown back, but never chases them far", () => {
    const { scene } = fakeScene(),
      them = { x: 238, y: 0 };
    hitAt(scene, 238, 0, () => them);
    them.x = 270;
    expect(tip(scene)).toBeGreaterThan(270);
    them.x = 900;
    expect(tip(scene)).toBeLessThanOrEqual(LONG + 90);
  });
  it("leaves out a hit somewhere else, and one of an earlier shot", () => {
    const { scene } = fakeScene();
    hitAt(scene, 238, 300);
    expect(tip(scene)).toBe(LONG);
    hitAt(scene, 238);
    expect(tip(scene, fxFor(scene).time + 500)).toBe(LONG);
  });
});
