import { afterEach, describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import { fightAssets, rigAssets } from "../../apps/client/src/animation/assets";
import {
  creatureParts,
  creatureSvgRenderer,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import {
  heldCandle,
  POLE,
  slungCandle,
} from "../../apps/client/src/skins/tailored/costumes/voltkit/lantern";
import {
  previewTailored,
  tailoredFor,
  type Direction,
} from "../../apps/client/src/skins/tailored/preview";
import "../../apps/client/src/skins/tailored";

// What a tailored costume carries: painted bolder for a fight, and lit where
// its candle is drawn.
const LOOK = { skin: "voltkit-hon-viet", stage: 1 };
const CANVAS = "-40 -40 280 280";
const draw = (
  dir: "down" | "left" | "up",
  part: CreaturePart,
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
/** Where a drawing's lit pieces are, through every transform round each. */
function allLit(svg: string) {
  const open: string[] = [],
    found: { x: number; y: number }[] = [];
  for (const [tag, close] of svg.matchAll(/<(\/?)g\b[^>]*>/g)) {
    if (close) open.pop();
    else {
      if (tag.includes('class="lume"')) found.push(originOf(open));
      open.push(/transform="([^"]*)"/.exec(tag)?.[1] ?? "");
    }
  }
  return found;
}
const litAt = (svg: string) => allLit(svg)[0]!;
/** Where the origin of a drawing inside these transforms lands. */
function originOf(transforms: readonly string[]) {
  let [x, y] = [0, 0];
  for (const transform of [...transforms].reverse())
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
  it("hangs as far out and as high from behind", () => {
    previewTailored(LOOK.skin, "a");
    const front = litAt(draw("down", "body")),
      behind = creatureParts.flatMap((part) => allLit(draw("up", part)));
    expect(
      behind.some(
        ({ x, y }) =>
          Math.abs(x - (200 - front.x)) < 6 && Math.abs(y - front.y) < 3,
      ),
      `front ${JSON.stringify(front)}, behind ${JSON.stringify(behind)}`,
    ).toBe(true);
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

// The scarf's layer is over the near arm in profile (creature-profile.ts):
// ends drawn there hid the sleeve of the arm that casts.
it("hangs Voltkit A's scarf ends behind the near arm in profile", () => {
  previewTailored(LOOK.skin, "a");
  const FRINGE = "#fff3dc",
    fringed = (dir: "down" | "left", part: "body" | "scarf") =>
      creatureSvgRenderer(
        "voltkit",
        dir,
        "normal",
        LOOK,
      )(part, CANVAS).includes(FRINGE);
  expect(fringed("left", "scarf")).toBe(false);
  expect(fringed("left", "body")).toBe(true);
  expect(fringed("down", "scarf")).toBe(true);
});

// With both paws free, the ribbon is all that holds the lantern on.
it.each(["down", "left", "up"] as const)(
  "A's ribbon is knotted on the lantern's rod (%s)",
  (dir) => {
    const { lantern, foot, tie } = POLE[dir],
      knot = tie[tie.length - 1],
      run = [lantern.x - foot[0], lantern.y - foot[1]],
      off = [knot[0] - foot[0], knot[1] - foot[1]],
      long = Math.hypot(run[0], run[1]);
    // On the rod's line, and between its two ends.
    expect(Math.abs(run[0] * off[1] - run[1] * off[0]) / long).toBeLessThan(3);
    const along = (run[0] * off[0] + run[1] * off[1]) / long;
    expect(along).toBeGreaterThan(0);
    expect(along).toBeLessThan(long - lantern.r);
  },
);

describe("the costumes' lights", () => {
  const costumes = (["voltkit", "tidefin", "glacelle"] as const).flatMap((id) =>
    (["a", "b"] as const).flatMap((direction) =>
      ([false, true] as const).map((small) => ({ id, direction, small })),
    ),
  );
  it.each(costumes)(
    "$id $direction keeps a light that breathes and one that glints (in a fight: $small), and never blinks",
    ({ id, direction, small }) => {
      const look = { skin: `${id}-hon-viet`, stage: 1 };
      previewTailored(look.skin, direction);
      for (const dir of ["down", "left"] as const) {
        const draw = creatureSvgRenderer(
          id,
          dir,
          "normal",
          look,
          false,
          "rest",
          small,
        );
        const kinds = new Set(
          creatureParts.flatMap((part) =>
            [...draw(part, CANVAS).matchAll(/data-lume="(\w+)"/g)].map(
              ([, kind]) => kind,
            ),
          ),
        );
        expect(kinds, `${id} ${dir}`).toContain("pulse");
        expect(
          kinds.has("twinkle") || kinds.has("chase"),
          `${id} ${dir} glints`,
        ).toBe(true);
        expect(kinds, `${id} ${dir}`).not.toContain("blink");
      }
    },
  );
});

describe("props in a fight", () => {
  const marks = (svg: string) =>
    svg.match(/<(path|ellipse|circle)\b/g)?.length ?? 0;
  /** The marks of a front part's texture in a set of a costume's. */
  const marksOf = (assets: ReturnType<typeof rigAssets>, part: string) => {
    const texture = assets.find((asset) =>
      new RegExp(`-down-${part}~[a-z-]+$`).test(asset.key),
    );
    expect(texture, `the texture of ${part}`).toBeDefined();
    return marks(atob(texture!.url.split(",")[1]));
  };
  it.each([
    ["voltkit", "a", "backpiece"],
    ["voltkit", "b", "armL"],
    ["voltkit", "a", "head"],
    ["tidefin", "b", "armL"],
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
    // Textures, made anew: whole sets are kept per look, whatever the direction.
    const textured = (forFight: boolean) =>
      marksOf(rigAssets(id as CharacterId, look, ["down"], forFight), part);
    expect(textured(true)).toBe(small);
    expect(textured(false)).toBe(whole);
  });
  it("gives a fight the bold set and the Lobby the whole one", () => {
    const look = { skin: "tidefin-hon-viet", stage: 1 };
    previewTailored(look.skin, "b");
    expect(marksOf(fightAssets("tidefin", look), "armL")).toBeLessThan(
      marksOf(rigAssets("tidefin", look), "armL"),
    );
  });
});

describe("a rig in a tailored costume", () => {
  it("draws the outfit once for each view and arm pose, not again for every expression or stage", () => {
    const skin = "glacelle-hon-viet";
    previewTailored(skin, "a");
    const dress = vi.spyOn(tailoredFor(skin)!, "dress");
    // For a fight, as no other test here draws it: the last outfit is remembered.
    for (const stage of [1, 3])
      rigAssets(
        "glacelle",
        { skin, stage },
        ["down", "left", "right", "up"],
        true,
      );
    const views = dress.mock.calls.map(([{ dir, arms }]) => `${dir}/${arms}`);
    dress.mockRestore();
    expect(views.length).toBeGreaterThanOrEqual(3);
    expect(views).toHaveLength(new Set(views).size);
  });
});

describe("Tidefin's lamp and blade", () => {
  const look = { skin: "tidefin-hon-viet", stage: 3 };
  const piece = (dir: "down" | "left" | "up", part: "body" | "armL" | "armR") =>
    creatureSvgRenderer("tidefin", dir, "normal", look)(part, CANVAS);
  it.each(["a", "b"] as const)(
    "%s carries the lamp in the paw that never draws the blade, and never raises it",
    (direction) => {
      previewTailored(look.skin, direction);
      for (const dir of ["down", "left", "up"] as const) {
        expect(piece(dir, "armL"), dir).toContain('class="lume"');
        expect(piece(dir, "armR"), dir).not.toContain('class="lume"');
      }
      const raised = rigAssets("tidefin", look)
        .map(({ key }) => key)
        .filter((key) => key.includes("-raised"));
      expect(raised.some((key) => key.includes("armR"))).toBe(true);
      expect(raised.filter((key) => key.includes("armL"))).toEqual([]);
    },
  );
});
