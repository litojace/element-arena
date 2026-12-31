import { describe, expect, it } from "vitest";
import type { Status } from "../../packages/shared/src/index";
import { fxFor } from "../../apps/client/src/fx-engine";
import {
  StatusMarks,
  type Suffering,
} from "../../apps/client/src/status-marks";
import { drawQuestions } from "../../apps/client/src/status-marks/confused";
import { drawIce } from "../../apps/client/src/status-marks/frozen";
import {
  BEFORE,
  BEHIND,
  type Marked,
} from "../../apps/client/src/status-marks/marked";
import { drawRoots } from "../../apps/client/src/status-marks/rooted";
import { STAND_STEP } from "../../apps/client/src/fx-engine";
import { deep, fakeScene } from "./ultimate-scene";

/** Rooted, frozen and confused, as drawn on a fighter in a fight. */
const AT: Marked = {
  x: 400,
  y: 300,
  feetY: 321,
  standsAt: 321,
  wide: 1,
  now: 0,
  still: false,
};
/** Where a fighter's name and health bar end, over its middle (px). */
const PLATE_BOTTOM = 68;
const FRAME = 16;

type Point = { x: number; y: number };
const spanOf = (shape: readonly Point[]) => ({
  left: Math.min(...shape.map((p) => p.x)),
  right: Math.max(...shape.map((p) => p.x)),
  top: Math.min(...shape.map((p) => p.y)),
});

const marksOn = () => new StatusMarks(deep());
const suffer = (over: Partial<Suffering>): Suffering => ({
  id: "p1",
  statuses: [],
  time: 0,
  now: 0,
  colorOf: () => undefined,
  ...over,
});
const status = (kind: Status["kind"], by?: string): Status => ({
  kind,
  until: 1,
  ...(by ? { by } : {}),
});

describe("status marks", () => {
  it("ease in and out, never on or off in one frame", () => {
    const marks = marksOn(),
      statuses = [status("root"), status("freeze"), status("confuse")];
    const seen: Record<string, number>[] = [];
    for (let now = 0; now < 600; now += FRAME)
      seen.push(
        marks.step(suffer({ statuses: now < 300 ? statuses : [], now })),
      );
    for (const kind of ["root", "freeze", "confuse"]) {
      const levels = seen.map((lit) => lit[kind]!);
      expect(Math.max(...levels)).toBe(1);
      expect(levels.at(-1)).toBe(0);
      const steps = levels.slice(1).map((v, i) => Math.abs(v - levels[i]!));
      expect(Math.max(...steps)).toBeLessThan(0.3);
    }
  });

  it("grow the tall ice behind the fighter and leave it there when it turns", () => {
    const reach = (looks: Suffering["looks"], then = looks) => {
      const { scene, outlines, triangles } = fakeScene(),
        marks = marksOn(),
        statuses = [status("freeze")];
      let lit = marks.step(suffer({ statuses, looks }));
      for (let now = FRAME; now <= 160; now += FRAME)
        lit = marks.step(suffer({ statuses, looks: then, now }));
      outlines.length = triangles.length = 0;
      marks.draw(fxFor(scene), "p1", AT, lit);
      const shapes = [
        ...outlines,
        ...triangles.map((t) => [
          { x: t[0]!, y: t[1]! },
          { x: t[2]!, y: t[3]! },
          { x: t[4]!, y: t[5]! },
        ]),
      ].flat();
      const tallest = shapes.reduce((a, b) => (b.y < a.y ? b : a));
      return Math.sign(tallest.x);
    };
    expect(reach("right")).toBe(-1);
    expect(reach("left")).toBe(1);
    expect(reach("left", "right")).toBe(1);
  });

  it("cool a frozen fighter's colours only a little, its ink still ink", () => {
    const marks = marksOn(),
      channels = (tint: number) => [16, 8, 0].map((s) => (tint >> s) & 0xff);
    // A tint multiplies: black ink stays black, and no channel loses a fifth.
    const cold = marks.tint(1).tint!;
    for (const c of channels(cold)) expect(c).toBeGreaterThan(0xff * 0.8);
    expect(marks.tint(1)).not.toHaveProperty("wash");
    expect(marks.tint(0)).toEqual({});
  });

  it("cool an Echo from its own shade, never back to plain first", () => {
    const marks = marksOn(),
      shade = 0x9a7fd0;
    expect(marks.tint(0.001, shade).tint).toBe(shade);
    const cold = marks.tint(1, shade).tint!;
    for (const shift of [16, 8, 0])
      expect((cold >> shift) & 0xff).toBeLessThanOrEqual(
        (shade >> shift) & 0xff,
      );
  });

  it("keep the question marks clear of the name and bar, at every beat", () => {
    for (let now = 0; now < 1500; now += 50) {
      const { scene, circles, outlines } = fakeScene();
      drawQuestions(fxFor(scene), { ...AT, now }, 1);
      const tops = circles.map(([, y, , high]) => y! - high! / 2);
      expect(circles.length).toBeGreaterThan(0);
      expect(Math.min(...tops)).toBeGreaterThan(AT.y - PLATE_BOTTOM);
      expect(outlines).toEqual([]);
    }
  });

  it("hold the question marks still under Reduce motion", () => {
    const at = (now: number) => {
      const { scene, circles } = fakeScene();
      drawQuestions(fxFor(scene), { ...AT, now, still: true }, 1);
      return circles;
    };
    expect(at(700)).toEqual(at(0));
  });

  it("draw roots of different heights, all of them below the face", () => {
    const { scene, outlines } = fakeScene();
    drawRoots(fxFor(scene), AT, 1);
    const tops = outlines
      .map(spanOf)
      .filter(({ left, right }) => right - left > 8)
      .map(({ top }) => Math.round(top));
    expect(new Set(tops).size).toBeGreaterThan(5);
    // Drawn round its own ground, the middle of the body is this far up.
    expect(Math.min(...tops)).toBeGreaterThan(AT.y - AT.feetY);
  });

  it("colour the roots as whoever cast them", () => {
    const paintsFor = (caster?: number) => {
      const { scene, paints } = fakeScene();
      drawRoots(fxFor(scene), AT, 1, caster);
      return new Set(paints);
    };
    const [plain, violet, green] = [undefined, 0x8a5cff, 0x6fcf4a].map(
      paintsFor,
    );
    expect(violet).not.toEqual(plain);
    expect(violet).not.toEqual(green);
  });

  it("stand before and behind the fighter wherever it is on the court", () => {
    for (let y = 100; y < 700; y++) {
      const row = (off: number) => Math.round((y + off) / STAND_STEP);
      expect(row(BEFORE) * STAND_STEP).toBeGreaterThan(y);
      expect(row(BEHIND) * STAND_STEP).toBeLessThan(y);
    }
  });

  it("show no crystal squashed flat as the ice comes and goes", () => {
    const { scene, scales } = fakeScene();
    drawIce(fxFor(scene), AT, 0.05, 1);
    for (const [wider, higher] of scales)
      expect(higher! / wider!).toBeGreaterThan(0.3);
  });

  it("grow with a giant, whole", () => {
    const { scene, scales } = fakeScene(),
      giant = { ...AT, wide: 1.6 };
    drawIce(fxFor(scene), giant, 1, 1);
    drawRoots(fxFor(scene), giant, 1);
    expect(scales).toHaveLength(6);
    for (const scale of scales) expect(scale).toEqual([1.6, 1.6]);
  });
});
