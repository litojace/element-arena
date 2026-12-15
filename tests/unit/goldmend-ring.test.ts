import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import {
  HALO_FLOOR_GAP,
  HALO_SCALE,
  drawGoldmendFx,
  haloCentre,
  haloNear,
} from "../../apps/client/src/skins/goldmend-fx";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";

/**
 * The Goldmend's Stage III ring turning behind the back (goldmend-fx.ts,
 * `backHalo`) is drawn where it really is (owner, 14 Dec: from behind,
 * loops of the ring were missing): from the front all of it behind the
 * fighter (`under`); from behind all of it, every band and loop, in front of
 * the fighter (`g`, over the body, the head, the wings and the back); in
 * profile its near half in front and its far half behind. Only its soft
 * light stays behind the fighter in every view.
 */
const IDS = Object.keys(GOLDMEND_LOOK) as CharacterId[];

/** A Graphics stand-in that counts its drawing calls. */
function graphics() {
  const count = { n: 0 };
  const g: any = new Proxy(
    {},
    { get: (_, m) => (m === "then" ? undefined : () => (count.n++, g)) },
  );
  return { g, count };
}
const ctx = (g: any, under: any, angle: number): FxContext => ({
  g,
  under,
  emit: () => {},
  chance: () => false,
  x: 200,
  y: 174,
  headX: 200,
  headY: 120,
  sc: 1,
  now: 10_000,
  dt: 0.05,
  angle,
  moving: false,
  dashing: false,
  hurt: false,
  defeated: false,
  greeting: false,
  celebrating: false,
  knockedOut: false,
  ultimate: false,
  ambient: false,
});
/** The rig's facing angle: x across the screen, y toward the camera. */
const FACING = {
  front: Math.PI / 2,
  back: -Math.PI / 2,
  right: 0,
  left: Math.PI,
} as const;
/** The calls a resting frame draws in front of and behind the fighter. */
function frame(id: CharacterId, stage: number, view: keyof typeof FACING) {
  const front = graphics(),
    behind = graphics();
  drawGoldmendFx(ctx(front.g, behind.g, FACING[view]), id, stage);
  return { inFront: front.count.n, behind: behind.count.n };
}
/** The ring's own calls: what Stage III draws at rest beyond Stage II. */
function ring(id: CharacterId, view: keyof typeof FACING) {
  const two = frame(id, 2, view),
    three = frame(id, 3, view);
  return {
    inFront: three.inFront - two.inFront,
    behind: three.behind - two.behind,
  };
}
/** Its soft light: a fill style and an ellipse, behind the fighter. */
const SOFT_LIGHT = 2;

describe("the Goldmend Stage III ring", () => {
  it.each(IDS)("draws all of %s's ring behind it from the front", (id) => {
    const r = ring(id, "front");
    expect(r.inFront, `${id}: nothing in front`).toBe(0);
    expect(r.behind, `${id}: the ring`).toBeGreaterThan(SOFT_LIGHT);
  });

  it.each(IDS)("draws every part of %s's ring over it from behind", (id) => {
    const front = ring(id, "front"),
      back = ring(id, "back");
    expect(back.behind, `${id}: only the soft light behind`).toBe(SOFT_LIGHT);
    // Every band, fleuron, gem, diamond and spoke the front shows.
    expect(back.inFront, `${id}: the whole ring in front`).toBe(
      front.behind - SOFT_LIGHT,
    );
  });

  it.each(IDS)("splits %s's ring by depth in profile", (id) => {
    for (const view of ["left", "right"] as const) {
      const r = ring(id, view);
      expect(r.inFront, `${id} ${view}: its near half`).toBeGreaterThan(0);
      expect(r.behind, `${id} ${view}: its far half`).toBeGreaterThan(
        SOFT_LIGHT,
      );
    }
  });

  it("puts the near half on the camera's side of the back in profile", () => {
    // Facing right, the back is on the screen's left: the left half of the
    // edge-on ring (angle π) is nearer; facing left, the right half.
    expect(haloNear("right", Math.PI)).toBe(true);
    expect(haloNear("right", 0)).toBe(false);
    expect(haloNear("left", 0)).toBe(true);
    expect(haloNear("left", Math.PI)).toBe(false);
    expect(haloNear("back", 1)).toBe(true);
    expect(haloNear("front", 1)).toBe(false);
  });
});

/** A Graphics stand-in that records every call with its arguments. */
function recorder() {
  const calls: string[] = [];
  const g: any = new Proxy(
    {},
    {
      get: (_, m) =>
        m === "then"
          ? undefined
          : (...a: unknown[]) => (
              calls.push(`${String(m)}(${a.join(",")})`),
              g
            ),
    },
  );
  return { g, calls };
}
const drawn = (over: Partial<FxContext>) => {
  const a = recorder(),
    b = recorder();
  // Feet 300 down: the ring (radius 40 and fleurons 16, at 80%) fits above.
  const at = { ...ctx(a.g, b.g, FACING.front), y: 300, ...over };
  drawGoldmendFx(at, "astrabun", 3);
  return [...a.calls, ...b.calls].join("\n");
};

describe("the Goldmend halo's place", () => {
  it("stands on the head at rest, not the frame's moving head", () => {
    // owner, 15 Dec: on their screen the ring sat a head lower, at eye
    // level, down to the floor. Its place comes from the head at rest.
    expect(drawn({ headY: 150, headRestY: 120 })).toBe(
      drawn({ headY: 120, headRestY: 120 }),
    );
  });

  it("rests on its floor, its lowest fleuron 6 units past the feet", () => {
    // The owner's pick (15 Dec, option C): 8 lower than before. With the
    // head low, the floor sets the place: its lowest point (the ring's
    // radius and the fleurons, 16, at 80%) HALO_FLOOR_GAP from the feet.
    expect(HALO_FLOOR_GAP).toBe(-6);
    const at = { ...ctx(recorder().g, recorder().g, FACING.front), y: 300 };
    const sc = at.sc * HALO_SCALE;
    const { y } = haloCentre({ ...at, headY: 290, headRestY: 290 });
    expect(y + 40 * sc + 16 * sc).toBeCloseTo(300 + 6 * at.sc);
  });

  it("never reaches the floor, however low the head", () => {
    // Head tops near the feet are lifted to the same place: the clamp.
    expect(drawn({ headY: 250, headRestY: 250 })).toBe(
      drawn({ headY: 280, headRestY: 280 }),
    );
    // Higher up, the head sets the place.
    expect(drawn({ headY: 120, headRestY: 120 })).not.toBe(
      drawn({ headY: 160, headRestY: 160 }),
    );
  });
});
