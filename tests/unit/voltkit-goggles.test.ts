import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { creatureLayers } from "../../apps/client/src/creature-design";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { VOLTKIT_CUPS } from "../../apps/client/src/champion-redesign/plush/voltkit-goggles";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";

beforeEach(() => useRedesign("voltkit", POLISHED.voltkit!));
afterEach(() => useRedesign("voltkit", null));

type View = "down" | "left" | "up";
/** What it wears over its brow, as the game draws it. */
const worn = (dir: View) =>
  creatureLayers("voltkit", dir, "normal").layers.flame;
/** Every run of the strap, as the numbers of its path. */
const runs = (dir: View) =>
  [...worn(dir).matchAll(/<path d="([^"]+)"[^>]*-strap\)/g)].map(([, d]) =>
    d!.match(/-?[\d.]+/g)!.map(Number),
  );
const xs = (run: number[]) => run.filter((_, i) => i % 2 === 0);

// The owner, 1 Jan 2027: the goggles must make sense with their blue strap.
// It ran straight across behind them, and both were flat rounds from the side.
describe("Voltkit's goggles and their strap", () => {
  it("has no strap between the two goggles, only the bridge", () => {
    // One run, mirrored for the other side: it stops at the cup's outer side.
    expect(runs("down").length).toBe(2);
    for (const run of runs("down"))
      expect(Math.max(...xs(run))).toBeLessThan(VOLTKIT_CUPS.front.at[0]);
  });

  it("starts behind the near goggle from the side", () => {
    const all = runs("left");
    expect(all.length).toBe(1);
    expect(Math.min(...xs(all[0]!))).toBeGreaterThan(VOLTKIT_CUPS.near.at[0]);
  });

  it("is narrower than tall where a goggle is turned from us", () => {
    const { near, far } = VOLTKIT_CUPS;
    for (const { size } of [near, far]) expect(size[0]).toBeLessThan(size[1]);
    expect(far.size[0]).toBeLessThan(near.size[0]);
    // And so each glass the game draws.
    const glasses = [
      ...worn("left").matchAll(
        /rx="([\d.]+)" ry="([\d.]+)" fill="url\(#[^)]*-glass/g,
      ),
    ];
    expect(glasses.length).toBe(2);
    for (const [, rx, ry] of glasses)
      expect(Number(rx)).toBeLessThan(Number(ry));
  });

  it("meets itself at the head's edge, from the front and from behind", () => {
    const [front] = runs("down"),
      [back] = runs("up");
    // Each run starts at its top edge's left end and closes at the bottom's.
    expect(back!.slice(0, 2)).toEqual(front!.slice(0, 2));
    expect(back!.slice(-2)).toEqual(front!.slice(-2));
  });
});
