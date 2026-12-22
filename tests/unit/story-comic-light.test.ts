// Light and dark in a comic's panel: the shadow a lamp throws from a figure
// (cast-shadow.ts), and what is left when a panel goes dark.
import { describe, expect, it } from "vitest";
import { shadowLean } from "../../apps/client/src/story/comic/cast-shadow";
import { COMICS } from "../../apps/client/src/story/comic/comics";

const panels = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({ at: `${comic.id} ${page.id}`, panel })),
  ),
);

describe("a lamp's shadow", () => {
  it("falls away from the lamp, farther aside the farther from it", () => {
    expect(shadowLean(26, 32)).toBeLessThan(0);
    expect(shadowLean(38, 32)).toBeGreaterThan(0);
    expect(shadowLean(32, 32)).toBe(0);
    expect(shadowLean(38, 32)).toBeLessThan(shadowLean(40, 32));
    expect(shadowLean(95, 32)).toBe(shadowLean(60, 32));
  });

  it("is only for a figure that stays where it stands", () => {
    const lit = panels.flatMap(({ at, panel }) =>
      panel.actors.filter((a) => a.lamp !== undefined).map((a) => ({ at, a })),
    );
    expect(lit.length).toBeGreaterThan(0);
    for (const { at, a } of lit)
      expect(
        [a.legs, a.begins, a.walkIn, a.rise, a.comes, a.leaves, a.turns],
        `${a.who} in ${at}`,
      ).toEqual(Array(7).fill(undefined));
  });
});

describe("a panel in the dark", () => {
  const dark = panels.filter(
    ({ panel }) =>
      panel.backdrop === "black" && !panel.actors.length && !panel.caption,
  );

  it("never ends empty, as if its picture had failed to load", () => {
    expect(dark.length).toBeGreaterThan(0);
    for (const { at, panel } of dark)
      expect(
        (panel.sounds ?? []).filter((s) => s.dims !== undefined).length,
        at,
      ).toBe(1);
  });

  it("dims its last sound before it is over", () => {
    for (const { at, panel } of dark)
      for (const s of panel.sounds ?? [])
        if (s.dims !== undefined) {
          expect(s.until, at).toBeUndefined();
          expect(s.dims, at).toBeGreaterThan(s.at ?? 0);
          expect(s.dims + 900, at).toBeLessThanOrEqual(panel.ms);
        }
  });
});
