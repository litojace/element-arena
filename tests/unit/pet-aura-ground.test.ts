import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PET_SKINS } from "../../packages/shared/src/pets";
import { PET_VIEWS } from "../../apps/client/src/pets/pet-art";
import { petFlies, petShade } from "../../apps/client/src/pets/pet-gait";
import {
  mythicSprites,
  type MythicSprite,
} from "../../apps/client/src/pets/mythic-fx";
import {
  drawWithMythic,
  standAt,
} from "../../apps/client/src/pets/mythic-fx-canvas";
import { drawMythicInFight } from "../../apps/client/src/pets/mythic-fx-battle";
import type { Mat } from "../../apps/client/src/pets/pet-rig";
import type { Fx } from "../../apps/client/src/fx-engine";

// Owner, 15 Dec: a Mythic's aura never follows its gestures or its
// champion's: it lies still on the ground at its shadow, a circle or a flat
// ellipse, and moves only with where the pet stands. When the pet hops,
// its shadow shrinks and fades, and grows back as it lands.

const mythicals = PET_SKINS.filter((s) => s.rarity === "mythical");
const auraOf = (skin: (typeof mythicals)[number], view = "front" as const) =>
  mythicSprites(skin, 0.4, { view, moving: false }, []).filter((s) => s.space);

type M = [number, number, number, number, number, number];
const mul = (p: M, q: M): M => [
  p[0] * q[0] + p[2] * q[1],
  p[1] * q[0] + p[3] * q[1],
  p[0] * q[2] + p[2] * q[3],
  p[1] * q[2] + p[3] * q[3],
  p[0] * q[4] + p[2] * q[5] + p[4],
  p[1] * q[4] + p[3] * q[5] + p[5],
];
const round = (m: M) => m.map((v) => Math.round(v * 1e4) / 1e4).join(",");

/**
 * A 2D canvas that keeps its matrix (save, restore, translate, scale,
 * rotate, transform, setTransform, getTransform) and logs the matrix every
 * shape is drawn with: where on the screen each shape lands.
 */
function matrixCanvas(log: string[]) {
  let m: M = [1, 0, 0, 1, 0, 0];
  const stack: M[] = [];
  const ops: Record<string, (...a: number[]) => unknown> = {
    save: () => stack.push(m),
    restore: () => (m = stack.pop() ?? m),
    translate: (x, y) => (m = mul(m, [1, 0, 0, 1, x, y])),
    scale: (x, y) => (m = mul(m, [x, 0, 0, y, 0, 0])),
    rotate: (a) =>
      (m = mul(m, [Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a), 0, 0])),
    transform: (a, b, c, d, e, f) => (m = mul(m, [a, b, c, d, e, f])),
    setTransform: (...a: unknown[]) => {
      const t = a[0] as { a: number } & Record<string, number>;
      m =
        typeof t === "object"
          ? [t.a, t.b!, t.c!, t.d!, t.e!, t.f!]
          : (a as unknown as M);
    },
    getTransform: () => {
      const [a, b, c, d, e, f] = m;
      return { a, b, c, d, e, f };
    },
  };
  const drawn = new Set(["fill", "stroke", "fillRect", "strokeRect"]);
  const target: Record<string, unknown> = {
    canvas: { width: 300, height: 300 },
  };
  return new Proxy(target, {
    get(t, key: string) {
      if (key in ops) return ops[key];
      if (key in t) return t[key];
      if (key === "createLinearGradient" || key === "createRadialGradient")
        return () => ({ addColorStop() {} });
      if (key === "getLineDash") return () => [];
      return () => {
        if (drawn.has(key)) log.push(`${key} @ ${round(m)}`);
      };
    },
    set(t, key: string, v) {
      t[key] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
}

/** Two of the rig's poses as the stage draws them: a squash with a lean, a stretch with a hop. */
const POSES = [
  { lift: 0, tilt: 0, sx: 1, sy: 1 },
  { lift: 9, tilt: 0.3, sx: 1.18, sy: 0.8 },
  { lift: 4, tilt: -0.25, sx: 0.85, sy: 1.2 },
];

/** Draw `sprites` as the Lobby or the Shop does, in `pose`; the shapes' matrices. */
function drawPosed(
  sprites: readonly MythicSprite[],
  pose: (typeof POSES)[number],
  grounded: boolean,
  face = 1,
) {
  const log: string[] = [];
  const g = matrixCanvas(log);
  g.scale(2, 2);
  const stand = grounded
    ? { ground: standAt(g, face, 0), lift: pose.lift }
    : undefined;
  g.save();
  g.translate(50, 92 - pose.lift);
  g.rotate(pose.tilt);
  g.scale(face * pose.sx, pose.sy);
  g.translate(-50, -92);
  drawWithMythic(g, sprites, 0.4, undefined, () => {}, stand);
  g.restore();
  return log;
}

describe("a Mythic's aura stays on the ground (owner, 15 Dec)", () => {
  it("every Mythic's magic circle is drawn where it stands, never with its pose", () => {
    for (const skin of mythicals)
      for (const view of PET_VIEWS) {
        const all = mythicSprites(skin, 0.4, { view, moving: false }, []);
        const sigils = all.filter((s) => s.kind === "sigil");
        expect(sigils.length, `${skin.id} ${view}: its circle`).toBeGreaterThan(
          0,
        );
        const want = petFlies(skin) ? "float" : "ground";
        for (const s of sigils)
          expect(s.space, `${skin.id} ${view}`).toBe(want);
      }
  });

  it("a walker's aura stays a flat ellipse (not squashed, leaned or lifted) whatever its pose", () => {
    for (const skin of mythicals.filter((s) => !petFlies(s))) {
      const aura = auraOf(skin);
      const still = drawPosed(aura, POSES[0]!, true);
      expect(still.length, skin.id).toBeGreaterThan(0);
      for (const pose of POSES.slice(1))
        expect(
          drawPosed(aura, pose, true),
          `${skin.id} ${JSON.stringify(pose)}`,
        ).toEqual(still);
      // And the check can fail: drawn with its pose, the aura moves.
      expect(drawPosed(aura, POSES[1]!, false)).not.toEqual(still);
    }
  });

  it("a flier's circle rises with its hover, but never leans or squashes with it", () => {
    for (const skin of mythicals.filter(petFlies)) {
      const aura = auraOf(skin);
      const a = drawPosed(aura, { lift: 9, tilt: 0, sx: 1, sy: 1 }, true);
      const b = drawPosed(
        aura,
        { lift: 9, tilt: 0.3, sx: 1.18, sy: 0.8 },
        true,
      );
      expect(b, skin.id).toEqual(a);
      expect(drawPosed(aura, POSES[0]!, true), skin.id).not.toEqual(a);
    }
  });

  it("turning round mirrors it in place, about the spot it stands on", () => {
    const g = matrixCanvas([]);
    const m = standAt(g, -1, 0) as unknown as Record<string, number>;
    // The foot (50, 92) stays put; x flips about it.
    expect(m.a * 50 + m.c * 92 + m.e).toBeCloseTo(50);
    expect(m.b * 50 + m.d * 92 + m.f).toBeCloseTo(92);
    expect(m.a).toBe(-1);
  });

  it("in a fight, too: its aura goes by its ground spot, never its pose", () => {
    const calls = (base: Mat) => {
      const log: string[] = [];
      const layer = new Proxy(
        {},
        {
          get:
            (_t, key: string) =>
            (...a: unknown[]) => {
              log.push(
                `${key}(${a.map((v) => (typeof v === "number" ? Math.round(v * 1e3) / 1e3 : "?")).join(",")})`,
              );
              return layer;
            },
        },
      );
      const fx = { g: layer, floor: layer, solid: layer, floorSolid: layer };
      const ground: Mat = [0.5, 0, 0, 0.5, 300, 200];
      for (const skin of mythicals)
        drawMythicInFight(
          fx as unknown as Fx,
          auraOf(skin),
          0.4,
          base,
          undefined,
          ground,
          0,
        );
      return log;
    };
    const still = calls([0.5, 0, 0, 0.5, 275, 154]);
    const c = Math.cos(0.3) * 0.5,
      s = Math.sin(0.3) * 0.5;
    expect(still.length).toBeGreaterThan(0);
    expect(calls([c * 1.2, s * 1.2, -s * 0.8, c * 0.8, 280, 140])).toEqual(
      still,
    );
  });
});

describe("a pet's shadow shrinks as it leaves the ground", () => {
  it("is whole on the ground and falls as it rises, never below 0.4", () => {
    expect(petShade(0)).toBe(1);
    expect(petShade(-3)).toBe(1);
    let last = 1;
    for (let lift = 1; lift <= 40; lift++) {
      const k = petShade(lift);
      expect(k).toBeLessThan(last + 1e-9);
      expect(k).toBeGreaterThanOrEqual(0.4);
      last = k;
    }
    expect(petShade(6)).toBeLessThan(petShade(2));
    expect(petShade(40)).toBe(0.4);
  });

  it("every place a pet stands reads that rule (Lobby, Shop stage, Plaza, battle)", () => {
    const src = (p: string) =>
      readFileSync(
        new URL(`../../apps/client/src/${p}`, import.meta.url),
        "utf8",
      );
    for (const p of [
      "pets/lobby-pet-rig.ts",
      "screens/pet-stage-rig.ts",
      "plaza/plaza-pets.ts",
      "pets/pet-follow.ts",
    ])
      expect(src(p), p).toMatch(/petShade\(lift\)/);
    // The Lobby's shadow is a page element: its size and fade follow it.
    const css = src("themes/poster/lobby-pet.css");
    expect(css).toMatch(/scale:\s*var\(--pet-shade/);
    expect(css).toMatch(/opacity:\s*var\(--pet-shade/);
  });
});
