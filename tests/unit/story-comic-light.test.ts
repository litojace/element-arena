// Light and dark in a comic's panel: the shadow a lamp throws from a figure
// (cast-shadow.ts), and what is left when a panel goes dark.
import { describe, expect, it } from "vitest";
import { shadowLean } from "../../apps/client/src/story/comic/cast-shadow";
import type { ComicSound } from "../../apps/client/src/story/comic/comic-types";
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
    expect(shadowLean(60, 32)).toBeLessThan(shadowLean(80, 32));
    expect(shadowLean(100, 0)).toBeLessThan(1.1);
  });

  it("is everybody's who stands in that lamp's light, but a copy's", () => {
    const lit = panels.filter(({ panel }) =>
      panel.actors.some((a) => a.who === "inkpurr" && a.lamp !== undefined),
    );
    expect(lit.length).toBeGreaterThan(5);
    for (const { at, panel } of lit)
      for (const a of panel.actors) {
        const { lamp } = panel.actors.find((b) => b.who === "inkpurr")!;
        expect(a.lamp, `${a.who} in ${at}`).toBe(a.noShadow ? undefined : lamp);
      }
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
    // (One that drifts, or is over at its time, leaves nothing behind.)
    const stays = (s: ComicSound) =>
      !s.drift && (s.until === undefined || s.lingers);
    for (const { at, panel } of dark)
      expect((panel.sounds ?? []).filter(stays).length, at).toBe(1);
  });

  it("dims its last sound before it is over", () => {
    for (const { at, panel } of dark)
      for (const s of panel.sounds ?? [])
        if (s.lingers) {
          expect(s.until, at).toBeGreaterThan(s.at ?? 0);
          expect((s.until ?? Infinity) + 700, at).toBeLessThanOrEqual(panel.ms);
        }
  });
});
