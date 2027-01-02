import { describe, expect, it, vi } from "vitest";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { VOLTKIT_CUPS } from "../../apps/client/src/champion-redesign/plush/voltkit-goggles";

import { lineBetween } from "../../scripts/series/engine/turn-round";

vi.stubGlobal("Path2D", class {});
const { cupBetween, GOGGLES_LINES, LOOPS } =
  await import("../../scripts/series/props/round-goggles");

const game = {
  front: creatureSvg("voltkit", "down"),
  side: creatureSvg("voltkit", "left"),
};

describe("Voltkit's goggles as its head turns round", () => {
  it("the strap is the game's own from the front and from the side", () => {
    expect(game.front).toContain(GOGGLES_LINES.farStrap.front);
    expect(game.side).toContain(GOGGLES_LINES.nearStrap.side);
    expect(game.front).toContain(GOGGLES_LINES.bridge.front);
  });
  it("the near strap from the front is the far one, mirrored", () => {
    // The same points, told from the loop on, as the one from the side is.
    const points = (d: string) =>
        [...d.matchAll(/([\d.]+) ([\d.]+)/g)].map(([, x, y]) => [+x, +y]),
      { nearStrap, farStrap } = GOGGLES_LINES,
      sorted = (at: number[][]) => at.map(([x, y]) => `${x} ${y}`).sort();
    expect(sorted(points(nearStrap.front))).toEqual(
      sorted(points(farStrap.front).map(([x, y]) => [200 - x, y])),
    );
  });
  it("its brass loops lie where the game has them", () => {
    for (const [svg, loop] of [
      [game.front, LOOPS.near.front],
      [game.front, LOOPS.far.front],
      [game.side, LOOPS.near.side],
    ] as const) {
      const [w, h] = loop.size;
      expect(svg).toContain(
        `<g transform="translate(${loop.at.join(" ")}) rotate(${loop.lean})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"`,
      );
    }
  });
  it("no end of the strap leaves the head as it turns", () => {
    // As far out as the head is at that height.
    const within = (d: string) =>
      [...d.matchAll(/([\d.]+) ([\d.]+)/g)].every(
        ([, x]) => Number(x) >= 58.9 && Number(x) <= 141.1,
      );
    for (let k = 0; k <= 1; k += 0.05)
      for (const line of [GOGGLES_LINES.farStrap, GOGGLES_LINES.nearStrap])
        expect(within(lineBetween(line, k)), `${k} of the way`).toBe(true);
  });
  it("the cups begin and end as the game's", () => {
    const close = (cup: object, own: object) =>
      Object.values(cup)
        .flat()
        .forEach((it, i) =>
          expect(it).toBeCloseTo(Object.values(own).flat()[i], 6),
        );
    close(cupBetween("far", 0), VOLTKIT_CUPS.front);
    close(cupBetween("near", 1), VOLTKIT_CUPS.near);
    close(cupBetween("far", 1), VOLTKIT_CUPS.far);
  });
});
