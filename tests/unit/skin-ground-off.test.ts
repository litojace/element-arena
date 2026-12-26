import { describe, expect, it } from "vitest";
import {
  drawSkinFx,
  type FxContext,
  type FxParticle,
} from "../../apps/client/src/skins/skin-fx";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// A story comic draws a skin without its ground ring (owner,
// 18 Dec: the ring at the fight's perspective sat too wide on the painted
// road). FxContext.noGround turns off every ring on the ground and the rune
// circle's ticks, nothing else; unset (fights, the Lobby, the Plaza), the
// skin draws exactly as before.

/** A Phaser Graphics stand-in that records paths, shapes and single lines. */
function graphics() {
  const paths: { x: number; y: number }[][] = [];
  const lines: number[][] = [];
  let path: { x: number; y: number }[] = [];
  const g: any = new Proxy(
    {},
    {
      get:
        (_, method) =>
        (...args: any[]) => {
          if (method === "beginPath") paths.push((path = []));
          if (method === "moveTo" || method === "lineTo")
            path.push({ x: args[0], y: args[1] });
          if (method === "lineBetween") lines.push(args);
          // A Legendary's shapes, each a mark of its own points.
          if (method === "strokePoints" || method === "fillPoints")
            paths.push(args[0]);
          if (/^(stroke|fill)(Ellipse|Circle)$/.test(String(method)))
            paths.push([{ x: args[0], y: args[1] }]);
          return g;
        },
    },
  );
  return { g, paths, lines };
}

function draw(skin: string, noGround: boolean | undefined) {
  const front = graphics(),
    back = graphics(),
    particles: FxParticle[] = [];
  const ctx: FxContext = {
    g: front.g,
    under: back.g,
    emit: (p) => particles.push(p),
    chance: () => true,
    x: 200,
    y: 174,
    headX: 200,
    headY: 130,
    sc: 2.1,
    now: 1234,
    dt: 0.016,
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
    ...(noGround === undefined ? {} : { noGround }),
  };
  drawSkinFx(ctx, SKIN_ART[skin], 3);
  const groundY = ctx.y + WORLD_ART.fighterFeet * ctx.sc;
  return {
    groundY,
    paths: [...front.paths, ...back.paths].map((p) =>
      p.map((q) => `${q.x.toFixed(2)},${q.y.toFixed(2)}`).join(" "),
    ),
    pathYs: [...front.paths, ...back.paths].map((p) => p.map((q) => q.y)),
    lines: [...front.lines, ...back.lines].map((l) =>
      l.map((v) => v.toFixed(2)).join(","),
    ),
    lineYs: [...front.lines, ...back.lines].map((l) => [l[1], l[3]]),
    particles: particles.length,
  };
}

/** What `off` drew less than `usual`: each removed mark's y values. */
function removed(usual: ReturnType<typeof draw>, off: ReturnType<typeof draw>) {
  const left = (all: string[], ys: number[][], kept: string[]) => {
    const pool = [...kept];
    const gone: number[][] = [];
    all.forEach((mark, i) => {
      const at = pool.indexOf(mark);
      if (at >= 0) pool.splice(at, 1);
      else gone.push(ys[i]);
    });
    return { gone, extra: pool.length };
  };
  const paths = left(usual.paths, usual.pathYs, off.paths);
  const lines = left(usual.lines, usual.lineYs, off.lines);
  return {
    gone: [...paths.gone, ...lines.gone],
    extra: paths.extra + lines.extra,
  };
}

const MYTHICALS = Object.entries(SKIN_ART)
  .filter(([, art]) => art.mythic || art.goldmend)
  .map(([id]) => id);
const LEGENDARIES = CHAMPION_SKINS.filter((s) => s.rarity === "legendary").map(
  (s) => s.id,
);
const RINGED = [...MYTHICALS, ...LEGENDARIES];

describe("a skin's ground ring, off in a story comic", () => {
  it("covers the Mythicals, the Goldmends and the Legendaries", () => {
    expect(MYTHICALS.length).toBeGreaterThanOrEqual(18);
    expect(LEGENDARIES.length).toBeGreaterThanOrEqual(18);
  });
  for (const skin of RINGED)
    it(`${skin}: with noGround it draws the same less its marks on the ground`, () => {
      const usual = draw(skin, undefined);
      const off = draw(skin, true);
      const { gone, extra } = removed(usual, off);
      // Nothing new, nothing moved: every mark it still draws is the usual one.
      expect(extra).toBe(0);
      // Every mark it left out lies on the ground: a ring, a rune tick
      // (within a ring's depth of the ground point, never up the body).
      const depth = 70 * 2.1 * WORLD_ART.groundY;
      for (const ys of gone)
        expect(
          ys.every((y) => Math.abs(y - usual.groundY) <= depth + 1),
          `${skin}: a mark off the ground was dropped`,
        ).toBe(true);
      // Its motes still rise.
      expect(off.particles > 0).toBe(usual.particles > 0);
    });
  it("drops a ground ring for every one of them", () => {
    const kept = RINGED.filter(
      (s) => removed(draw(s, undefined), draw(s, true)).gone.length === 0,
    );
    expect(kept, "skins whose ground ring stayed").toEqual([]);
  });
  it("draws as before when unset or false (fights, the Lobby, the Plaza)", () => {
    for (const skin of RINGED)
      expect(draw(skin, false)).toEqual(draw(skin, undefined));
  });
  it("only the story comic asks for it", () => {
    const src = join(__dirname, "../../apps/client/src");
    const rig = readFileSync(join(src, "animation/rig.ts"), "utf8");
    expect(rig).toContain("noGround: pose.skinGround === false");
    const comic = readFileSync(
      join(src, "story/comic/comic-actors.ts"),
      "utf8",
    );
    expect(comic).toContain("skinGround: false");
    for (const file of [
      "shop-preview.ts",
      "battle/arena-scene.ts",
      "plaza/plaza-scene.ts",
    ])
      expect(readFileSync(join(src, file), "utf8"), file).not.toContain(
        "skinGround",
      );
  });
});
