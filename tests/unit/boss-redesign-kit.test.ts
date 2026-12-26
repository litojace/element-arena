import { describe, expect, it } from "vitest";
import { pack } from "../../apps/client/src/boss-redesign/kit/pack";
import {
  cellsOf,
  type AlphaMap,
} from "../../apps/client/src/boss-redesign/kit/cells";
import {
  hiddenBy,
  reachRound,
} from "../../apps/client/src/boss-redesign/kit/hidden";
import { withCells } from "../../apps/client/src/boss-redesign/kit/split";
import {
  edgesOf,
  outerEdge,
} from "../../apps/client/src/boss-redesign/kit/brush";
import { VIEWS } from "../../apps/client/src/boss-redesign/kit/view";
import { MEASURES } from "../../apps/client/src/boss-redesign/inkpurr/design-a";
import { tailNodes } from "../../apps/client/src/boss-redesign/inkpurr/limbs";

/** A picture from rows of text: # is painted. */
const picture = (...rows: string[]): AlphaMap => ({
  w: rows[0].length,
  h: rows.length,
  at: Uint8Array.from(rows.join(""), (c) => (c === "#" ? 255 : 0)),
});
const solid = (w: number, h: number) =>
  picture(...Array.from({ length: h }, () => "#".repeat(w)));

describe("a boss piece's cells", () => {
  it("is one tight box while a cut saves too little", () => {
    const art = picture("......", ".##.#.", ".#..#.", "......");
    expect(cellsOf(art, 100)).toEqual([{ x: 1, y: 1, w: 4, h: 2 }]);
    expect(cellsOf(picture("..", ".."), 1)).toEqual([]);
  });

  it("cuts a pair apart and leaves the gap out", () => {
    const art = picture("##......##", "##......##");
    expect(cellsOf(art, 4)).toEqual([
      { x: 0, y: 0, w: 2, h: 2 },
      { x: 8, y: 0, w: 2, h: 2 },
    ]);
  });

  it("cuts a bent piece edge to edge, losing and doubling no pixel", () => {
    const art = picture("##....", "##....", "##....", "######", "######");
    const cells = cellsOf(art, 4);
    expect(cells).toHaveLength(2);
    const times = new Uint8Array(art.w * art.h);
    for (const c of cells)
      for (let y = c.y; y < c.y + c.h; y++)
        for (let x = c.x; x < c.x + c.w; x++) times[y * art.w + x]++;
    expect([...times]).toEqual([...art.at].map((a) => (a ? 1 : 0)));
  });
});

describe("a ring-shaped piece", () => {
  it("is opened round its hole, though no one cut saves anything", () => {
    const side = "##......##",
      art = picture("#".repeat(10), ...Array(8).fill(side), "#".repeat(10)),
      cells = cellsOf(art, 4);
    expect(cells.reduce((sum, c) => sum + c.w * c.h, 0)).toBe(
      art.at.filter((a) => a).length,
    );
    expect(cells).toHaveLength(4);
  });
});

describe("a boss's page", () => {
  const cells = Array.from({ length: 160 }, (_, i) => ({
    w: 12 + ((i * 37) % 90),
    h: 8 + ((i * 61) % 110),
  }));
  const { spots, width, height } = pack(cells, [512, 384]);
  it("takes every cell whole, none over another", () => {
    cells.forEach((a, i) => {
      const p = spots[i];
      expect(p.x >= 0 && p.y >= 0 && p.x + a.w <= width).toBe(true);
      expect(p.y + a.h).toBeLessThanOrEqual(height);
      cells.slice(i + 1).forEach((b, n) => {
        const o = spots[i + 1 + n];
        expect(
          p.x + a.w <= o.x ||
            o.x + b.w <= p.x ||
            p.y + a.h <= o.y ||
            o.y + b.h <= p.y,
        ).toBe(true);
      });
    });
  });
  it("leaves little of itself empty: a page's size is a phone's memory", () => {
    const used = cells.reduce((sum, { w, h }) => sum + w * h, 0);
    expect(used / (width * height)).toBeGreaterThan(0.93);
  });
});

describe("what a boss piece never shows", () => {
  it("is what lies well inside its cover, never the cover's edge", () => {
    const hidden = hiddenBy(solid(5, 5), 1);
    const inside = hidden.flatMap((is, i) =>
      is ? [[i % 5, Math.floor(i / 5)]] : [],
    );
    expect(inside).toHaveLength(9);
    expect(inside.flat().every((v) => v >= 1 && v <= 3)).toBe(true);
  });

  it("is nothing under a soft cover", () => {
    const soft = solid(5, 5);
    soft.at.fill(200);
    expect(hiddenBy(soft, 1)).not.toContain(true);
  });

  it("reaches from a joint to the cover's nearest edge", () => {
    const cover = picture("......", ".####.", ".####.", ".####.", "......");
    expect(reachRound(cover, 3, 2)).toBe(2);
    expect(reachRound(cover, 0, 0)).toBe(0);
    expect(reachRound(solid(9, 9), 20, 4)).toBe(0);
  });
});

describe("placing a piece in several cells", () => {
  const placed = [
    { key: "tail", piece: "tail_2", x: 4, rot: 0.3 },
    { key: "body", piece: "body_2", x: 0, rot: 0 },
  ];
  it("moves them as one, right after each other", () => {
    expect(withCells(placed, { tail_2: ["tail_2~1"] })).toEqual([
      placed[0],
      { key: "tail~1", piece: "tail_2~1", x: 4, rot: 0.3 },
      placed[1],
    ]);
  });
  it("leaves today's bosses' placements alone", () => {
    expect(withCells(placed)).toBe(placed);
  });
});

describe("a ribbon that bends tighter than it is wide", () => {
  /** How many of an edge's steps turn right back on the one before. */
  const hooks = (edge: { x: number; y: number }[]) =>
    edge.slice(2).filter((c, i) => {
      const [a, b] = [edge[i], edge[i + 1]],
        [ux, uy, vx, vy] = [b.x - a.x, b.y - a.y, c.x - b.x, c.y - b.y],
        turn = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
      return Math.abs(turn) > 0.5;
    }).length;

  it("keeps its inner edge to one corner: Inkpurr's tail showed a hook", () => {
    for (const view of VIEWS) {
      const nodes = tailNodes(view, MEASURES.tail);
      for (const edge of edgesOf(nodes)) {
        const clean = outerEdge(edge, nodes);
        expect(hooks(clean), `view ${view.index}`).toBeLessThanOrEqual(2);
        // Only the bend is left out: it still runs to the tip.
        expect(clean.at(-1)).toEqual(edge.at(-1));
      }
    }
    // The side view is the one that bends hardest.
    const nodes = tailNodes(VIEWS[2], MEASURES.tail);
    expect(Math.max(...edgesOf(nodes).map(hooks))).toBeGreaterThan(2);
  });
});
