import { describe, expect, it, vi } from "vitest";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import {
  drawSkinFx,
  type FxContext,
} from "../../apps/client/src/skins/skin-fx";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import {
  LEGEND_TOUCH,
  legendTouchOf,
} from "../../apps/client/src/skins/legend-touch";
import {
  legendBlow,
  legendCast,
  legendHit,
} from "../../apps/client/src/battle/legend-fx";
import { Arena } from "../../apps/server/src/simulation";
import {
  drawToken,
  type TokenShape,
} from "../../apps/client/src/battle/fx-tokens";

/**
 * A Legendary's cast and hit
 * pieces (themed tokens through the effects engine) and its living prop.
 */
const wearer = (skin: string, character = skin.split("-")[0]) => ({
  character,
  championLooks: { [character]: { skin } },
  x: 100,
  y: 100,
  angle: 0,
});
const fxStub = (lavish: boolean, reduced = false) => {
  const burst = vi.fn(),
    lay = vi.fn(),
    trail = vi.fn((_key: string, _every: number, emit: () => void) => emit());
  return { fx: { lavish, reduced, burst, lay, trail } as any, burst, lay };
};

function recorder() {
  const commands: unknown[][] = [];
  const g: any = new Proxy(
    {},
    {
      get:
        (_t, k) =>
        (...args: unknown[]) => {
          commands.push([k, ...args]);
          return g;
        },
    },
  );
  return { g, commands };
}
const finite = (commands: unknown[][]) =>
  commands.every((c) =>
    c
      .slice(1)
      .every((v) =>
        typeof v === "number"
          ? Number.isFinite(v)
          : Array.isArray(v)
            ? v.every((p: any) => Number.isFinite(p.x) && Number.isFinite(p.y))
            : true,
      ),
  );

describe("Legendary touch (prototype)", () => {
  it("has a touch for every Legendary collection, and none for other tiers", () => {
    const collections = new Set(
      CHAMPION_SKINS.filter((s) => s.rarity === "legendary").map(
        (s) => s.collection!,
      ),
    );
    expect([...collections].sort()).toEqual(Object.keys(LEGEND_TOUCH).sort());
    for (const s of CHAMPION_SKINS)
      expect(!!legendTouchOf(s.id), s.id).toBe(s.rarity === "legendary");
  });

  it("casts 7 pieces at High and Medium, 3 on Low, and throws none with Reduce motion or another tier", () => {
    const cases: [boolean, boolean, string, number][] = [
      [true, false, "voltkit-sky-pirates", 7],
      [false, false, "voltkit-sky-pirates", 3],
      [false, true, "voltkit-sky-pirates", 0],
      [true, false, "voltkit-hero-squad", 0],
      [true, false, "voltkit-stormcrown", 0],
    ];
    for (const [lavish, reduced, skin, n] of cases) {
      const { fx, burst } = fxStub(lavish, reduced);
      legendCast(fx, wearer(skin), 0xffffff);
      const count = burst.mock.calls[0]?.[0].count ?? 0;
      expect(count, `${skin} ${lavish} ${reduced}`).toBe(n);
      if (n) {
        expect(burst.mock.calls[0][0]).toMatchObject({
          kind: "token",
          token: "coin",
          fixed: true,
        });
      }
    }
  });

  it("throws 5 hit pieces at High and Medium, 2 on Low, and none for another tier", () => {
    for (const lavish of [true, false]) {
      const other = fxStub(lavish);
      legendHit(other.fx, wearer("voltkit-hero-squad"), 0, 0, 1);
      expect(other.burst).not.toHaveBeenCalled();
      const { fx, burst } = fxStub(lavish);
      legendHit(fx, wearer("tidefin-wa-no-kokoro"), 0, 0, 1);
      expect(burst.mock.calls[0][0]).toMatchObject({
        count: lavish ? 5 : 2,
        kind: "token",
        token: "petal",
      });
    }
  });

  // The server names who dealt a hit as its source, never its owner: read as
  // the owner, no Legendary's hit ever showed a piece (26 Dec).
  it("throws the pieces of whoever dealt a hit, as the server tells it", () => {
    const arena = new Arena("PVP123", "duel");
    arena.add("a", "A", "voltkit");
    arena.add("b", "B", "mossloth");
    const [a, b] = arena.players;
    a.championLooks = { voltkit: { skin: "voltkit-sky-pirates" } };
    arena.phase = "playing";
    arena.damage(b, 5, a.id);
    const hit = arena.events.find((e) => e.kind === "hit")!;
    expect(hit).toMatchObject({ source: "a", target: "b" });
    const { fx, burst } = fxStub(true);
    legendBlow(fx, { ...hit, miss: true }, arena.players);
    expect(burst).not.toHaveBeenCalled();
    legendBlow(fx, hit, arena.players);
    expect(burst.mock.calls[0]?.[0]).toMatchObject({ token: "coin" });
  });

  it("lays 3 still pieces for a cast and a hit with Reduce motion, for every collection", () => {
    for (const [collection, touch] of Object.entries(LEGEND_TOUCH)) {
      const skin = CHAMPION_SKINS.find((s) => s.collection === collection)!;
      for (const angle of [0, Math.PI]) {
        const { fx, burst, lay } = fxStub(false, true);
        const p = { ...wearer(skin.id, skin.champion), angle };
        legendCast(fx, p, 0xffffff);
        legendHit(fx, p, 300, 200, 0xffffff);
        expect(burst, collection).not.toHaveBeenCalled();
        const [[cast], [hit]] = lay.mock.calls;
        expect([cast.token, hit.token]).toEqual([touch.cast, touch.hit]);
        expect([cast.at.length, hit.at.length]).toEqual([3, 3]);
        // On the side it aims at, clear of the caster; round the one hit.
        for (const at of cast.at)
          expect((at.x - p.x) * Math.cos(angle)).toBeGreaterThan(30);
        for (const at of hit.at)
          expect(Math.hypot(at.x - 300, at.y - 200)).toBeLessThan(40);
      }
    }
  });

  it("draws every token in a few finite Graphics calls, at any turn", () => {
    const shapes = new Set<TokenShape>(
      Object.values(LEGEND_TOUCH).flatMap((t) => [t.cast, t.hit]),
    );
    for (const shape of shapes)
      for (const turn of [0, 0.7, Math.PI / 2, 4]) {
        const { g, commands } = recorder();
        drawToken(g, shape, 10, 20, 5, turn, 0xff0000, 1);
        expect(commands.length, shape).toBeGreaterThan(0);
        // Each draw is a style call and a shape call: at most 4 draws.
        expect(commands.length, shape).toBeLessThanOrEqual(8);
        expect(finite(commands), shape).toBe(true);
      }
  });

  it("keeps a living prop's idle frame within the full budget, and draws none on Low", () => {
    for (const skin of ["voltkit-hon-viet"])
      for (const facing of ["down", "left", "right", "up"] as const)
        for (const ambient of [true, false]) {
          const { g, commands } = recorder();
          const ctx = {
            g,
            under: g,
            emit: vi.fn(),
            chance: () => false,
            x: 200,
            y: 174,
            headX: 200,
            headY: 120,
            sc: 1,
            now: 50_000,
            dt: 1 / 60,
            angle: Math.PI / 2,
            moving: false,
            dashing: false,
            hurt: false,
            defeated: false,
            greeting: false,
            celebrating: false,
            knockedOut: false,
            ultimate: false,
            ambient,
            facing,
            mount: (_p: unknown, x: number, y: number) => ({
              x: x * 0.5,
              y: y * 0.5,
            }),
          } as FxContext;
          drawSkinFx(ctx, { ...SKIN_ART[skin], trail: undefined }, 1);
          expect(commands.length, `${skin} ${facing}`).toBeLessThanOrEqual(
            ambient ? 40 : 20,
          );
          expect(finite(commands), `${skin} ${facing}`).toBe(true);
        }
  });
});

describe("Legendary ultimate motif and cast arc (prototype)", () => {
  it("swells an ultimate's motif to 1.5× for at most 250 ms, back to its size by 650 ms", async () => {
    const { ultBoost } =
      await import("../../apps/client/src/skins/epic-signature-fx");
    const at = (ms: number) => ultBoost(ms);
    expect(Math.max(...[0, 40, 80, 119].map(at))).toBeLessThanOrEqual(1.5);
    for (const ms of [120, 200, 249]) expect(at(ms)).toBe(1.5);
    expect(at(400)).toBeLessThan(1.5);
    expect(at(650)).toBeCloseTo(1, 5);
    expect(at(1200)).toBeCloseTo(1, 5);
  });

  it("keeps the cast's arc near the caster and under its nameplate", () => {
    const { fx, burst } = fxStub(true);
    for (const angle of [0, Math.PI / 2, Math.PI, -Math.PI / 2, -0.7])
      legendCast(fx, { ...wearer("voltkit-sky-pirates"), angle }, 1);
    for (const [o] of burst.mock.calls) {
      // Ground reach with drag: speed / drag. Height: z + up² / (2 grav).
      expect(o.speed[1] / o.drag).toBeLessThanOrEqual(70);
      expect(o.z + o.up[1] ** 2 / (2 * o.grav)).toBeLessThanOrEqual(45);
      // Mostly sideways: within ~40° of across the screen.
      expect(Math.abs(Math.sin(o.angle))).toBeLessThan(0.5);
    }
  });
});
