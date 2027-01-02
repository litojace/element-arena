// The rain over Coilworks (story/comic/rain-places.ts): it falls wherever a
// backdrop has it, and lands only where there is open ground.
import { describe, expect, it } from "vitest";
import { BACKDROPS } from "../../apps/client/src/story/comic/backdrops";
import type { Backdrop } from "../../apps/client/src/story/comic/backdrops/backdrop";
import { FEWER, SPLASHES } from "../../apps/client/src/story/comic/rain-nodes";
import { placesFor } from "../../apps/client/src/story/comic/rain-places";
import { FRAME } from "../../apps/client/src/story/comic/scenery/vale-frame";

const piecesOf = ({ layers }: Backdrop) => Object.values(layers).flat();
const RAINY = Object.entries<Backdrop>(BACKDROPS).filter(([, place]) =>
  piecesOf(place).some(({ lands }) => lands),
);
const upOf = (row: number) => 100 * (1 - row / FRAME.h);

describe("rain", () => {
  it("falls in the five places that have it, far and near", () => {
    expect(RAINY.map(([id]) => id).sort()).toEqual([
      "coilworks-tram-roof",
      "magnet-yard",
      "neon-roof",
      "switchyard",
      "yard-gate",
    ]);
    for (const [id, { layers }] of RAINY) {
      expect(
        layers.far?.some(({ falls }) => falls),
        id,
      ).toBe(true);
      expect(
        layers.near?.some(({ falls }) => falls),
        id,
      ).toBe(true);
    }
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
