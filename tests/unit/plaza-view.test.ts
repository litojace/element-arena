import { describe, expect, it } from "vitest";
import {
  drawnFace,
  PLAZA_VIEW_SETTLE,
  plazaView,
  stepPlazaView,
  type PlazaViewState,
} from "../../apps/client/src/plaza/plaza-view";
import { fighterArt } from "../../apps/client/src/fighter-art";

// Fighters in the Plaza turn with how they walk (owner, 1 Dec): back up the
// screen, side across it, face down it and when standing.
const walk = (b: PlazaViewState, vx: number, vy: number, s = 0.3) => {
  b.vx = vx;
  b.vy = vy;
  let v = stepPlazaView(b, 0);
  for (let t = 0; t < s; t += 1 / 60) v = stepPlazaView(b, 1 / 60);
  return v;
};

describe("Plaza fighters' views", () => {
  it("show the back walking up, the side across, the face walking down", () => {
    const b: PlazaViewState = {};
    expect(stepPlazaView(b, 1 / 60)).toBe("down");
    expect(walk(b, 0, -240)).toBe("up");
    expect(walk(b, 240, 0)).toBe("left");
    expect(walk(b, -240, 0)).toBe("left");
    expect(walk(b, 0, 240)).toBe("down");
  });

  it("face the camera again a moment after stopping, not at once", () => {
    const b: PlazaViewState = {};
    walk(b, 0, -240);
    expect(walk(b, 0, 0, PLAZA_VIEW_SETTLE / 2)).toBe("up");
    expect(walk(b, 0, 0, PLAZA_VIEW_SETTLE)).toBe("down");
  });

  it("don't flicker on a diagonal or turn on drift", () => {
    const b: PlazaViewState = {};
    walk(b, 0, -240);
    // Just past the diagonal: still the back (a margin, as raid bosses).
    expect(walk(b, 175, -170)).toBe("up");
    // Interpolation drift while standing turns no one.
    const still: PlazaViewState = {};
    expect(walk(still, 20, -20)).toBe("down");
  });

  it("keep the front for a high five, a hug or a dance", () => {
    const b: PlazaViewState = { vx: 0, vy: -240 };
    expect(stepPlazaView(b, 1 / 60, true)).toBe("down");
  });

  it("never mirror a back with a number on it", () => {
    expect(drawnFace("up", 1, true)).toBe(drawnFace("up", -1, true));
    // The art itself faces left: unmirrored.
    expect(drawnFace("up", 1, true)).toBe(-1);
    expect(drawnFace("left", 1, true)).toBe(1);
    expect(drawnFace("up", 1, false)).toBe(1);
  });
  it("both sides use the left view (the Plaza mirrors it by face)", () => {
    expect(plazaView("left")).toBe("left");
    expect(plazaView("right")).toBe("left");
    expect(plazaView("back")).toBe("up");
    expect(plazaView(undefined)).toBe("down");
  });

  it("are drawn from the battle's own turnaround art", () => {
    const front = fighterArt("terradon"),
      back = fighterArt("terradon", undefined, null, false, "up"),
      side = fighterArt("terradon", undefined, null, false, "left");
    expect(back).not.toBe(front);
    expect(side).not.toBe(front);
    expect(side).not.toBe(back);
    // The default stays the front every other screen shows.
    expect(fighterArt("terradon", undefined, null, false)).toBe(front);
  });
});
