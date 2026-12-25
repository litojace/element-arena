import { afterEach, describe, expect, it } from "vitest";
import type { CharacterId } from "@arena/shared";
import { rigAssets } from "../../apps/client/src/animation/assets";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import {
  heldCandle,
  slungCandle,
} from "../../apps/client/src/skins/tailored/costumes/voltkit/lantern";
import {
  previewTailored,
  type Direction,
} from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored";

// What a tailored costume carries: painted bolder for a fight, and lit where
// its candle is drawn.
const LOOK = { skin: "voltkit-hon-viet", stage: 1 };
const CANVAS = "-40 -40 280 280";
const draw = (
  dir: "down" | "left",
  part: "body" | "armL",
  arms: "rest" | "raised" = "rest",
) =>
  creatureSvgRenderer(
    "voltkit",
    dir,
    "normal",
    LOOK,
    false,
    arms,
  )(part, CANVAS);
/** Where a drawing's lit piece is, through every transform round it. */
function litAt(svg: string) {
  const open: string[] = [];
  for (const [tag, close] of svg.matchAll(/<(\/?)g\b[^>]*>/g)) {
    if (close) open.pop();
    else if (tag.includes('class="lume"')) break;
    else open.push(/transform="([^"]*)"/.exec(tag)?.[1] ?? "");
  }
  let [x, y] = [0, 0];
  for (const transform of open.reverse())
    for (const [, kind, list] of [
      ...transform.matchAll(/(\w+)\(([^)]*)\)/g),
    ].reverse()) {
      const v = list
        .trim()
        .split(/[\s,]+/)
        .map(Number);
      if (kind === "translate") [x, y] = [x + v[0], y + (v[1] ?? 0)];
      else if (kind === "scale") [x, y] = [x * v[0], y * (v[1] ?? v[0])];
      else if (kind === "matrix")
        [x, y] = [v[0] * x + v[2] * y + v[4], v[1] * x + v[3] * y + v[5]];
      else if (kind === "rotate") {
        const a = (v[0] * Math.PI) / 180;
        [x, y] = [
          x * Math.cos(a) - y * Math.sin(a),
          x * Math.sin(a) + y * Math.cos(a),
        ];
      } else throw new Error(`litAt: unknown transform ${kind}(${list})`);
    }
  return { x, y };
}

afterEach(() => {
  for (const id of ["voltkit", "tidefin"])
    previewTailored(`${id}-hon-viet`, null);
});

describe("the star lantern's living flame", () => {
  it.each(["down", "left"] as const)("burns in A's lantern (%s)", (dir) => {
    previewTailored(LOOK.skin, "a");
    const { part, x, y } = slungCandle(dir),
      lit = litAt(draw(dir, part as "body"));
    expect(lit.x).toBeCloseTo(x, 0);
    expect(lit.y).toBeCloseTo(y, 0);
  });
  it.each([
    ["down", false],
    ["down", true],
    ["left", false],
  ] as const)("burns in B's lantern (%s, arm raised: %s)", (dir, raised) => {
    previewTailored(LOOK.skin, "b");
    const { part, x, y } = heldCandle(dir, { armL: raised, armR: false }),
      lit = litAt(
        draw(dir, part as "body" | "armL", raised ? "raised" : "rest"),
      );
    expect(lit.x).toBeCloseTo(x, 0);
    expect(lit.y).toBeCloseTo(y, 0);
  });
});

describe("props in a fight", () => {
  const marks = (svg: string) =>
    svg.match(/<(path|ellipse|circle)\b/g)?.length ?? 0;
  it.each([
    ["voltkit", "a", "body"],
    ["voltkit", "b", "armL"],
    ["voltkit", "a", "head"],
    ["tidefin", "b", "armR"],
  ] as const)("%s %s draws a bolder %s", (id, direction, part) => {
    const look = { skin: `${id}-hon-viet`, stage: 1 };
    previewTailored(look.skin, direction as Direction);
    const [whole, small] = [false, true].map((forFight) =>
      marks(
        creatureSvgRenderer(
          id as CharacterId,
          "down",
          "normal",
          look,
          false,
          "rest",
          forFight,
        )(part, CANVAS),
      ),
    );
    expect(small).toBeLessThan(whole);
    // The rig's own textures are the bold ones.
    const key = `rig-${id}-down-${part}~${look.skin}`;
    const texture = rigAssets(id as CharacterId, look, ["down"]).find(
      (asset) => asset.key === key,
    );
    expect(texture, key).toBeDefined();
    expect(marks(atob(texture!.url.split(",")[1]))).toBe(small);
  });
});
