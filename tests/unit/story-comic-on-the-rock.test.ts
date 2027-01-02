// Who is up on the canyon's rock stands on its top (owner, 1 Jan: Cindrake's
// feet only met the top's back edge, so they seemed to hang over the rock).
import { describe, expect, it } from "vitest";
import { COMICS } from "../../apps/client/src/story/comic/comics";

/** The painted top of `sandstorm-rock.webp`, 250 px tall: its back edge's row
 *  and its front edge's. */
const TOP = { back: 38 / 250, front: 58 / 250 };

const standing = COMICS.flatMap(({ id, pages }) =>
  pages.flatMap((page) =>
    page.panels.flatMap(({ actors = [], props = [] }) => {
      const rock = props.find((p) => p.picture === "sandstorm-rock")?.spot;
      if (!rock) return [];
      const row = (of: number) => rock.bottom + rock.height * (1 - of);
      return actors
        .filter((a) => a.on === "the rock")
        .map((a) => ({ name: `${id} ${page.id}`, actor: a, row }));
    }),
  ),
);

describe("who stands on the canyon's rock", () => {
  it("has its feet well inside the top, neither on its back edge nor over its front", () => {
    expect(standing.length).toBe(3);
    for (const { name, actor, row } of standing) {
      const deep = row(TOP.back) - row(TOP.front);
      const inside = (row(TOP.back) - actor.spot.bottom) / deep;
      expect(inside, name).toBeGreaterThan(0.4);
      expect(inside, name).toBeLessThan(0.9);
    }
  });
  it("has a shadow that ends at the top's back edge", () => {
    for (const { name, actor, row } of standing)
      expect(Math.abs(actor.onBack! - row(TOP.back)), name).toBeLessThan(0.1);
  });
});
