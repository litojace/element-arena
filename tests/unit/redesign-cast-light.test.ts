import { CHARACTERS, type CharacterId } from "@arena/shared";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  castingHand,
  drawCastLight,
  drawHandLight,
} from "../../apps/client/src/champion-redesign/cast-light";
import {
  creatureSvgRenderer,
  proportioned,
} from "../../apps/client/src/creature-design";
import { shapesOf } from "../../apps/client/src/skins/svg-points";
import { fakeRig, type Drawn } from "./fake-rig";

vi.mock("phaser", () => ({ default: {} }));
const IDS = Object.keys(CHARACTERS) as CharacterId[];
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

const START = 50_000;
/** Every frame of a basic attack, from just before it to well after. */
function basic(id: CharacterId) {
  const { frame, start } = fakeRig(id);
  frame(START - 16);
  start("basic", START);
  return Array.from({ length: 40 }, (_, at) => frame(START + at * 16));
}
/** Today's pale ring where a move leaves. */
const rings = (frame: Drawn[]) =>
  frame.filter(([name]) => name === "strokeCircle").length;
/**
 * How bright the light at its hand is: the white heart of a stack of fills
 * round one point, the outermost in the champion's own color.
 */
function light(frame: Drawn[], color: number) {
  const fills = frame.flatMap(([name, args], i) =>
    name === "fillStyle" && frame[i + 1]?.[0] === "fillCircle"
      ? [{ color: args[0], alpha: args[1], at: frame[i + 1][1].join() }]
      : [],
  );
  const where = (at: string) => at.split(",").slice(0, 2).join();
  return fills.reduce(
    (most, fill) =>
      fill.color === 0xffffff &&
      fills.some((f) => f.color === color && where(f.at) === where(fill.at))
        ? Math.max(most, fill.alpha)
        : most,
    0,
  );
}

/** The furthest a hand's light may start from a drawn edge of its part. */
const NEAR = 8;

describe("where a redesigned champion casts from", () => {
  it.each(IDS)("%s: is on its hand, fin, wing or grip in every view", (id) => {
    const design = POLISHED[id]!;
    useRedesign(id, design);
    for (const dir of ["down", "left", "up"] as const) {
      const { part, at } = castingHand(design, dir),
        [x, y] = proportioned(part, ...at),
        reach = [...shapesOf(creatureSvgRenderer(id, dir)(part))].flat();
      const nearest = Math.min(
        ...reach.map(([px, py]) => Math.hypot(px - x, py - y)),
      );
      expect(nearest, `${dir}: from its ${part}`).toBeLessThan(NEAR);
    }
  });
});

/**
 * From behind, their hand or wing is out past the body, light and all. A paw
 * that hangs at the side (plush/arm-poses.ts) has its light behind it, glowing
 * round it.
 */
const HAND_OUT: CharacterId[] = ["mossloth", "duskveil"];
type Move = "basic" | "skill1" | "skill3";
/** Facing away, up the court. */
const BACK = -Math.PI / 2;

describe("a redesigned champion's cast", () => {
  /** Whether its light lies over the body, under it or both, mid-cast. */
  const over = (id: CharacterId, angle: number, move: Move = "basic") => {
    const { frame, start, depth } = fakeRig(id);
    frame(START - 16, { angle });
    start(move, START);
    frame(START + 90, { angle });
    const drawn = frame(START + 110, { angle });
    return [true, false].filter((front) =>
      light(
        drawn.filter(([, , at]) => at > depth() === front),
        CHARACTERS[id].color,
      ),
    );
  };

  it.each(IDS)("%s: shines from in front of its body, in every view", (id) => {
    useRedesign(id, POLISHED[id]!);
    // Facing you or side on, the light at the hand is before the body and the
    // rest glows round it from behind; from behind the body, shell and tail
    // are before the light, so it shows past the outline.
    expect(over(id, Math.PI / 2), "front").toEqual([true, false]);
    expect(over(id, 0), "side").toEqual([true, false]);
    expect(over(id, BACK), "back").toEqual(
      HAND_OUT.includes(id) ? [true, false] : [false],
    );
  });
  // Voltkit's ultimate in Goldmend: a light as big as the move hid its chest,
  // sleeves and costume for the whole of it.
  it.each(IDS)("%s: a bigger move glows wider, not over the body", (id) => {
    useRedesign(id, POLISHED[id]!);
    const reach = (move: Move, front: boolean) => {
      const { frame, start, depth } = fakeRig(id);
      frame(START - 16, { angle: Math.PI / 2 });
      start(move, START);
      frame(START + 90, { angle: Math.PI / 2 });
      const drawn = frame(START + 110, { angle: Math.PI / 2 }).filter(
        ([, , at]) => at > depth() === front,
      );
      const { color } = CHARACTERS[id];
      return Math.max(
        ...drawn.flatMap(([name, args], i) =>
          name === "fillStyle" &&
          args[0] === color &&
          drawn[i + 1]?.[0] === "fillCircle"
            ? [drawn[i + 1][1][2] as number]
            : [],
        ),
      );
    };
    expect(reach("skill3", true)).toBeCloseTo(reach("basic", true), 1);
    expect(reach("skill3", false)).toBeGreaterThan(1.4 * reach("basic", false));
  });
  it.each([
    ["mossloth", "skill1"],
    ["duskveil", "skill3"],
  ] as const)(
    "%s: %s holds the hand in, so its light is behind",
    (id, move) => {
      useRedesign(id, POLISHED[id]!);
      expect(over(id, BACK, move)).toEqual([false]);
    },
  );

  it.each([6, 9, 12])(
    "radius %i: is one soft light, with no bands",
    (radius) => {
      const sizes: number[] = [],
        alphas: number[] = [];
      const brush = {
        fillStyle: (_: number, alpha: number) => (alphas.push(alpha), brush),
        fillCircle: (_x: number, _y: number, r: number) => (
          sizes.push(r),
          brush
        ),
      };
      drawCastLight(brush, [0, 0], { color: 0xff6633, radius, lit: 1 });
      // Each step is under a pixel wide; the edge starts from almost nothing.
      for (let i = 1; i < sizes.length; i++)
        expect(sizes[i - 1] - sizes[i]).toBeLessThan(1);
      expect(alphas[0]).toBeLessThan(0.03);
    },
  );

  // The glow lay over the paw it came from, almost solid: Lumoth's, Voltkit's
  // and Auralynx's near paws lost their outlines in every move (the lead).
  it("leaves the paw's outline to be read through it", () => {
    /** How much of what is under the light's middle still shows. */
    const through = { before: 1, behind: 1 };
    const brush = (layer: keyof typeof through) => {
      const it = {
        fillStyle: (_: number, alpha: number) => (
          (through[layer] *= 1 - alpha),
          it
        ),
        fillCircle: () => it,
      };
      return it;
    };
    drawHandLight(brush("before"), brush("behind"), [0, 0], 1, {
      color: 0xffd95a,
      radius: 12,
      lit: 1,
      unit: 1,
    });
    expect(through.before).toBeGreaterThan(0.55);
    // It is as bright as it was round the paw and behind it.
    expect(through.behind).toBeLessThan(0.2);
  });

  it.each(IDS)("%s: has a light at the hand in place of the ring", (id) => {
    const today = basic(id);
    useRedesign(id, POLISHED[id]!);
    const now = basic(id);
    expect(Math.max(...today.map(rings))).toBeGreaterThan(
      Math.max(...now.map(rings)),
    );
    const { color } = CHARACTERS[id],
      lit = now.map((frame) => light(frame, color));
    // Its brightest is behind the body now, not over the paw (0.3 before).
    expect(Math.max(...lit)).toBeGreaterThan(0.18);
    // It swells and fades, and is gone after.
    for (let i = 1; i < lit.length; i++)
      expect(Math.abs(lit[i] - lit[i - 1])).toBeLessThan(0.15);
    expect(lit.at(-1)).toBe(0);
  });
});
