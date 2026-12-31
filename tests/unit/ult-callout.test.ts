import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CALLOUT_MS,
  CALLOUT_STILL_MS,
  calloutPlace,
  PLATE_GAP,
  toPage,
  toWorld,
} from "../../apps/client/src/battle/ult-callout";

// The ultimate's name takes its spot on the court from its caster's plate on
// the page: the plates' own world-to-page conversion, both ways.
describe("the court's points on the page", () => {
  // An 800×450 canvas at 1.5 CSS px per px, the camera at (1000, 500), 2×.
  const view = {
    x: 1000,
    y: 500,
    zoomX: 2,
    zoomY: 2,
    fighterX: 1,
    fighterY: 1,
  };
  const stage = { width: 800, height: 450, zoom: 1.5 };

  it("are where a plate over the same point sits, and come back the same", () => {
    // 50 world px right of and 30 above the camera's middle.
    const at = toPage(1050, 470, view, stage);
    expect(at).toEqual({
      x: ((1050 - 1000) * 2 + 400) * 1.5,
      y: ((470 - 500) * 2 + 225) * 1.5,
    });
    expect(toWorld(at.x, at.y, view, stage)).toEqual({ x: 1050, y: 470 });
  });
});

describe("the ultimate's name over its caster's head", () => {
  const size = { width: 160, height: 40 };

  it("is centered right above the caster's plate, wherever that is", () => {
    for (const over of [
      { x: 300, y: 185 },
      { x: 420, y: 240 },
    ])
      expect(calloutPlace(over, size, 667)).toEqual({
        x: over.x,
        y: over.y - PLATE_GAP - 20,
      });
  });

  it("comes in only so far that all of it stays on the screen", () => {
    expect(calloutPlace({ x: 20, y: 185 }, size, 667).x).toBe(80);
    expect(calloutPlace({ x: 650, y: 185 }, size, 667).x).toBe(587);
    expect(calloutPlace({ x: 300, y: 10 }, size, 667).y).toBe(20);
  });

  const score = { left: 200, right: 460, bottom: 50 };

  it("comes down under the score, whole, over its caster's plate", () => {
    expect(calloutPlace({ x: 300, y: 60 }, size, 667, [score]).y).toBe(70);
    // Lower on the court, or beside the score, it stays where it is.
    for (const over of [
      { x: 300, y: 185 },
      { x: 90, y: 60 },
    ])
      expect(calloutPlace(over, size, 667, [score])).toEqual(
        calloutPlace(over, size, 667),
      );
  });

  it("clears each part of the score by itself: the note under it is narrower", () => {
    const note = { left: 280, right: 380, bottom: 90 };
    // Under the score's end, past the note: only the score counts.
    expect(calloutPlace({ x: 470, y: 100 }, size, 667, [score, note])).toEqual(
      calloutPlace({ x: 470, y: 100 }, size, 667),
    );
    expect(calloutPlace({ x: 330, y: 100 }, size, 667, [score, note]).y).toBe(
      note.bottom + 20,
    );
  });

  it("slides under the score as the camera moves it there, and never jumps", () => {
    let last = calloutPlace({ x: 90, y: 60 }, size, 667, [score]).y;
    for (let x = 91; x < 400; x++) {
      const { y } = calloutPlace({ x, y: 60 }, size, 667, [score]);
      expect(Math.abs(y - last)).toBeLessThanOrEqual(2);
      last = y;
    }
  });
});

describe("the ultimate's name's time", () => {
  const css = readFileSync(
    new URL(
      "../../apps/client/src/themes/poster/ult-callout.css",
      import.meta.url,
    ),
    "utf8",
  );

  it("is one second for everybody, and its fade ends right then", () => {
    expect([CALLOUT_MS, CALLOUT_STILL_MS]).toEqual([1000, 1000]);
    const away = css.match(/ult-callout-away (\d+)ms .* (\d+)ms both/)!;
    expect(Number(away[1]) + Number(away[2])).toBe(CALLOUT_MS);
    const still = css.match(/ult-callout-fade (\d+)ms/)!;
    expect(Number(still[1])).toBe(CALLOUT_STILL_MS);
  });
});
