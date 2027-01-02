// Light and dark in a comic's panel: the shape its place's light throws from a
// figure (cast-shadow.ts), and what is left when a panel goes dark.
import { describe, expect, it } from "vitest";
import {
  shadowLean,
  throwsShape,
} from "../../apps/client/src/story/comic/cast-shadow";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type { Backdrop } from "../../apps/client/src/story/comic/backdrops/backdrop";
import type { ComicSound } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";

const panels = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel) => ({
      comic: comic.id,
      at: `${comic.id} ${page.id}`,
      panel,
      place: BACKDROPS[panel.backdrop] as Backdrop,
    })),
  ),
);

describe("a shape a place's light throws", () => {
  // (Panel heights from its middle: a page is 2.5 of them wide.)
  const lantern = { x: 50 };

  it("falls away from the light, farther aside the farther from it", () => {
    expect(shadowLean(-0.15, lantern)).toBeLessThan(0);
    expect(shadowLean(0.15, lantern)).toBeGreaterThan(0);
    expect(shadowLean(0, lantern)).toBe(0);
    expect(shadowLean(0.1, lantern)).toBeLessThan(shadowLean(0.2, lantern));
    expect(shadowLean(0.6, lantern)).toBeLessThan(shadowLean(1.2, lantern));
    expect(shadowLean(2.5, lantern)).toBeLessThan(1.1);
    expect(shadowLean(2.5, { x: 50, farthest: 0.6 })).toBeLessThan(0.61);
  });

  it("falls the same way from everybody by a light out of the picture", () => {
    for (const x of [-1, 0, 1]) expect(shadowLean(x, { lean: 0.6 })).toBe(0.6);
  });

  // (Owner, 1 Jan, on "Back on": yours had a shape, Shadopus beside you none.)
  it("is everybody's who stands on that ground, or a reason is given", () => {
    const lit = panels.filter(({ place }) => place.throws);
    expect(lit.length).toBeGreaterThan(30);
    for (const { at, panel, place } of lit) {
      const without = panel.actors.filter((a) => !throwsShape(a, place));
      for (const a of without)
        expect(
          a.noShadow ?? a.on ?? a.onlySoft,
          `${a.who} in ${at} has no shape of its own there`,
        ).toBeTruthy();
    }
  });

  it("is thrown wherever chapter 3 tells who is real, and by nobody false", () => {
    const pages = [
      "ch3.yard shine-the-light",
      "ch3.yard boo",
      "ch3.row swapped-faces",
      "ch3.row win-them-back",
      "ch3.teahouse no-luck",
      "ch3.hint bring-a-light",
      "ch3.shadow which-one",
      "ch3.shadow mi",
      "ch3.workshop left-behind",
      "ch3.back-on a-little-crooked",
    ];
    for (const page of pages) {
      const here = panels.filter(({ at }) => at === page);
      const who = here.flatMap(({ panel, place }) =>
        panel.actors.filter((a) => throwsShape(a, place)),
      );
      expect(who.length, page).toBeGreaterThan(0);
      expect(
        who.filter((a) => a.copy || a.who === "inkpurrCopy" || a.silhouette),
        page,
      ).toEqual([]);
    }
  });

  // (LEAD, 1 Jan: an Echo hopping on the roof darkened the tiles below it.)
  it("leaves an Echo of chapter 3 no shadow at all", () => {
    const echoes = panels
      .filter(({ comic }) => comic.startsWith("ch3."))
      .flatMap(({ at, panel }) =>
        panel.actors.filter((a) => a.echo).map((a) => ({ at, a })),
      );
    expect(echoes.length).toBeGreaterThan(5);
    expect(echoes.filter(({ a }) => !a.noShadow).map(({ at }) => at)).toEqual(
      [],
    );
  });

  it("is chapter 3's alone: another chapter there keeps the soft shadow", () => {
    const elsewhere = panels.filter(
      ({ comic, panel, place }) =>
        !comic.startsWith("ch3.") &&
        panel.actors.some((a) => throwsShape(a, place)),
    );
    expect(elsewhere.map(({ at }) => at)).toEqual([]);
  });

  it("is only in Inkwell Gardens: elsewhere there is the one soft shadow", () => {
    const places = Object.entries(BACKDROPS as Record<string, Backdrop>);
    const throwing = places.filter(([, { throws }]) => throws);
    expect(throwing.length).toBeGreaterThan(10);
    expect(
      throwing.map(([id]) => id).filter((id) => !id.startsWith("gardens-")),
    ).toEqual([]);
  });

  it("is put on crooked only for you, once, beside one that is straight", () => {
    const crooked = panels.filter(({ panel }) =>
      panel.actors.some((a) => a.crooked !== undefined),
    );
    expect(crooked.map(({ at }) => at)).toEqual([
      "ch3.back-on a-little-crooked",
    ]);
    const [{ panel, place }] = crooked;
    const shapes = panel.actors.filter((a) => throwsShape(a, place));
    expect(shapes.map((a) => [a.who, !!a.crooked])).toEqual([
      ["you", true],
      ["shadopus", false],
    ]);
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
