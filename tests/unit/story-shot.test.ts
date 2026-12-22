// The closer shot of a story scene (apps/client/src/story/story-shot.ts):
// both in frame, never past what the fight's camera shows, eased.
import { describe, expect, it } from "vitest";
import {
  STORY_SHOT,
  StoryShot,
  closeScene,
  frameTwo,
} from "../../apps/client/src/story/story-shot";
import type { Snapshot } from "../../packages/shared/src/index";

const screen = { width: 844, height: 390 };
const view = {
  x: 800,
  y: 600,
  zoomX: 0.46,
  zoomY: 0.46,
  fighterX: 1,
  fighterY: 1,
};
const half = (v: typeof view) => [
  screen.width / v.zoomX / 2,
  screen.height / v.zoomY / 2,
];
const room = (step: string, code = "ROOM") =>
  ({
    code,
    story: { shy: { step, since: 0, light: 1 } },
    players: [{ id: "me" }, { id: "fawn", body: "fawnfare" }],
  }) as unknown as Snapshot;
const spots = { me: { x: 800, y: 700 }, fawn: { x: 800, y: 440 } };
const where = (id: string) => spots[id as keyof typeof spots];

describe("a story scene's closer shot", () => {
  it("frames both of them, larger, inside the view it came from", () => {
    for (const [a, b] of [
      [spots.me, spots.fawn],
      [
        { x: 300, y: 260 },
        { x: 800, y: 700 },
      ],
      [
        { x: 1500, y: 860 },
        { x: 1440, y: 860 },
      ],
    ]) {
      const v = frameTwo(view, screen, a, b, 1);
      const [w, h] = half(v),
        [W, H] = half(view);
      expect(v.zoomX).toBeGreaterThanOrEqual(view.zoomX);
      expect(v.zoomX).toBeLessThanOrEqual(view.zoomX * STORY_SHOT.most + 1e-9);
      expect(v.x - w).toBeGreaterThanOrEqual(view.x - W - 1e-6);
      expect(v.x + w).toBeLessThanOrEqual(view.x + W + 1e-6);
      expect(v.y - h).toBeGreaterThanOrEqual(view.y - H - 1e-6);
      expect(v.y + h).toBeLessThanOrEqual(view.y + H + 1e-6);
    }
    const v = frameTwo(view, screen, spots.me, spots.fawn, 1);
    for (const p of [spots.me, spots.fawn])
      expect(Math.abs(p.y - v.y)).toBeLessThan(half(v)[1]);
    expect(frameTwo(view, screen, spots.me, spots.fawn, 0)).toEqual(view);
  });

  it("opens close, then eases out to the fight's own view", () => {
    const shot = new StoryShot();
    const at = (step: string, delta = 16) =>
      shot.view(view, screen, room(step), where, delta, false).zoomX;
    const close = at("hush");
    expect(close).toBeGreaterThan(view.zoomX * 1.5);
    let was = close;
    expect(at("look")).toBe(close);
    for (let ms = 0; ms < STORY_SHOT.outMs + 32; ms += 16) {
      const now = at("heel");
      expect(now).toBeLessThanOrEqual(was);
      expect(was - now).toBeLessThan(0.03);
      was = now;
    }
    expect(was).toBe(view.zoomX);
  });

  it("is close for the scenes between the two, and no other step", () => {
    const tussle = (step: string) =>
      closeScene({ tussle: { step } } as unknown as Snapshot["story"]);
    expect(["trot", "headbutt", "bonk", "note"].map(tussle)).toEqual([
      undefined,
      undefined,
      "later",
      "later",
    ]);
    expect(closeScene(undefined)).toBeUndefined();
  });

  it("has no closer shot at all with Reduce motion", () => {
    const still = new StoryShot();
    for (const step of ["hush", "look", "heel"])
      expect(still.view(view, screen, room(step), where, 16, true)).toEqual(
        view,
      );
    const shot = new StoryShot();
    const told = {
      ...room("hush"),
      story: { tussle: { step: "bonk", since: 0, misses: 0 } },
    } as unknown as Snapshot;
    for (let i = 0; i < 5; i++)
      expect(shot.view(view, screen, told, where, 300, true)).toEqual(view);
  });
});
