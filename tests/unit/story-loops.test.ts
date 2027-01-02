// A place's fires (story/comic/loop-nodes.ts): one picture of drawings side
// by side, and every fire in its own bowl.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type {
  Backdrop,
  ScenePiece,
} from "../../apps/client/src/story/comic/backdrops/backdrop";
import { LOOPS } from "../../apps/client/src/story/comic/backdrops/loops";
import { FIRE_LOOP_SET } from "../../apps/client/src/story/comic/scenery/paint/fire-loop";
import { webpSize } from "./webp-size";

const FIRE = LOOPS["fire-loop"];
const FLAME = LOOPS["log-flame"];
const STEAM = LOOPS["teapot-steam"];
/** The widest picture every phone takes, px. */
const WIDEST = 4096;

const BURNING = Object.entries<Backdrop>(BACKDROPS).flatMap(([id, place]) =>
  Object.values(place.layers)
    .flat()
    .flatMap(({ loops }) =>
      loops?.of === FIRE ? [{ id, place, burns: loops.plays }] : [],
    ),
);

describe("fires", () => {
  it("are drawn side by side, in a picture every phone takes", () => {
    const { w, h, scale = 1 } = FIRE_LOOP_SET.pictures["fire-loop"];
    expect(w).toBe(FIRE.w * FIRE.drawings);
    expect(h).toBe(FIRE.h);
    expect(w * scale).toBeLessThanOrEqual(WIDEST);
    // (Whole pixels: no drawing shows a sliver of the next.)
    expect((FIRE.w * scale) % 1).toBe(0);
    // (Low graphics plays every second one.)
    expect(FIRE.drawings % 2).toBe(0);
  });

  it("burn on the Sky Terrace, one in each lit brazier, each at its own pace", () => {
    expect(BURNING.map(({ id }) => id)).toEqual(["sky-terrace-alight"]);
    const [{ place, burns }] = BURNING;
    const braziers = place.floor!.things!.filter(({ what }) =>
      what.endsWith("brazier"),
    );
    expect(burns).toHaveLength(braziers.length);
    for (const { what, from, to } of braziers)
      expect(
        burns.filter(({ x }) => x > from && x < to),
        what,
      ).toHaveLength(1);
    expect(new Set(burns.map(({ from = 0 }) => from)).size).toBe(burns.length);
    const paces = burns.map(({ pace = 1 }) => pace);
    expect(new Set(paces).size).toBe(burns.length);
    // (About 12 drawings a second, and a fire, not a flicker.)
    for (const pace of paces) expect(Math.abs(pace - 1)).toBeLessThan(0.2);
  });

  it("burn in the first hearth, from its coals and under its arch", () => {
    // The hearth's opening in the frame (scripts/comic-blender/hearth_town).
    const OPENING = { from: 1047, to: 1100, arch: 551, floor: 638 };
    const hearths = Object.values<Backdrop>(BACKDROPS).flatMap(({ layers }) =>
      Object.values(layers)
        .flat()
        .flatMap(({ loops }) => (loops?.of === FLAME ? [loops.plays] : [])),
    );
    expect(hearths.length).toBeGreaterThan(0);
    for (const { x, y, tall } of hearths.flat()) {
      const half = ((FLAME.w / 2) * tall) / FLAME.tall;
      expect(x - half).toBeGreaterThanOrEqual(OPENING.from - 4);
      expect(x + half).toBeLessThanOrEqual(OPENING.to);
      expect(y).toBeLessThanOrEqual(OPENING.floor);
      expect(y - tall).toBeGreaterThanOrEqual(OPENING.arch);
    }
  });
});

describe("the near teapot's steam", () => {
  const near = BACKDROPS["hearthhollow-kitchen"].layers.near as ScenePiece[];
  const steam = near.findIndex(({ loops }) => loops?.of === STEAM);
  const pot = near.findIndex(
    ({ picture }) => picture === "hearthhollow-teapot",
  );

  it("is drawn side by side, in whole pixels, in a picture every phone takes", () => {
    const { width, height } = webpSize(
      "apps/client/src/story/comic/scenery/painted/teapot-steam.webp",
    );
    expect(width).toBeLessThanOrEqual(WIDEST);
    expect(width % STEAM.drawings).toBe(0);
    expect(width / STEAM.drawings / height).toBeCloseTo(STEAM.w / STEAM.h, 3);
    expect(STEAM.drawings % 2).toBe(0);
  });

  it("comes up from behind the mouth of its spout, and keeps to the pot", () => {
    // The mouth, from its upper lip to its tip (paint/teapot.ts).
    const MOUTH = { from: 465, to: 528, top: 672, foot: 701 };
    expect(steam).toBeGreaterThanOrEqual(0);
    expect(steam).toBeLessThan(pot);
    // (As the script has it: teapot_steam/steam.py MOUTH, ROOM.)
    const script = readFileSync(
      "scripts/comic-blender/teapot_steam/steam.py",
      "utf8",
    );
    const pair = (name: string) =>
      new RegExp(`^${name} = \\((\\d+), (\\d+)\\)`, "m")
        .exec(script)!
        .slice(1)
        .map(Number);
    expect(pair("MOUTH")).toEqual([STEAM.rootX, STEAM.root]);
    expect(pair("ROOM")).toEqual([STEAM.w, STEAM.h]);
    expect(near[steam].anchor).toBe(near[pot].anchor);
    for (const { x, y } of near[steam].loops!.plays) {
      expect(x).toBeGreaterThan(MOUTH.from);
      expect(x).toBeLessThan(MOUTH.to);
      expect(y).toBeGreaterThan(MOUTH.top);
      expect(y).toBeLessThan(MOUTH.foot);
    }
  });
});

describe("the storm in the north", () => {
  const { far } = BACKDROPS["hearthhollow-storm"].layers as {
    far: ScenePiece[];
  };
  const [back, front] = ["back", "front"].map((which) =>
    far.findIndex(({ picture }) => picture === `hearthhollow-storm-${which}`),
  );

  it("comes in two banks, the nearer before the other and faster", () => {
    expect(back).toBeGreaterThan(0);
    expect(front).toBeGreaterThan(back);
    const speed = (i: number) => far[i].slide!.from.x / far[i].slide!.ms;
    expect(speed(front)).toBeGreaterThan(1.5 * speed(back));
    // (A wind, not a wave: under 5% of the panel a second.)
    expect(1000 * speed(front)).toBeLessThan(5);
  });

  it("is still coming when its bolts strike", () => {
    const struck = far.filter(({ picture }) => picture.includes("-fork-"));
    expect(struck).toHaveLength(2);
    for (const { until } of struck)
      for (const i of [back, front])
        expect(far[i].slide!.at + far[i].slide!.ms).toBeGreaterThan(until!);
  });
});
