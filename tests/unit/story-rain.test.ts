// The rain over Coilworks (story/comic/rain-places.ts): it falls wherever a
// backdrop has it, and lands only where there is open ground.
import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type { Backdrop } from "../../apps/client/src/story/comic/backdrops/backdrop";
import { HEARD_MS } from "../../apps/client/src/story/comic/cues/heard-for";
import { COMICS } from "../../apps/client/src/story/comic/comics";
import { BACKDROP_PLACES } from "../../apps/client/src/story/comic/soundscapes/backdrops";
import type { PlaceId } from "../../apps/client/src/story/comic/soundscapes/places";
import { FEWER, SPLASHES } from "../../apps/client/src/story/comic/rain-nodes";
import { placesFor } from "../../apps/client/src/story/comic/rain-places";
import { FRAME } from "../../apps/client/src/story/comic/scenery/vale-frame";

const piecesOf = ({ layers }: Backdrop) => Object.values(layers).flat();
const RAINY = Object.entries<Backdrop>(BACKDROPS).filter(([, place]) =>
  piecesOf(place).some(({ lands }) => lands),
);
const rains = ({ layers }: Backdrop, layer: keyof Backdrop["layers"]) =>
  !!layers[layer]?.some(({ falls }) => falls);
/** The backdrops of `place`, as they are heard (soundscapes/). */
const heardAs = (...places: PlaceId[]) =>
  Object.entries<Backdrop>(BACKDROPS).filter(([id]) =>
    places.includes(BACKDROP_PLACES[id]!),
  );
const upOf = (row: number) => 100 * (1 - row / FRAME.h);

describe("rain", () => {
  it("falls far and near in the places seen whole", () => {
    expect(RAINY.map(([id]) => id).sort()).toEqual([
      "coilworks-rail-close",
      "coilworks-stop",
      "coilworks-street",
      "coilworks-tram-roof",
      "magnet-yard",
      "neon-roof",
      "ring-climb",
      "ring-lower",
      "ring-storm",
      "switchyard",
      "yard-gate",
    ]);
    for (const [id, place] of RAINY) {
      expect(rains(place, "far"), id).toBe(true);
      expect(rains(place, "near"), id).toBe(true);
    }
  });

  it("is seen wherever it is heard in the open", () => {
    const heard = heardAs("coilworks-rain", "ring-storm");
    expect(heard.length).toBeGreaterThan(15);
    for (const [id, place] of heard)
      expect(rains(place, "mid") || rains(place, "near"), id).toBe(true);
  });

  it("falls behind the faces of a page close on them", () => {
    const close = heardAs("coilworks-rain", "ring-storm").filter(([, place]) =>
      place.layers.mid?.some(({ picture }) =>
        /-soft$|-out-close$/.test(picture),
      ),
    );
    expect(close).toHaveLength(6);
    for (const [id, place] of close) {
      expect(rains(place, "mid"), id).toBe(true);
      expect(rains(place, "near"), id).toBe(false);
    }
  });

  it("falls neither under a roof nor after the storm, but for its last", () => {
    const wet = [
      ...heardAs("coilworks-clear", "ring-dawn", "magnet-yard-long-ago"),
      ...Object.entries<Backdrop>(BACKDROPS).filter(([id]) =>
        /^coilworks-(floor|screen)/.test(id),
      ),
    ].filter(([, place]) => piecesOf(place).some(({ falls }) => falls));
    expect(wet.map(([id]) => id)).toEqual(["ring-clearing-close"]);
    const last = piecesOf(BACKDROPS["ring-clearing-close"]).find(
      ({ falls }) => falls,
    )!;
    // It is gone by the time its sound is (cues/heard-for.ts rainEnds).
    const page = COMICS.find(({ id }) => id === "ch7.answer")!.pages.find(
      ({ id }) => id === "heard-you",
    )!;
    const [panel] = page.panels;
    const ends = panel.cues!.find(({ cue }) => cue === "rainEnds")!;
    expect(panel.backdrop).toBe("ring-clearing-close");
    expect(last.until! + last.over!).toBeLessThan(ends.at + HEARD_MS.rainEnds);
  });

  it.each(RAINY)("lands on %s's open floor, its ledges and puddles", (_, p) => {
    const lands = piecesOf(p).find((piece) => piece.lands)!.lands!;
    // (Its floor is the one its cast stands on, not a copy.)
    expect(lands.floor).toBe(p.floor);
    const { floor, ledges = [], puddles = [], across } = lands;
    const onLedge = (x: number, y: number) =>
      ledges.some((l) => l.y === y && x >= l.from && x <= l.to);
    for (const many of [SPLASHES, FEWER]) {
      const hits = placesFor(lands, many);
      expect(hits).toEqual(placesFor(lands, many));
      const rings = hits.filter(({ kind }) => kind === "ring");
      expect(rings).toHaveLength(3 * puddles.length);
      const ground = hits.filter(
        ({ kind, x, y }) => kind !== "ring" && !onLedge(x, y),
      );
      expect(ground.length).toBeGreaterThan(many / 2);
      for (const { x, y, size } of ground) {
        expect(upOf(y)).toBeLessThanOrEqual(floor.wall);
        expect(upOf(y)).toBeGreaterThan(0);
        expect(size).toBeGreaterThan(0.2);
        expect(x).toBeGreaterThanOrEqual(across?.[0] ?? 0);
        expect(x).toBeLessThanOrEqual(across?.[1] ?? FRAME.w);
        for (const { what, from, to, foot } of floor.things ?? [])
          expect(x > from && x < to && upOf(y) > foot, what).toBe(false);
      }
    }
  });
});
