import { describe, expect, it } from "vitest";
import {
  COVER_MARGIN,
  PLAZA_HUD_COVERS,
  TAG_FADE_MAX_STEP,
  TAG_FADE_SECONDS,
  stepTagAlpha,
  underCover,
} from "../../apps/client/src/plaza/plaza-hud-cover";

/*
 * A Plaza name tag under a piece of HUD fades out, then back in once clear
 * (plaza-hud-cover.ts; owner, 20 Dec: "Người chạy bộ" read "N…ạy bộ"
 * behind the Today button).
 */
const today = { x0: 14, y0: 62, x1: 62, y1: 114 };

describe("underCover", () => {
  it("finds a tag that overlaps a HUD box", () => {
    expect(underCover({ x0: 30, y0: 80, x1: 120, y1: 96 }, [today])).toBe(true);
  });
  it("counts the margin round each box", () => {
    const near = { x0: 62 + COVER_MARGIN - 1, y0: 80, x1: 200, y1: 96 };
    expect(underCover(near, [today])).toBe(true);
    const clear = { x0: 62 + COVER_MARGIN + 1, y0: 80, x1: 200, y1: 96 };
    expect(underCover(clear, [today])).toBe(false);
  });
  it("leaves a tag in the open alone", () => {
    expect(underCover({ x0: 300, y0: 150, x1: 380, y1: 166 }, [today])).toBe(
      false,
    );
    expect(underCover({ x0: 0, y0: 0, x1: 50, y1: 50 }, [])).toBe(false);
  });
});

describe("stepTagAlpha", () => {
  it("fades out over TAG_FADE_SECONDS, never in one step", () => {
    let a = 1;
    const frame = 1 / 60,
      seen: number[] = [];
    for (let t = 0; t < TAG_FADE_SECONDS + 0.05; t += frame) {
      a = stepTagAlpha(a, true, frame);
      seen.push(a);
    }
    expect(a).toBe(0);
    // No jump between frames bigger than a frame's share of the fade.
    const steps = seen.map((v, i) => Math.abs(v - (i ? seen[i - 1] : 1)));
    expect(Math.max(...steps)).toBeLessThanOrEqual(
      frame / TAG_FADE_SECONDS + 1e-9,
    );
    expect(seen.filter((v) => v > 0 && v < 1).length).toBeGreaterThan(5);
  });
  it("never jumps on a slow frame: one frame moves it a sixth at most", () => {
    // CI's renderer drew a frame every 0.2 s or more, and the tag went
    // from 1 to 0 in one frame: a blink.
    const most = TAG_FADE_MAX_STEP / TAG_FADE_SECONDS;
    expect(most).toBeLessThanOrEqual(1 / 6 + 1e-9);
    expect(1 - stepTagAlpha(1, true, 0.5)).toBeCloseTo(most);
    expect(stepTagAlpha(0, false, 5)).toBeCloseTo(most);
    let a = 1,
      frames = 0;
    while (a > 0) {
      a = stepTagAlpha(a, true, 0.25);
      frames++;
    }
    expect(frames).toBeGreaterThanOrEqual(6);
  });
  it("fades back in once clear, and stays within 0..1", () => {
    expect(stepTagAlpha(0, false, 1 / 60)).toBeCloseTo(
      1 / 60 / TAG_FADE_SECONDS,
    );
    expect(stepTagAlpha(0.95, false, 1)).toBe(1);
    expect(stepTagAlpha(0.05, true, 1)).toBe(0);
    expect(stepTagAlpha(0.4, true, -1)).toBe(0.4);
  });
});

describe("PLAZA_HUD_COVERS", () => {
  it("covers the Orb Shower line and the corner controls", () => {
    for (const id of [
      "#pz-banner.on",
      "#pz-quests",
      "#pz-clock",
      "#pz-map-btn",
      "#account-profile",
      "#home-settings",
    ])
      expect(PLAZA_HUD_COVERS.some((c) => c.sel.includes(id))).toBe(true);
  });
  it("covers only boxes players see, never the joystick's touch area", () => {
    // The stick's area is see-through and takes the lower left of a phone
    // (plaza.css .pz-joy): only its ring, while a thumb is down, covers.
    expect(PLAZA_HUD_COVERS.some((c) => c.sel.includes("pz-joy"))).toBe(false);
    expect(PLAZA_HUD_COVERS.find((c) => c.sel.includes("#pz-ring"))).toEqual(
      expect.objectContaining({ byStyle: true }),
    );
    // Containers are named by what they hold, not as a whole.
    for (const box of ["#pz-quests", "#pz-feed", "#pz-fishhud"])
      expect(PLAZA_HUD_COVERS.some((c) => c.sel.endsWith(box))).toBe(false);
  });
});
