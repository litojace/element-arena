import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { fxGroundY } from "../../apps/client/src/skins/fx-ground";
import {
  HALO_SCALE,
  drawGoldmendFx,
  haloCentre,
  haloNear,
} from "../../apps/client/src/skins/goldmend-fx";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";
import {
  SEAL_ACROSS,
  SEAL_BELOW_HEAD_TOP,
} from "../../apps/client/src/skins/seal-place";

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
  // Feet 300 down: the ring (radius 40 and fleurons 16, at 78%) fits above.
  const at = { ...ctx(a.g, b.g, FACING.front), y: 300, ...over };
  drawGoldmendFx(at, "astrabun", 3);
  return [...a.calls, ...b.calls].join("\n");
};

describe("the Goldmend halo's place", () => {
  it("is 78% of its first size, the Void seal's size", () => {
    // owner, 15 Dec: "chuyển xuống chỗ vòng Void cỡ 0,78 y như void luôn".
    // Its drawn tips (54 halo units) land on the seal's glow (42) and its
    // band (40) inside the seal's ring (36).
    expect(HALO_SCALE).toBe(0.78);
    expect(54 * HALO_SCALE).toBeCloseTo(42, 0);
    expect(40 * HALO_SCALE).toBeLessThan(36);
  });

  it("sits where the Void Knights' rune seal sits", () => {
    // skin-fx.ts runeSeal: 26 behind the head across the screen, 18 below
    // the head top. From the front, in profile and from behind.
    expect([SEAL_ACROSS, SEAL_BELOW_HEAD_TOP]).toEqual([26, 18]);
    for (const angle of [
      FACING.front,
      FACING.right,
      FACING.left,
      FACING.back,
    ]) {
      const at = { ...ctx(recorder().g, recorder().g, angle), y: 300 };
      const c = haloCentre({ ...at, headX: 200, headY: 120 });
      expect(c.x, `angle ${angle}`).toBeCloseTo(
        200 - Math.cos(angle) * 26 * at.sc,
      );
      expect(c.y, `angle ${angle}`).toBeCloseTo(120 + 18 * at.sc);
    }
  });

  it("moves with the head as drawn this frame, as the Void seal does", () => {
    // owner, 16 Dec: as a champion acts, the halo behind its back moves with
    // the body, like the Void Knights' seal; it used to stay in one spot.
    const at = { ...ctx(recorder().g, recorder().g, FACING.front), y: 300 };
    for (const headY of [120, 132, 150])
      expect(haloCentre({ ...at, headY }).y).toBeCloseTo(headY + 18 * at.sc);
    // A rest height handed along is only a measure: it never pins the halo.
    expect(drawn({ headY: 150, standing: 160 })).toBe(drawn({ headY: 150 }));
    expect(drawn({ headY: 120 })).not.toBe(drawn({ headY: 140 }));
  });

  it("never lets its lowest tip pass the drawn ground", () => {
    // Its lowest point is the ring's radius and the fleurons, 16, at 78%;
    // the ground is where the champion's shadow lies (fx-ground.ts).
    const at = { ...ctx(recorder().g, recorder().g, FACING.front), y: 300 };
    const sc = at.sc * HALO_SCALE;
    const low = haloCentre({ ...at, headY: 290 }).y;
    expect(low + 40 * sc + 16 * sc).toBeCloseTo(fxGroundY(at));
    expect(drawn({ headY: 280 })).toBe(drawn({ headY: 290 }));
  });
});
