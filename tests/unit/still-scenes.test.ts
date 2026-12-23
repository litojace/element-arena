import { describe, expect, it, vi } from "vitest";
import { FighterRig } from "../../apps/client/src/animation/rig";
import { rigAssets } from "../../apps/client/src/animation/assets";
import type { AnimationPose } from "../../apps/client/src/animation/controller";
import {
  cheerWearer,
  drawWornBehind,
  greetWearer,
  type Wearer,
} from "../../apps/client/src/plaza/plaza-cosmetics";
import { DRAWN_ENTRANCES } from "../../apps/client/src/skins/collection-fx";
import { SIGNATURE_VICTORIES } from "../../apps/client/src/skins/signature";
import {
  drawStillEntrance,
  drawStillVictory,
} from "../../apps/client/src/skins/still-scenes";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { recorder } from "./fx-recorder";

vi.mock("phaser", () => ({ default: {} }));

// What a player owns never disappears (owner's rule for graphics, 22 Dec
// 2026): with Reduce motion on, a match and the Plaza drew no entrance and
// no victory at all. They now show each as one still picture that fades in
// and out.

const AT = { x: 0, y: 0, sc: 1, flat: 0.65 };
const owned = (slot: "entrance" | "victory") => [
  ...new Set([
    ...LOOK_ITEMS.filter((i) => i.slot === slot).map((i) => i.id),
    ...Object.entries(RAID_COSMETICS)
      .filter(([, v]) => v.slot === slot)
      .map(([id]) => id),
    ...REWARD_ITEMS.filter((i) => i.slot === slot).map((i) => i.id),
  ]),
];
type Draw = (r: ReturnType<typeof recorder>, id: string, t: number) => boolean;
const scenes: [string, string, number, Draw][] = [
  ...Object.entries(DRAWN_ENTRANCES).map(
    ([id, s]): [string, string, number, Draw] => [
      "entrance",
      id,
      s.length,
      (r, id, t) => drawStillEntrance(r.g as never, r.g as never, id, AT, t),
    ],
  ),
  ...Object.entries(SIGNATURE_VICTORIES).map(
    ([id, s]): [string, string, number, Draw] => [
      "victory",
      id,
      s.length,
      (r, id, t) => drawStillVictory(r.g as never, id, AT, t),
    ],
  ),
];
const picture = (draw: Draw, id: string, t: number) => {
  const r = recorder();
  const on = draw(r, id, t);
  return { on, strongest: r.strongest(), points: r.points() };
};

describe("Reduce motion shows each scene as a still", () => {
  it.each(scenes)("%s %s", (_slot, id, length, draw) => {
    const middle = picture(draw, id, length / 2);
    expect(middle.points.length).toBeGreaterThan(5);
    // Nothing moves while it stands.
    expect(picture(draw, id, length / 2 + 0.2).points).toEqual(middle.points);
    // It comes and goes by a fade, from nothing to nothing.
    expect(picture(draw, id, 0).strongest).toBe(0);
    expect(picture(draw, id, length).strongest).toBe(0);
    for (const t of [0.12, length - 0.12]) {
      const { strongest } = picture(draw, id, t);
      expect(strongest).toBeGreaterThan(0);
      expect(strongest).toBeLessThan(middle.strongest * 0.5);
    }
    expect(picture(draw, id, length + 0.01).on).toBe(false);
  });

  it("covers every entrance and victory a player can own", () => {
    const entrances = owned("entrance"),
      victories = owned("victory");
    expect(entrances.length).toBeGreaterThan(20);
    expect(victories.length).toBeGreaterThan(20);
    // The level 15 reward is still a burst of stars, with nothing to stand
    // still: this list may only shrink.
    expect(entrances.filter((id) => !(id in DRAWN_ENTRANCES))).toEqual([
      "comet-arrival",
    ]);
    expect(victories.filter((id) => !(id in SIGNATURE_VICTORIES))).toEqual([]);
  });
});

/** Just enough of a Phaser object for the rig to pose: it takes any call. */
function posed(): Record<string, unknown> {
  const own: Record<string, unknown> = {
    x: 0,
    y: 0,
    rotation: 0,
    scaleX: 1,
    scaleY: 1,
    texture: { key: "" },
  };
  const it: Record<string, unknown> = new Proxy(own, {
    get: (o, key: string) => (key in o ? o[key] : () => it),
  });
  return it;
}

describe("with Reduce motion on", () => {
  const ENTRANCE = "candy-entrance",
    VICTORY = "candy-victory";

  it("a match's rig draws the worn entrance and victory, and no particle", () => {
    const drawn = recorder(),
      pen: Record<string, unknown> = new Proxy(
        drawn.g as unknown as Record<string, unknown>,
        { get: (g, key: string) => g[key] ?? (() => pen) },
      );
    const scene = {
      time: { now: 0 },
      textures: { exists: () => true },
      add: { container: posed, graphics: () => pen, image: posed },
    };
    const shapesOf = (extra: Partial<AnimationPose>, reduced: boolean) => {
      const rig = new FighterRig(
        scene as never,
        "voltkit",
        rigAssets("voltkit"),
      );
      const before = drawn.points().length;
      for (let now = 0; now <= 1000; now += 50)
        rig.render(
          {
            hp: 100,
            speed: 0,
            angle: Math.PI / 2,
            dash: false,
            jump: false,
            ambient: false,
            ...extra,
          },
          200,
          200,
          now,
          1,
          reduced,
        );
      const { particles } = rig as unknown as { particles: unknown[] };
      if (reduced) expect(particles).toHaveLength(0);
      return drawn.points().length - before;
    };
    const look = { entrance: ENTRANCE, victory: VICTORY };
    expect(shapesOf({ look }, true)).toBe(0);
    expect(shapesOf({ look, greet: true }, true)).toBeGreaterThan(100);
    expect(shapesOf({ look, victory: true }, true)).toBeGreaterThan(100);
  });

  it("the Plaza draws them for you and the nearest, then stops", () => {
    const shapes = (start: (b: Wearer) => void, full: boolean, at: number) => {
      const b: Wearer = {
        x: 500,
        y: 600,
        z: 0,
        character: "voltkit",
        entrance: ENTRANCE,
        victory: VICTORY,
      };
      start(b);
      const o = { reduced: true, low: false, full };
      drawWornBehind(recorder().ctx, b, { ...o, now: 1000 });
      const r = recorder();
      drawWornBehind(r.ctx, b, { ...o, now: 1000 + at });
      return r.points().length;
    };
    for (const start of [greetWearer, (b: Wearer) => cheerWearer(b, 1000)]) {
      expect(shapes(start, true, 1000)).toBeGreaterThan(5);
      expect(shapes(start, true, 3500)).toBe(0);
      expect(shapes(start, false, 1000)).toBe(0);
    }
  });
});
