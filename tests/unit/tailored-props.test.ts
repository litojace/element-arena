import { CREASES } from "../../apps/client/src/champion-redesign/plush/closed-mitt";
import { holding } from "../../apps/client/src/skins/tailored/holding";
import { describe, expect, it, vi } from "vitest";
import type { CharacterId } from "@arena/shared";
import type { Mood } from "../../apps/client/src/creature-design";
import { fightAssets, rigAssets } from "../../apps/client/src/animation/assets";
import {
  creatureParts,
  creatureSvgRenderer,
  type CreaturePart,
} from "../../apps/client/src/creature-design";
import {
  POLE,
  slungCandle,
} from "../../apps/client/src/skins/tailored/costumes/voltkit/lantern";
import { definitions } from "../../apps/client/src/champion-redesign/kit";
import { shapesOf } from "../../apps/client/src/skins/svg-points";
import { lacBirdHeadOn } from "../../apps/client/src/skins/tailored/props/drum-feathers";
import type { TailoredLayers } from "../../apps/client/src/skins/tailored/types";
import { tailoredFor } from "../../apps/client/src/skins/tailored/preview";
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

describe("the star lantern's living flame", () => {
  it.each(["down", "left"] as const)("burns in the lantern (%s)", (dir) => {
    const { part, x, y } = slungCandle(dir),
      lit = litAt(draw(dir, part as "body"));
    expect(lit.x).toBeCloseTo(x, 0);
    expect(lit.y).toBeCloseTo(y, 0);
  });
  it("hangs as far out and as high from behind", () => {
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
});

// The scarf's layer is over the near arm in profile (creature-profile.ts):
// ends drawn there hid the sleeve of the arm that casts.
it("hangs Voltkit's scarf ends behind the near arm in profile", () => {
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
  "the ribbon is knotted on the lantern's rod (%s)",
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
    ([false, true] as const).map((small) => ({ id, small })),
  );
  it.each(costumes)(
    "$id keeps a light that breathes and one that glints (in a fight: $small), and never blinks",
    ({ id, small }) => {
      const look = { skin: `${id}-hon-viet`, stage: 1 };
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
    ["voltkit", "backpiece"],
    ["voltkit", "head"],
    ["tidefin", "armL"],
  ] as const)("%s draws a bolder %s", (id, part) => {
    const look = { skin: `${id}-hon-viet`, stage: 1 };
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
    const textured = (forFight: boolean) =>
      marksOf(rigAssets(id as CharacterId, look, ["down"], forFight), part);
    expect(textured(true)).toBe(small);
    expect(textured(false)).toBe(whole);
  });
  it("gives a fight the bold set and the Lobby the whole one", () => {
    const look = { skin: "tidefin-hon-viet", stage: 1 };
    expect(marksOf(fightAssets("tidefin", look), "armL")).toBeLessThan(
      marksOf(rigAssets("tidefin", look), "armL"),
    );
  });
});

describe("a rig in a tailored costume", () => {
  it("draws the outfit once for each view and arm pose, not again for every expression or stage", () => {
    const skin = "glacelle-hon-viet";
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
  it("draws a Mythical's costume for the stage it is worn at", () => {
    const skin = "voltkit-stormcrown";
    const dress = vi.spyOn(tailoredFor(skin)!, "dress");
    for (const stage of [1, 2, 3])
      rigAssets("voltkit", { skin, stage }, ["down"], true);
    const stages = dress.mock.calls.map(([{ stage }]) => stage);
    dress.mockRestore();
    expect([...new Set(stages)]).toEqual([1, 2, 3]);
  });
});

describe("Tidefin's lamp and blade", () => {
  const look = { skin: "tidefin-hon-viet", stage: 3 };
  const piece = (dir: "down" | "left" | "up", part: "body" | "armL" | "armR") =>
    creatureSvgRenderer("tidefin", dir, "normal", look)(part, CANVAS);
  it("carries the lamp in the paw that never draws the blade, and never raises it", () => {
    for (const dir of ["down", "left", "up"] as const) {
      expect(piece(dir, "armL"), dir).toContain('class="lume"');
      expect(piece(dir, "armR"), dir).not.toContain('class="lume"');
    }
    const raised = rigAssets("tidefin", look)
      .map(({ key }) => key)
      .filter((key) => key.includes("-raised"));
    expect(raised.some((key) => key.includes("armR"))).toBe(true);
    expect(raised.filter((key) => key.includes("armL"))).toEqual([]);
  });
});

describe("Terradon's returned sword", () => {
  const sword = (dir: "down" | "left" | "up", arms: "rest" | "raised") => {
    const layer = dir === "up" ? "armL" : "armR";
    const art = creatureSvgRenderer(
      "terradon",
      dir,
      "normal",
      { skin: "terradon-hon-viet", stage: 1 },
      false,
      arms,
    )(layer, CANVAS);
    const [, x, y, turn] =
      /data-prop="sword"><g transform="translate\(([-\d.]+) ([-\d.]+)\) rotate\(([-\d.]+)\)/.exec(
        art,
      )!;
    return { x: Number(x), y: Number(y), turn: Number(turn) };
  };
  it("is in the same paw from behind, as high and as far out", () => {
    const front = sword("down", "rest"),
      back = sword("up", "rest");
    expect(back.x).toBeCloseTo(200 - front.x, 1);
    expect(back.y).toBeCloseTo(front.y, 1);
  });
  it.each([
    // Level, out from the body: upright once the arm is out to the side.
    ["down", 0],
    ["up", 180],
    // Down and ahead: ahead of the face once the arm is, never behind it.
    ["left", 135],
  ] as const)("stays in the paw that strikes: %s", (dir, along) => {
    const { turn } = sword(dir, "raised");
    expect(Math.abs(Math.abs(turn) - along)).toBeLessThan(12);
  });
});

describe("a closed paw", () => {
  const LAYER = { down: "armR", up: "armL" } as const;
  const arm = (dir: "down" | "up") =>
    creatureSvgRenderer("terradon", dir, "normal", {
      skin: "terradon-hon-viet",
      stage: 1,
    })(LAYER[dir], CANVAS);
  const placesIn = (art: string) => ({
    cuff: art.lastIndexOf("-rc)") + art.lastIndexOf("-lc)") + 1,
    sword: art.indexOf('data-prop="sword"'),
    mitt: art.lastIndexOf("-mitt)"),
    creases: art.lastIndexOf(CREASES),
  });
  it("holds the sword over the cuff, its mitt over the hilt, from the front", () => {
    const { cuff, sword, mitt, creases } = placesIn(arm("down"));
    expect(cuff).toBeGreaterThan(0);
    expect(sword).toBeGreaterThan(cuff);
    expect(mitt).toBeGreaterThan(sword);
    expect(creases).toBeGreaterThan(mitt);
  });
  it("has the sword beyond hand and cuff from behind, no creases over it", () => {
    const { cuff, sword, mitt, creases } = placesIn(arm("up"));
    expect(sword).toBeGreaterThan(0);
    expect(cuff).toBeGreaterThan(sword);
    expect(mitt).toBeGreaterThan(sword);
    expect(creases).toBe(-1);
  });
  it("covers what a sleeve has and keeps the sleeve", () => {
    const { armR } = holding(
      { armR: { over: () => "sleeve " } },
      { armR: { over: () => "held" } },
    );
    expect(armR?.over?.({} as never)).toBe("sleeve held");
  });
  // The baker Pyranda's cake took the place of the cloth on its shoulder, and
  // the background showed there.
  it("keeps the cloth a sleeve lays under itself, behind what is held", () => {
    const sleeve = { armL: { under: () => "cloth ", over: () => "sleeve" } },
      under = (held: TailoredLayers) =>
        holding(sleeve, held).armL?.under?.({} as never);
    expect(under({ armL: { under: () => "cake" } })).toBe("cloth cake");
    expect(under({ armL: { over: () => "cake" } })).toBe("cloth ");
  });
});

describe("the crucible's light on Hellforge's face", () => {
  const head = (dir: "down" | "left" | "right" | "up", mood: Mood) =>
    creatureSvgRenderer("cindrake", dir, mood, {
      skin: "cindrake-sunforged",
      stage: 2,
    })("head", CANVAS);
  // Painted over the whole face, it once washed the smile out.
  it("falls under the mouth, happy or beaten, and leaves no mark behind", () => {
    for (const dir of ["down", "left", "right"] as const)
      for (const mood of ["normal", "beaten"] as const) {
        const svg = head(dir, mood);
        expect(svg, `${dir} ${mood}`).toMatch(
          mood === "beaten"
            ? /-f-fm\)" stroke="none"\/><path [^>]*fill="none" stroke="#0c0608"/
            : /-f-fm\)" stroke="none"\/><path [^>]*fill="#ffffff"/,
        );
        expect(svg).not.toContain("under the mouth");
      }
    expect(head("up", "normal")).not.toContain("-f-fm");
  });
});

describe("the Lạc bird on Halcyra's brow", () => {
  // It once lay across the brow in profile, one wing on one side.
  it("is the same on both sides of the middle, seen from the front", () => {
    // Not its eyes: an ellipse is read as two opposite corners only.
    const points = [
      ...shapesOf(lacBirdHeadOn(definitions("t"), [100, 56], 1.2)),
    ]
      .filter((shape) => shape.length > 2)
      .flat();
    expect(points.length).toBeGreaterThan(40);
    const lonely = points.filter(
      ([x, y]) =>
        !points.some(([px, py]) => Math.hypot(px - (200 - x), py - y) < 0.2),
    );
    expect(lonely).toEqual([]);
  });
  it("shows its wing tips past the crown from behind, and no head", () => {
    const layer = (part: CreaturePart, dir: "down" | "up") =>
      creatureSvgRenderer("halcyra", dir, "normal", {
        skin: "halcyra-hon-viet",
        stage: 1,
      })(part, CANVAS);
    const WING = 'd="M2 -3Q9 -14.6';
    expect(layer("head", "down")).toContain(WING);
    expect(layer("head", "up")).not.toContain(WING);
    expect(layer("earFar", "up")).toContain(WING);
  });
});

// A sword, a stand and a kite lay on the back with nothing round them.
describe("what Hua Yun's costumes carry on their backs", () => {
  it.each([
    ["shadopus", "jian"],
    ["pyranda", "straw-stand"],
    ["halcyra", "swallow-kite"],
  ] as const)("%s's %s is tied on, over the thing", (id, thing) => {
    const behind = creatureParts.map((part) =>
        creatureSvgRenderer(id, "up", "normal", {
          skin: `${id}-hua-yun`,
          stage: 1,
        })(part, CANVAS),
      ),
      layer = behind.find((svg) => svg.includes(`data-prop="${thing}"`))!;
    expect(layer).toBeDefined();
    expect(layer.indexOf(`data-strap="${thing}"`)).toBeGreaterThan(
      layer.indexOf(`data-prop="${thing}"`),
    );
  });
});
