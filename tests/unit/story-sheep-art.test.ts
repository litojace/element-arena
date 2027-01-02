// The premiere's sheep (story/comic/cast/sheep-art.ts, sheep-pose.ts): the
// drawing's pieces, and the bell that hangs from its neck in every pose.
import { describe, expect, it } from "vitest";
import {
  pieceSvg,
  sheepPieces,
  type PieceName,
} from "../../apps/client/src/story/comic/cast/sheep-art";
import {
  bellAt,
  cordBehind,
  headFor,
  towards,
} from "../../apps/client/src/story/comic/cast/sheep-pose";

const pieces = sheepPieces();
const poses = (["idle", "victory", "sit"] as const).flatMap((held) =>
  (["left", "down", "right"] as const).map((facing) => ({
    held,
    facing,
    pose: headFor(held, facing, "right"),
  })),
);

describe("the sheep's pieces", () => {
  it.each(Object.keys(pieces) as PieceName[])(
    "%s is a whole drawing",
    (name) => {
      const svg = pieceSvg(pieces[name], 4);
      expect(svg).not.toMatch(/NaN|undefined|Infinity/);
      // (What it points at, a gradient, a clip or a mask, is in the picture.)
      for (const [, id] of svg.matchAll(/url\(#([^)]+)\)/g))
        expect(svg, `${name} draws with #${id}`).toContain(`id="${id}"`);
      const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
      expect(new Set(ids).size, "an id twice").toBe(ids.length);
    },
  );
});

describe("its bell", () => {
  it.each(poses)("clears the ground: $held, facing $facing", ({ pose }) => {
    const { y, h } = pieces.bell;
    // (Its box has 3 units of room under the clapper.)
    expect(bellAt(pose).y + y + h - 3).toBeLessThan(0);
  });

  it("has its cord behind its chest only as it grazes", () => {
    for (const { held, pose } of poses)
      expect(cordBehind(pose), held).toBe(held === "sit");
  });

  it("changes sides once as its head comes up", () => {
    const up = headFor("idle", "right", "right");
    let pose = headFor("sit", "right", "right"),
      changes = 0;
    for (let ms = 0; ms < 1500; ms += 16) {
      const next = towards(pose, up, 16);
      if (cordBehind(next) !== cordBehind(pose)) changes++;
      pose = next;
    }
    expect(changes).toBe(1);
  });
});
