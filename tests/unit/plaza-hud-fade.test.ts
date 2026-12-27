import { describe, expect, it } from "vitest";
import {
  createHudFade,
  overHeads,
  type Anchored,
  type PlazaView,
  type Standing,
} from "../../apps/client/src/plaza/plaza-hud-fade";
import { TAG_FADE_SECONDS } from "../../apps/client/src/plaza/plaza-hud-cover";
import { PLAZA_GATE as GATE } from "../../packages/shared/src/plaza";

// The Trailhead's name over the south gate's arch: never on a face. It
// stood across the head of whoever was just north of the arch (27 Dec).
const view: PlazaView = {
  cam: { x: GATE.x, y: GATE.y - 150 },
  Z: 1,
  NW: 667,
  NH: 375,
  covers: [],
};
const words = { c: {}, w: 60, h: 36, ax: 30, ay: 26 } as Anchored;
const canvas = { save() {}, restore() {}, drawImage() {}, globalAlpha: 1 };

/** The name with `people` about, drawn at 60 frames a second. */
function sign(people: Standing[]) {
  let time = 0;
  const fade = createHudFade(
    GATE.x,
    GATE.y - 206,
    () => overHeads(view, people, GATE.y),
    () => time,
  );
  /** Its alpha at each frame of the next `seconds`. */
  return (seconds: number) =>
    Array.from({ length: Math.round(seconds * 60) }, () => {
      time += 1 / 60;
      fade.draw(canvas as unknown as CanvasRenderingContext2D, words);
      return fade.state().alpha;
    });
}

describe("the Trailhead's name and the people at the gate", () => {
  it("fades out over a head, never at once, and comes back", () => {
    const you = { x: GATE.x, y: GATE.y - 70 };
    const frames = sign([you]);
    expect(frames(0.5).at(-1)).toBe(1);
    you.y = GATE.y - 160;
    const out = frames(TAG_FADE_SECONDS + 0.05);
    expect(out.at(-1)).toBe(0);
    expect(out.filter((a) => a > 0 && a < 1).length).toBeGreaterThan(5);
    you.y = GATE.y - 70;
    const back = frames(TAG_FADE_SECONDS + 0.05);
    expect(back.at(-1)).toBe(1);
    expect(back.filter((a) => a > 0 && a < 1).length).toBeGreaterThan(5);
  });
  it("fades for anyone's head, a jumping one too", () => {
    const passer = { x: GATE.x + 40, y: GATE.y - 160 };
    expect(sign([{ x: 0, y: 0 }, passer])(0.5).at(-1)).toBe(0);
    expect(sign([{ x: GATE.x, y: GATE.y - 70, z: 60 }])(0.5).at(-1)).toBe(0);
  });
  it("stays for someone beside it, in the arch or in front of it", () => {
    for (const at of [
      { x: GATE.x + 90, y: GATE.y - 160 },
      { x: GATE.x, y: GATE.y - 70 },
      { x: GATE.x, y: GATE.y + 40, z: 160 },
    ])
      expect(sign([at])(0.5).at(-1), JSON.stringify(at)).toBe(1);
  });
});
