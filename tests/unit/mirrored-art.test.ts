import type { CharacterId } from "@arena/shared";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  partLayout,
  partsFor,
  rigAssets,
  rigKey,
  skinSuffix,
} from "../../apps/client/src/animation/assets";
import { emptyArt } from "../../apps/client/src/animation/empty-art";
import {
  isMirrorOf,
  mirroredArt,
} from "../../apps/client/src/animation/mirrored-art";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import { creatureSvgRenderer } from "../../apps/client/src/creature-design";
import { shapesOf } from "../../apps/client/src/skins/svg-points";
import {
  championAssets,
  facingAssets,
} from "../../apps/client/src/story/comic/cast/champion";
import { drawClassic } from "./classic-cast";
import { fakeRig } from "./fake-rig";
import { drawOlder } from "./older-drawing";

vi.mock("phaser", () => ({ default: {} }));
drawClassic();

const WHO: CharacterId = "tidefin";
const VIEWS = ["down", "left", "right", "up"] as const;
/** Each view that shows another's picture, mirrored. */
const PAIRS = [
  ["up", "down"],
  ["right", "left"],
] as const;
const key = (dir: (typeof VIEWS)[number], suffix = "") =>
  rigKey(WHO, dir, "backpiece", suffix);
const bladesOf = (skin?: string) =>
  rigAssets(WHO, skin ? { skin: `${WHO}-${skin}` } : null, [...VIEWS])
    .map((a) => a.key)
    .filter((k) => k.includes("-backpiece") && !k.includes("~lume"));

beforeEach(() => useRedesign(WHO, POLISHED[WHO]!));
afterEach(() => useRedesign(WHO, null));

// Shared, it makes room for the arms raised from behind (Tidefin had passed
// what a champion's textures may take: redesign-texture-area.test.ts).
describe("the far arm in profile", () => {
  it("is one texture for the left and the right, and the near arm has its own in each", () => {
    const keys = rigAssets(WHO, null, [...VIEWS]).map((a) => a.key),
      arm = (dir: "left" | "right", which: "armL" | "armR") =>
        rigKey(WHO, dir, which, "");
    expect(keys).toContain(arm("left", "armL"));
    expect(keys).not.toContain(arm("right", "armL"));
    expect(mirroredArt.get(arm("right", "armL"))).toMatchObject({
      key: arm("left", "armL"),
      flipX: true,
    });
    expect(keys).toContain(arm("right", "armR"));
  });
});

describe("a weapon on the back", () => {
  it("is drawn from behind and from the right as the other view's mirror", () => {
    const points = (dir: (typeof VIEWS)[number]) =>
      [
        ...shapesOf(creatureSvgRenderer(WHO, dir, "normal", null)("backpiece")),
      ].flat();
    for (const [dir, plain] of PAIRS) {
      const own = points(dir),
        other = points(plain);
      expect(own.length, dir).toBe(other.length);
      own.forEach(([x, y], i) => {
        expect(x).toBeCloseTo(200 - other[i]![0], 0);
        expect(y).toBeCloseTo(other[i]![1], 0);
      });
    }
  });

  it("takes two textures for its four views", () => {
    expect(bladesOf().sort()).toEqual([key("down"), key("left")]);
  });

  it("turns about the view's own joint, in the other view's crop mirrored", () => {
    bladesOf();
    for (const [dir, plain] of PAIRS) {
      const art = mirroredArt.get(key(dir))!;
      expect(art.key).toBe(key(plain));
      const { box } = partLayout(WHO, "backpiece", plain),
        { x, y } = partLayout(WHO, "backpiece", dir);
      expect(art).toMatchObject({ x, y });
      expect(200 - box[0]! - box[2]! + art.originX * box[2]!).toBeCloseTo(
        x * 2 + 100,
      );
    }
  });

  describe("under a costume from before the tailored ones", () => {
    drawOlder("tidefin-sky-pirates");

    it("has a texture for each view where it puts its own there", () => {
      expect(bladesOf("sky-pirates")).toHaveLength(4);
    });
  });

  it("has its own texture when the view it mirrors isn't asked for", () => {
    const made = rigAssets(WHO, null, ["up"]).map((a) => a.key);
    expect(made).toContain(key("up"));
  });
});

describe("the parts behind a body, from the right", () => {
  const BACK = ["tail", "wings", "backpiece", "earFar"] as const;
  const draw = (id: CharacterId, dir: "left" | "right", skin?: string) =>
    creatureSvgRenderer(id, dir, "normal", skin ? { skin } : null);
  const borrowed = (id: CharacterId, skin?: string) => {
    const made = new Set(
      rigAssets(id, skin ? { skin } : null, [...VIEWS]).map((a) => a.key),
    );
    return BACK.filter(
      (part) =>
        partsFor(id).includes(part) &&
        !made.has(rigKey(id, "right", part, skin ? `~${skin}` : "")) &&
        !emptyArt.has(rigKey(id, "right", part, skin ? `~${skin}` : "")),
    );
  };
  it.each(Object.keys(POLISHED) as CharacterId[])(
    "of %s are the left view's, mirrored",
    (id) => {
      useRedesign(id, POLISHED[id]!);
      const points = (dir: "left" | "right", part: (typeof BACK)[number]) =>
        [...shapesOf(draw(id, dir)(part))].flat();
      const lent = borrowed(id);
      expect(lent.length).toBeGreaterThan(0);
      expect(lent).toEqual(
        BACK.filter(
          (p) => partsFor(id).includes(p) && points("left", p).length,
        ),
      );
      for (const part of lent) {
        const own = points("right", part),
          other = points("left", part);
        expect(own.length, part).toBe(other.length);
        own.forEach(([x, y], i) => {
          expect(Math.abs(x - (200 - other[i]![0])), part).toBeLessThan(0.1);
          expect(Math.abs(y - other[i]![1]), part).toBeLessThan(0.1);
        });
      }
      useRedesign(id, null);
    },
  );

  it("are lent under a tailored costume, print and all", () => {
    useRedesign("cindrake", POLISHED.cindrake!);
    expect(borrowed("cindrake", "cindrake-blue-flame")).toContain("tail");
    useRedesign("cindrake", null);
  });

  describe("under a costume from before the tailored ones", () => {
    drawOlder("cindrake-blue-flame");

    it("are its own where a costume's pattern isn't mirrored", () => {
      useRedesign("cindrake", POLISHED.cindrake!);
      expect(borrowed("cindrake", "cindrake-blue-flame")).not.toContain("tail");
      useRedesign("cindrake", null);
    });
  });
});

// The joint of a wing is lower from behind than from the front: measured from
// the front's, wings lent to the back sat 9 units under where they are drawn.
describe("a part lent to a view with a joint of its own", () => {
  it.each([
    ["voltkit", "voltkit-stormcrown", 3],
    ["mystowl", "mystowl-goldmend", 1],
  ] as const)(
    "%s's wings (%s) stay where they are drawn",
    (id, skin, stage) => {
      useRedesign(id, POLISHED[id]!);
      const look = { skin, stage };
      rigAssets(id, look, [...VIEWS]);
      const lent = mirroredArt.get(
          rigKey(id, "up", "wings", skinSuffix(id, look)),
        )!,
        front = partLayout(id, "wings", "down", look),
        back = partLayout(id, "wings", "up", look);
      useRedesign(id, null);
      expect(back.y).not.toBe(front.y);
      const top = lent.y * 2 + 130 - lent.originY * front.box[3];
      expect(top).toBeCloseTo(front.box[1], 6);
    },
  );
});

describe("one drawing as another's mirror", () => {
  const svg = (dir: string, art: string) =>
    `<svg><defs><linearGradient id="a-${dir}-b"/></defs><g stroke="#000">${art}</g></svg>`;
  const mirror = (art: string) =>
    `<g transform="translate(200 0) scale(-1 1)">${art}</g>`;
  const is = (own: string, plain: string) =>
    isMirrorOf(svg("right", own), svg("left", plain), "right", "left");
  const A = '<path d="M1 2"/>';

  it("is one when all of it is mirrored", () => {
    expect(is(mirror(A), A)).toBe(true);
    expect(is(`<g id="f">${mirror(A)}</g>`, `<g id="f">${A}</g>`)).toBe(true);
  });
  it("is none when a part of it is not", () => {
    expect(is(A, A)).toBe(false);
    expect(is(A + mirror(A), A + A)).toBe(false);
    expect(is(mirror(A) + A, A + A)).toBe(false);
    expect(is(mirror(A), '<path d="M1 3"/>')).toBe(false);
  });
});

describe("a rig that shows it", () => {
  it("mirrors the picture as it turns, and back", () => {
    const { part, frame } = fakeRig(WHO),
      blade = part(/-backpiece$/);
    for (const [angle, plain, flipX] of [
      [-Math.PI / 2, "down", true],
      [Math.PI, "left", false],
      [0, "left", true],
      [Math.PI / 2, "down", false],
    ] as const) {
      frame(50_000 + angle * 100, { angle });
      expect(blade.texture.key).toBe(key(plain));
      expect(!!blade.flipX, plain).toBe(flipX);
    }
  });
});

describe("a comic that shows it", () => {
  it("paints the picture a view borrows with that view's own", () => {
    for (const [dir, plain] of PAIRS) {
      const seen = facingAssets(championAssets(WHO, {}), WHO, new Set([dir]));
      expect(seen.map((a) => a.key)).toContain(key(plain));
    }
  });

  it("mirrors what is left of it in empty hands", () => {
    const EMPTY = "~empty-handed";
    const made = championAssets(WHO, { emptyHands: true }).map((a) => a.key);
    for (const [dir, plain] of PAIRS) {
      expect(mirroredArt.get(key(dir, EMPTY))?.key).toBe(key(plain, EMPTY));
      expect(made).toContain(key(plain, EMPTY));
    }
  });
});
