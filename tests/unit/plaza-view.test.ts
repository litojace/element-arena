import { describe, expect, it } from "vitest";
import {
  drawnFace,
  PLAZA_VIEW_SETTLE,
  plazaView,
  stepBotView,
  stepPlazaView,
  type BotViewState,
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

  it("a pitch bot looks where it is drawn going, and a step aside is no turn", () => {
    const b: BotViewState = { face: 1, vx: -180, vy: 0 },
      go = (vx: number, vy: number, s: number) => {
        b.vx = vx;
        b.vy = vy;
        let v = stepBotView(b, 0);
        for (let t = 0; t < s; t += 1 / 60) v = stepBotView(b, 1 / 60);
        return `${v} ${b.face}`;
      };
    // Left, whatever its last news said of its face.
    expect(go(-180, 0, 1)).toBe("left -1");
    // A tenth of a second to the right, and on: still left.
    expect(go(180, 0, 0.1)).toBe("left -1");
    expect(go(-180, 0, 0.3)).toBe("left -1");
    // Really to the right; and down the screen it keeps that side.
    expect(go(180, 0, 1)).toBe("left 1");
    expect(go(-20, 180, 1)).toBe("down 1");
  });

  it("never mirror a view that is drawn one way only", () => {
    expect(drawnFace("up", 1, ["up"])).toBe(drawnFace("up", -1, ["up"]));
    // The art itself faces left: unmirrored.
    expect(drawnFace("up", 1, ["up"])).toBe(-1);
    expect(drawnFace("left", 1, ["up"])).toBe(1);
    expect(drawnFace("up", 1, [])).toBe(1);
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
