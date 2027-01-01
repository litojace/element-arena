// A tail that is a magnet glows while it pulls (ComicActor.charged).
import { describe, expect, it, vi } from "vitest";
import { chargeAt } from "../../apps/client/src/story/comic/comic-timing";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";

vi.mock("phaser", () => ({ default: {} }));

const at = 500,
  until = 2250,
  puller = { charged: { at, until } } as ComicActor;

describe("a magnet's glow", () => {
  it("is not there before the pull, nor once it is over", () => {
    expect(chargeAt(puller, 0)).toBe(0);
    expect(chargeAt(puller, at)).toBe(0);
    expect(chargeAt(puller, until + 1000)).toBe(0);
    expect(chargeAt({} as ComicActor, 1000)).toBeUndefined();
  });
  it("grows until what it pulls is there, then fades", () => {
    const seen = [700, 1000, 1500, until].map((ms) => chargeAt(puller, ms)!);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    expect(chargeAt(puller, until)).toBeCloseTo(1, 5);
    expect(chargeAt(puller, until + 300)!).toBeLessThan(0.7);
  });
  it("never blinks", () => {
    for (let ms = 0; ms < 4000; ms += 16)
      expect(
        Math.abs(chargeAt(puller, ms + 16)! - chargeAt(puller, ms)!),
        `${ms} ms`,
      ).toBeLessThan(0.06);
  });
  it("is steady, and weaker than a pull, while it only holds", () => {
    const holder = { charged: "holds" } as ComicActor,
      light = chargeAt(holder, 0)!;
    expect(light).toBeGreaterThan(0);
    expect(light).toBeLessThan(chargeAt(puller, until)!);
    expect(chargeAt(holder, 5000)).toBe(light);
  });
  it("has the same light on Low graphics, whose tails don't glow", () => {
    for (const comic of Object.values(COMICS))
      for (const { panels } of comic.pages)
        for (const { actors, puffs = [] } of panels) {
          const charged = actors.find((a) => a.charged)?.charged,
            light = puffs.find(({ of }) => of === "charge" || of === "hold");
          expect(light?.of, comic.id).toBe(
            charged && (charged === "holds" ? "hold" : "charge"),
          );
        }
  });
  it("is on a tail that keeps still while it holds", () => {
    for (const comic of Object.values(COMICS))
      for (const { panels } of comic.pages)
        for (const { actors } of panels)
          for (const { charged, tailHeld } of actors)
            if (charged === "holds")
              expect(tailHeld, comic.id).toBeGreaterThanOrEqual(0);
  });
  it("lasts as long as whoever it pulls is on the way", () => {
    for (const comic of Object.values(COMICS))
      for (const { panels } of comic.pages)
        for (const { actors } of panels) {
          const pulled = actors.find(({ walkIn }) => walkIn?.how === "pulled"),
            charged = actors.find((a) => a.charged)?.charged;
          if (charged === "holds") continue;
          expect(!!charged, comic.id).toBe(!!pulled);
          if (!pulled || !charged) continue;
          const { at: sets = 0, ms } = pulled.walkIn!;
          expect(charged.at).toBe(sets);
          expect(charged.until).toBeGreaterThanOrEqual(sets + ms);
        }
  });
});
