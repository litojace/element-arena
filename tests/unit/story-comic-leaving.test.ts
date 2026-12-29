import { describe, expect, it } from "vitest";
import { fadeStill } from "../../apps/client/src/story/comic/panel-nodes";

/** What `fadeStill` leaves on an element. */
function faded(leaves: Parameters<typeof fadeStill>[1], there = 1) {
  const classes = new Set<string>();
  const style = new Map<string, string>();
  fadeStill(
    {
      classList: classes,
      style: { setProperty: (name: string, v: string) => style.set(name, v) },
    } as unknown as HTMLElement,
    leaves,
    there,
  );
  return { classes: [...classes], ...Object.fromEntries(style) };
}

describe("a still that leaves (ComicActor.leaves.inStills)", () => {
  it("goes when the figure does", () => {
    expect(faded({ at: 900, ms: 400, inStills: true }, 0.5)).toEqual({
      classes: ["is-leaving"],
      "--there": "0.500",
      "--go": "900ms",
      "--over": "400ms",
    });
  });
  it("or at a time of its own, once its line is read", () => {
    const later = { at: 3000, ms: 700 };
    expect(faded({ at: 900, ms: 400, inStills: later })).toMatchObject({
      "--go": "3000ms",
      "--over": "700ms",
    });
  });
});
