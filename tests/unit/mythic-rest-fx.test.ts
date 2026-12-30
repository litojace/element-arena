import { describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { drawGoldmendFx } from "../../apps/client/src/skins/goldmend-fx";
import { GOLDMEND_LOOK } from "../../apps/client/src/skins/goldmend-look";
import { RUNES, runeSeal } from "../../apps/client/src/skins/rune-seal";
import {
  drawSkinFx,
  type FxContext,
  type FxParticle,
} from "../../apps/client/src/skins/skin-fx";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";

/**
 * What a Mythical wears in light at rest (owner, 26 Dec): a ring at its feet
 * from Stage I, a plain ring of runes on a Void Knight's back, motes that
 * never cross a face, and nothing that orbits a knight (owner, 30 Dec).
 */
type Call = { name: string; args: unknown[] };
function recorder() {
  const calls: Call[] = [];
  const g: any = new Proxy(
    {},
    {
      get: (_, name) =>
        name === "then"
          ? undefined
          : (...args: unknown[]) => (
              calls.push({ name: String(name), args }),
              g
            ),
    },
  );
  return { g, calls };
}
const HEAD_Y = 120,
  FEET_Y = 174;
function rest(over: Partial<FxContext> = {}) {
  const front = recorder(),
    behind = recorder(),
    motes: FxParticle[] = [];
  const ctx: FxContext = {
    g: front.g,
    under: behind.g,
    emit: (p) => motes.push(p),
    chance: () => true,
    x: 200,
    y: FEET_Y,
    headX: 200,
    headY: HEAD_Y,
    sc: 1,
    now: 10_000,
    dt: 0.05,
    angle: Math.PI / 2,
    moving: false,
    dashing: false,
    hurt: false,
    defeated: false,
    greeting: false,
    celebrating: false,
    knockedOut: false,
    ultimate: false,
    ambient: true,
    ...over,
  };
  return { ctx, front: front.calls, behind: behind.calls, motes };
}
const strokes = (calls: Call[]) =>
  calls.filter((c) => c.name === "strokePath").length;

describe("a Mythical's light at rest", () => {
  it.each(Object.keys(GOLDMEND_LOOK) as CharacterId[])(
    "keeps every mote behind %s, never over its face",
    (id) => {
      for (const stage of [1, 2, 3]) {
        const r = rest();
        drawGoldmendFx(r.ctx, id, stage);
        expect(r.motes.length).toBeGreaterThan(0);
        expect(r.motes.every((m) => m.behind)).toBe(true);
      }
    },
  );

  it("keeps every mote behind a Void Knight too", () => {
    const r = rest();
    drawSkinFx(r.ctx, SKIN_ART["voltkit-stormcrown"], 3);
    expect(r.motes.length).toBeGreaterThan(0);
    expect(r.motes.every((m) => m.behind)).toBe(true);
  });

  it("puts one still ring under a Stage I, and more at Stage II", () => {
    const at = (draw: (ctx: FxContext, stage: number) => void) =>
      [1, 2].map((stage) => {
        const r = rest({ ambient: false });
        draw(r.ctx, stage);
        return strokes(r.front) + strokes(r.behind);
      });
    // A ring is two strokes: its near half and its far one.
    expect(at((c, s) => drawGoldmendFx(c, "voltkit", s))).toEqual([2, 4]);
    expect(
      at((c, s) => drawSkinFx(c, SKIN_ART["voltkit-stormcrown"], s)),
    ).toEqual([2, 4]);
  });

  it.each(
    CHAMPION_SKINS.filter((s) => s.collection === "void").map((s) => s.id),
  )("has nothing orbit %s at Stage III, from any side", (skin) => {
    for (const angle of [Math.PI / 2, -Math.PI / 2, 0, Math.PI])
      for (let now = 0; now < 7_000; now += 100) {
        const r = rest({ now, angle, ambient: false });
        drawSkinFx(r.ctx, SKIN_ART[skin], 3);
        // Only the shards were outlined triangles: the armor's glints are
        // filled ones, the seal and the floor lines and ellipses.
        expect(
          [...r.front, ...r.behind].filter((c) => c.name === "strokeTriangle"),
        ).toEqual([]);
      }
  });

  it("draws the seal of runes only: no closed shape, no triangle", () => {
    const r = rest();
    runeSeal(r.ctx, 0xffffff, 0xffffff);
    expect(new Set(r.behind.map((c) => c.name))).toEqual(
      new Set([
        "fillStyle",
        "fillEllipse",
        "lineStyle",
        "strokeEllipse",
        "lineBetween",
      ]),
    );
  });

  it("has no two strokes of a rune cross each other", () => {
    const side = (
      [ax, ay, bx, by]: readonly number[],
      px: number,
      py: number,
    ) => Math.sign((bx - ax) * (py - ay) - (by - ay) * (px - ax));
    for (const rune of RUNES)
      for (const s of rune)
        for (const t of rune)
          if (s !== t)
            expect(
              side(s, t[0], t[1]) * side(s, t[2], t[3]) < 0 &&
                side(t, s[0], s[1]) * side(t, s[2], s[3]) < 0,
            ).toBe(false);
  });
});
