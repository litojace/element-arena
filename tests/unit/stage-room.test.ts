import { describe, expect, it } from "vitest";
import {
  lobbyFraming,
  lobbyPad,
  previewCanvas,
} from "../../apps/client/src/shop-preview-layout";
import {
  NO_ROOM,
  roomFor,
  shownPast,
  widerRoom,
  withRoom,
  type StageRoom,
} from "../../apps/client/src/stage-room";

// The Lobby's canvas is the fighter's own size at rest and grows for a scene
// while it plays (stage-room.ts). Nobody may see it grow: every point of the
// stage keeps its place on the screen and its sharpness.
const FRAME = lobbyFraming(true);
const EVERYWHERE = { left: 1e4, right: 1e4, top: 1e4, bottom: 1e4 };
/** Your fighter's canvas at rest (CSS px), as the devices lay it out. */
const STAGES = [
  { name: 'iPad 13"', width: 910, height: 1144, density: 2 },
  { name: "iPhone 17 Pro Max", width: 427, height: 537, density: 3 },
  { name: "iPhone SE", width: 322, height: 404, density: 2 },
  { name: "desktop at 125%", width: 728, height: 915, density: 1.25 },
  { name: "desktop at 150%", width: 728, height: 915, density: 1.5 },
];
const nova = lobbyPad({ entrance: "nova-entrance" }, true);

/** Where a point of the rig's world shows, from the box's corner at rest. */
function shows(
  stage: (typeof STAGES)[number],
  room: StageRoom,
  point: { x: number; y: number },
) {
  const rest = previewCanvas(FRAME, stage, stage.density),
    c = withRoom(rest, stage.width, room),
    // As the stage's camera draws it (shop-preview.ts update).
    px = (point.x - FRAME.x - c.shiftX) * rest.resolution + c.width / 2,
    py = (point.y - FRAME.cameraY - c.shiftY) * rest.resolution + c.height / 2,
    // The box the canvas fills (lobby.css): grown and moved by the room.
    box = {
      width: stage.width + room.left + room.right,
      height: stage.height + room.top + room.bottom,
    };
  return {
    x: (px * box.width) / c.width - room.left,
    y: (py * box.height) / c.height - room.top,
    density: [c.width / box.width, c.height / box.height],
  };
}

describe("a scene's room on the Lobby's canvas", () => {
  for (const stage of STAGES)
    it(`moves no point of the fighter and keeps it as sharp on an ${stage.name}`, () => {
      const unit = stage.width / FRAME.width,
        room = roomFor(nova, FRAME.pad, unit, {
          ...EVERYWHERE,
          // A screen that ends in the middle of the scene, on one side, and
          // one that ends inside the canvas at rest.
          right: 71,
          top: -90,
        });
      expect(room.right).toBe(128);
      expect(room.top).toBeLessThan(0);
      for (const point of [
        { x: 0, y: 0 },
        { x: FRAME.x, y: FRAME.y },
        { x: 431.7, y: 388.2 },
      ]) {
        const before = shows(stage, NO_ROOM, point),
          during = shows(stage, room, point);
        // Exact on a phone or tablet. A desktop at 125% has boxes that end
        // inside a screen pixel, which no canvas matches, at rest or not.
        const digits = Number.isInteger(stage.density) ? 6 : 1;
        expect(during.x).toBeCloseTo(before.x, digits);
        expect(during.y).toBeCloseTo(before.y, digits);
        expect(during.density[0]).toBeCloseTo(stage.density, 2);
        expect(during.density[1]).toBeCloseTo(stage.density, 2);
      }
    });

  it("holds the whole scene where the screen shows it all", () => {
    const unit = 2,
      room = roomFor(nova, FRAME.pad, unit, EVERYWHERE);
    expect(room.left).toBeGreaterThanOrEqual((nova.x - FRAME.pad.x) * unit);
    expect(room.right).toBe(room.left);
    expect(room.top).toBeGreaterThanOrEqual((nova.top - FRAME.pad.top) * unit);
    expect(room.bottom).toBeGreaterThanOrEqual(
      (nova.bottom - FRAME.pad.bottom) * unit,
    );
  });

  it("asks for none where the canvas at rest holds the scene", () => {
    expect(
      roomFor(lobbyPad({}, true), FRAME.pad, 2, { ...EVERYWHERE, top: -500 }),
    ).toEqual(NO_ROOM);
  });

  it("stops at the screen's edges", () => {
    // A canvas from 100 to 500 across and -80 to 420 down, 40 px of it a
    // scene's room on the left, on an 800 by 400 screen.
    expect(
      shownPast(
        { left: 100, right: 500, top: -80, bottom: 420 },
        { ...NO_ROOM, left: 40 },
        { width: 800, height: 400 },
      ),
    ).toEqual({ left: 140, right: 300, top: -80, bottom: -20 });
  });

  it("never shrinks under a scene, and starts from what the scene asks", () => {
    const less = { left: 64, right: 128, top: -64, bottom: 0 },
      more = { left: 128, right: 64, top: 0, bottom: 64 };
    expect(widerRoom(NO_ROOM, less)).toEqual(less);
    expect(widerRoom(less, more)).toEqual({
      left: 128,
      right: 128,
      top: 0,
      bottom: 64,
    });
  });
});
