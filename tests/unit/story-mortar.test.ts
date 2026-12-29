import { expect, it } from "vitest";
import { Knocks } from "../../apps/client/src/story/bodies/knocks";
import {
  mortarPose,
  rockAt,
} from "../../apps/client/src/story/bodies/mortar-body";
import {
  MOCHI_GIVES,
  MORTAR_PIECES,
  mochiGive,
} from "../../apps/client/src/story/keepers/snoozaku-dream-pieces";

/*
 * Astrabun's mortar when it is knocked (bodies/mortar-body.ts), and its
 * mochi, which the dream's last step squashes too: both come to rest, and
 * neither jumps between two frames.
 */
const FRAME = 1 / 60;
const frames = Array.from({ length: 90 }, (_, i) => i * FRAME);
const biggestStep = (values: number[]) =>
  Math.max(...values.slice(1).map((v, i) => Math.abs(v - values[i])));

it("rocks a little on a knock, and stands again", () => {
  const tilt = frames.map(rockAt);
  expect(Math.max(...tilt)).toBeGreaterThan(0.03);
  expect(biggestStep(tilt)).toBeLessThan(0.035);
  expect(tilt.at(-1)).toBe(0);
  expect(rockAt(Infinity), "never knocked").toBe(0);
  expect(rockAt(-FRAME), "the knock is still to come").toBe(0);
});

it("gives, springs back and rests at its own size", () => {
  const tall = frames.map((s) => mochiGive(s).sy);
  expect(Math.min(...tall)).toBeLessThan(0.8);
  expect(Math.max(...tall)).toBeGreaterThan(1);
  // Its quickest is the first frame: a thirteenth of its height.
  expect(biggestStep(tall)).toBeLessThan(0.08);
  for (const since of [1, Infinity])
    expect(mochiGive(since)).toEqual({ sx: 1, sy: 1 });
});

it("keeps rocking while the next knock is on its way, and never jumps", () => {
  // Two Echoes at it. The room has a knock `BEHIND` before it is drawn.
  const BEHIND = 0.2,
    hits = [1, 1.4, 1.55, 1.95, 2.1];
  const knocks = new Knocks(MOCHI_GIVES);
  const poses = Array.from({ length: 240 }, (_, i) => {
    const time = i * FRAME;
    const newest = hits.filter((at) => at <= time + BEHIND).at(-1);
    return { time, ...mortarPose(knocks.since(newest, time)) };
  });
  const at = (time: number) => poses.find((p) => p.time >= time)!;
  expect(at(0.95), "none drawn yet").toMatchObject({ rot: 0, sx: 1, sy: 1 });
  // The second is known from 1.2 on; the first still moves it.
  const first = mochiGive(at(1.25).time - 1);
  expect(at(1.25).sy).toBeCloseTo(first.sy, 5);
  expect(at(1.25).rot).toBeCloseTo(rockAt(at(1.25).time - 1), 5);
  expect(biggestStep(poses.map((p) => p.rot))).toBeLessThan(0.035);
  // Two knocks 0.15 s apart add up; one that cut the last short leapt 0.3.
  expect(biggestStep(poses.map((p) => p.sy))).toBeLessThan(0.13);
  const { time: _, ...rest } = poses.at(-1)!;
  expect(rest, "and it stands again").toEqual({ rot: 0, sx: 1, sy: 1 });
  expect(knocks.since(undefined, 0), "a new fight").toEqual([]);
});

/** What a drawing fills and strokes: the path each is given. */
function drawn(draw: (ctx: CanvasRenderingContext2D) => void) {
  const filled: string[] = [],
    stroked: string[] = [];
  let path: string[] = [];
  const said: Record<string, unknown> = {
    beginPath: () => (path = []),
    fill: () => filled.push(path.join(" ")),
    stroke: () => stroked.push(path.join(" ")),
    createLinearGradient: () => ({ addColorStop() {} }),
  };
  const steps = /^(moveTo|lineTo|ellipse|arc|\w+CurveTo|closePath)$/;
  draw(
    new Proxy(said, {
      get: (own, name: string) =>
        own[name] ??
        ((...at: unknown[]) => {
          if (steps.test(name)) path.push(`${name}(${at})`);
        }),
    }) as unknown as CanvasRenderingContext2D,
  );
  return { filled, stroked };
}

it("is inked round its whole side, not only its rim", () => {
  const tub = MORTAR_PIECES.find(({ name }) => name === "dreamMortar")!;
  const { filled, stroked } = drawn((ctx) => tub.draw(ctx, 1));
  // Its shadow is filled first, then its side. (The rope's last stitch once
  // took the side's line.)
  const side = filled[1]!;
  expect(side).toContain("bezierCurveTo");
  expect(stroked).toContain(side);
});
