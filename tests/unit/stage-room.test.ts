import { describe, expect, it } from "vitest";
import {
  lobbyFraming,
  lobbyPad,
  previewCanvas,
  sceneDensityFor,
} from "../../apps/client/src/shop-preview-layout";
import {
  roomFor,
  sceneView,
  shownPast,
  widerRoom,
} from "../../apps/client/src/stage-scene/stage-room";

// A worn entrance or victory plays on a canvas of its own behind the
// fighter's (scene-canvas.ts), which must show the same world in the same
// place, as far as the scene reaches and the screen shows.
const FRAME = lobbyFraming(true);
const EVERYWHERE = { left: 1e4, right: 1e4, top: 1e4, bottom: 1e4 };
/** Your fighter's canvas (CSS px), as the devices lay it out. */
const STAGES = [
  { name: 'iPad 13"', width: 910, height: 1144, density: 2 },
  { name: "iPhone 17 Pro Max", width: 427, height: 537, density: 3 },
  { name: "iPhone SE", width: 322, height: 404, density: 2 },
  { name: "desktop at 125%", width: 728, height: 915, density: 1.25 },
];
const nova = lobbyPad({ entrance: "nova-entrance" }, true);

describe("a worn scene's canvas on the Lobby's stage", () => {
  for (const stage of STAGES)
    it(`shows the fighter's world in its place on an ${stage.name}`, () => {
      const main = previewCanvas(FRAME, stage, stage.density),
        unit = (main.resolution * stage.width) / main.width,
        room = roomFor(nova, FRAME.pad, unit, {
          ...EVERYWHERE,
          // A screen that ends in the middle of the scene, on one side, and
          // one that ends inside the fighter's canvas.
          right: 71,
          top: -90,
        }),
        density = sceneDensityFor(nova, unit, stage.density),
        view = sceneView(stage, FRAME, unit, density, room);
      expect(room.right).toBe(128);
      expect(room.top).toBe(-64);
      for (const at of [
        { x: 0, y: 0 },
        { x: FRAME.x, y: FRAME.y },
        { x: 431.7, y: 388.2 },
      ]) {
        // From the corner of the fighter's box (CSS px), on its canvas...
        const fighter = {
          x:
            (((at.x - FRAME.x) * main.resolution + main.width / 2) *
              stage.width) /
            main.width,
          y:
            (((at.y - FRAME.cameraY) * main.resolution + main.height / 2) *
              stage.height) /
            main.height,
        };
        // ...and on the scene's, whose box has the room more (lobby.css).
        const across = stage.width + room.left + room.right,
          down = stage.height + room.top + room.bottom;
        const scene = {
          x:
            (((at.x - view.centerX) * view.zoom + view.width / 2) * across) /
              view.width -
            room.left,
          y:
            (((at.y - view.centerY) * view.zoom + view.height / 2) * down) /
              view.height -
            room.top,
        };
        expect(Math.abs(scene.x - fighter.x)).toBeLessThan(0.5);
        expect(Math.abs(scene.y - fighter.y)).toBeLessThan(0.5);
      }
    });

  it("holds the whole scene where the screen shows it all", () => {
    const room = roomFor(nova, FRAME.pad, 2, EVERYWHERE);
    expect(room).toEqual({
      left: (nova.x - FRAME.pad.x) * 2,
      right: (nova.x - FRAME.pad.x) * 2,
      top: (nova.top - FRAME.pad.top) * 2,
      bottom: (nova.bottom - FRAME.pad.bottom) * 2,
    });
  });

  it("reaches a little past the screen while the camera moves the stage", () => {
    // The Lobby's camera steps back under a scene taller than the room over
    // the fighter: up to a few px a frame, and the canvas is measured first.
    const reach = (top: number, camera: boolean) =>
      roomFor(nova, FRAME.pad, 2, { ...EVERYWHERE, top }, camera).top;
    for (const top of [-31, -4, 0, 1, 63, 64, 65])
      expect(
        reach(top, true) - top,
        `${top} px over it`,
      ).toBeGreaterThanOrEqual(32);
    // A stage that stands still needs none: more pixels for nothing.
    expect(reach(64, false)).toBe(64);
  });

  it("draws a scene as finely as the screen, within the pixel budget", () => {
    // Small on an iPhone SE; two screens large on a 13" iPad.
    expect(sceneDensityFor(nova, 322 / 650, 2)).toBe(2);
    const wide = sceneDensityFor(nova, 1.4, 2);
    expect(wide).toBeLessThan(1.4);
    expect(
      (480 + 2 * nova.x) * (500 + nova.top + nova.bottom) * (1.4 * wide) ** 2,
    ).toBeCloseTo(4_500_000, 0);
  });

  it("knows how far the screen shows past the fighter's canvas", () => {
    expect(
      shownPast(
        { left: 100, right: 500, top: -80, bottom: 420, width: 400 },
        400,
        { width: 800, height: 400 },
      ),
    ).toEqual({ left: 100, right: 300, top: -80, bottom: -20 });
    // The same picture of a stage twice as large, scaled down by half while
    // the row makes room: twice as many of its own px to the screen's edges.
    expect(
      shownPast(
        { left: 100, right: 500, top: -80, bottom: 420, width: 400 },
        800,
        { width: 800, height: 400 },
      ),
    ).toEqual({ left: 200, right: 600, top: -160, bottom: -40 });
  });

  it("never shrinks under a scene, and starts from what it asks", () => {
    const less = { left: 64, right: 128, top: -64, bottom: 0 },
      more = { left: 128, right: 64, top: 0, bottom: 64 };
    expect(widerRoom(undefined, less)).toEqual(less);
    expect(widerRoom(less, more)).toEqual({
      left: 128,
      right: 128,
      top: 0,
      bottom: 64,
    });
  });
});
