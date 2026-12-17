import { beforeEach, describe, expect, it, vi } from "vitest";
import { CHAMPION_SKINS, LOOK_ITEMS } from "../../packages/shared/src/shop";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { FOUNDER_PACK } from "../../packages/shared/src/founder-pack";
import type { FxContext } from "../../apps/client/src/skins/skin-fx";
import { fxGroundY } from "../../apps/client/src/skins/fx-ground";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { WORLD_ART } from "../../packages/shared/src/world-art";

/**
 * Everything that lies on the ground under a Plaza fighter stays on it, at
 * its shadow's level, while the fighter breathes, walks or jumps (owner,
 * 16 Dec: "aura luôn được pin down ở mặt đất ngang level với shadow"). The
 * Plaza moves the whole sprite by its breath (`bob`, ±1.2 px standing, up to
 * 4 px walking) and its jump (`z`); a worn skin's floor rings, seals and
 * entrance floors took that point as their ground and rose and fell with it.
 */

// What the skin, entrance and victory code is handed, frame by frame.
const seen = vi.hoisted(() => ({
  skin: [] as FxContext[],
  entrance: [] as number[],
  finale: [] as number[],
}));
vi.mock("../../apps/client/src/skins/skin-fx", async (original) => {
  const real =
    await original<typeof import("../../apps/client/src/skins/skin-fx")>();
  return {
    ...real,
    drawSkinFx: (ctx: FxContext, ...rest: unknown[]) => {
      seen.skin.push({ ...ctx });
      return (real.drawSkinFx as (...a: unknown[]) => unknown)(ctx, ...rest);
    },
  };
});
vi.mock("../../apps/client/src/skins/collection-fx", async (original) => {
  const real =
    await original<
      typeof import("../../apps/client/src/skins/collection-fx")
    >();
  return {
    ...real,
    playCollectionEntrance: (
      ...a: Parameters<typeof real.playCollectionEntrance>
    ) => {
      seen.entrance.push(a[3]);
      return real.playCollectionEntrance(...a);
    },
    drawCollectionVictory: (
      ...a: Parameters<typeof real.drawCollectionVictory>
    ) => {
      seen.finale.push(a[6]);
      return real.drawCollectionVictory(...a);
    },
  };
});

const {
  drawWornBehind,
  drawWornFront,
  greetWearer,
  cheerWearer,
  plazaGround,
  PLAZA_COLORS_SCALE,
} = await import("../../apps/client/src/plaza/plaza-cosmetics");
type Wearer = import("../../apps/client/src/plaza/plaza-cosmetics").Wearer;

/** A canvas that records every call and its arguments, in order. */
function recorder() {
  const calls: string[] = [];
  const ctx: Record<string, unknown> = new Proxy(
    {},
    {
      get(target: Record<string, unknown>, key: string) {
        if (key in target) return target[key];
        if (key === "canvas") return { width: 1000, height: 1000 };
        if (key === "getTransform")
          return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
        if (key === "createLinearGradient" || key === "createRadialGradient")
          return () => ({ addColorStop() {} });
        return (...args: unknown[]) =>
          void calls.push(`${key}(${args.map(String).join(",")})`);
      },
      set(target: Record<string, unknown>, key: string, v) {
        target[key] = v;
        calls.push(`${key}=${String(v)}`);
        return true;
      },
    },
  );
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

/** Breaths and steps the Plaza gives a body (plaza-scene.ts bodyPose), and a
 *  jump's height. */
const POSES = [
  { bob: 0, z: 0 },
  { bob: 1.2, z: 0 },
  { bob: -1.2, z: 0 },
  { bob: 4, z: 0 },
  { bob: 0.6, z: 18 },
];
const opts = { now: 4321, reduced: false, low: false, full: true };
const at = (b: Partial<Wearer>, pose: (typeof POSES)[number]): Wearer => ({
  x: 500,
  y: 600,
  face: -1,
  view: "down",
  ...b,
  ...pose,
});
/** The shadow's centre line (plaza-scene.ts drawBody): never bobbed. */
const shadowY = (b: Wearer) => b.y + plazaGround(b.character).drop;

beforeEach(() => {
  seen.skin.length = 0;
  seen.entrance.length = 0;
  seen.finale.length = 0;
});

describe("Plaza: what lies on the ground stays at the shadow's level", () => {
  // Every aura in the game: the Shop's, the rewards' (the Founder's among
  // them) and the raids'.
  const auras = [
    ...new Set([
      ...[...LOOK_ITEMS, ...REWARD_ITEMS]
        .filter((i) => i.slot === "aura")
        .map((i) => i.id),
      ...Object.entries(RAID_COSMETICS)
        .filter(([, c]) => c.slot === "aura")
        .map(([id]) => id),
    ]),
  ];
  it("covers every aura", () => {
    expect(auras).toContain(FOUNDER_PACK.auraId);
    expect(auras.length).toBeGreaterThan(20);
  });
  for (const aura of auras)
    it(`the ${aura} draws the same whatever the body's breath or jump`, () => {
      const frames = POSES.map((pose) => {
        const r = recorder();
        const b = at({ aura, character: "pyranda" }, pose);
        drawWornBehind(r.ctx, b, opts);
        drawWornFront(r.ctx, b, opts);
        return r.calls.join("\n");
      });
      expect(frames[0].length).toBeGreaterThan(100);
      for (const f of frames.slice(1)) expect(f).toBe(frames[0]);
    });

  // Every champion skin with effects (a Mythical's Awakening rings, an
  // Epic's signature floor, a Goldmend's), at its last stage.
  const skins = CHAMPION_SKINS.filter((s) => SKIN_ART[s.id]);
  it("covers every Mythical and every skin with effects", () => {
    expect(
      skins.filter((s) => s.rarity === "mythical" && SKIN_ART[s.id].mythic)
        .length,
    ).toBeGreaterThan(10);
    expect(skins.length).toBeGreaterThan(50);
  });
  for (const skin of skins)
    it(`${skin.id}: its floor lies on the shadow, never on the breath`, () => {
      for (const pose of POSES) {
        const b = at(
          { character: skin.champion, skin: { skin: skin.id, stage: 3 } },
          pose,
        );
        drawWornBehind(recorder().ctx, b, opts);
        const ctx = seen.skin.at(-1)!;
        expect(fxGroundY(ctx), `bob ${pose.bob}, z ${pose.z}`).toBeCloseTo(
          shadowY(b),
          6,
        );
        // What it wears on the body moves with the body: the head rises
        // with the breath and the jump, its height at rest does not.
        expect(fxGroundY(ctx) - ctx.headY - ctx.standing!).toBeCloseTo(
          pose.bob + pose.z,
          6,
        );
      }
    });

  it("an entrance and a finale start from the shadow's ground", () => {
    for (const pose of POSES) {
      const b = at(
        {
          character: "pyranda",
          entrance: "galaxy-entrance",
          victory: "galaxy-victory",
        },
        pose,
      );
      greetWearer(b);
      cheerWearer(b, opts.now);
      drawWornBehind(recorder().ctx, b, opts);
      drawWornBehind(recorder().ctx, b, { ...opts, now: opts.now + 16 });
    }
    expect(seen.entrance.length).toBe(POSES.length);
    expect(new Set(seen.entrance.map((y) => y.toFixed(6))).size).toBe(1);
    // Both take the feet line as their origin and add the feet's depth
    // themselves (collection-fx.ts): that lands on the shadow's centre.
    const landsAt = (y: number) =>
      y + WORLD_ART.fighterFeet * PLAZA_COLORS_SCALE;
    const shadow = shadowY(at({ character: "pyranda" }, POSES[0]));
    expect(landsAt(seen.entrance[0])).toBeCloseTo(shadow, 6);
    expect(seen.finale.length).toBeGreaterThan(0);
    expect(new Set(seen.finale.map((y) => y.toFixed(6))).size).toBe(1);
    expect(landsAt(seen.finale[0])).toBeCloseTo(shadow, 6);
  });
});
