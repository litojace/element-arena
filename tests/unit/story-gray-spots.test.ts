import { describe, expect, it } from "vitest";
import type { Snapshot } from "../../packages/shared/src";
import { groundDrop } from "../../apps/client/src/ground";
import { allyRing } from "../../apps/client/src/story/keepers/prismell-fx";
import { GRAY_IS_A_COLOR as G } from "../../packages/shared/src/story/gray-is-a-color";
import { WORLD_ART } from "../../packages/shared/src/world-art";

const LINKS = ["halcyra", "lumoth"] as const;

/** The ring every fighter has round its feet (arena-scene.ts). */
const OWN_RING = 72;
/** How far under its place a fighter's feet are there: it is drawn at 0.7. */
const ground = (who: (typeof LINKS)[number]) =>
  (WORLD_ART.fighterFeet + groundDrop(who) / 2) * 0.7;
const at = (character: string, x: number, y: number, hp = 100) =>
  [{ character, x, y, hp }] as unknown as Snapshot["players"];

// The light's ring once lay 13 px above the ally's own and rounder: two
// rings that crossed at its feet (23 Dec 2026).
describe("the ring of light round an ally of Prismell's phase", () => {
  for (const who of LINKS) {
    const spot = G.links[who];

    it(`lies round ${who}'s own ring once it is there, on the court's plane`, () => {
      // (Ten px short of the spot: near enough for an ally to stop.)
      const ring = allyRing(who, at(who, spot.x - 6, spot.y - 8));
      expect(ring.x).toBeCloseTo(spot.x - 6);
      expect(ring.y).toBeCloseTo(spot.y - 8 + ground(who));
      expect(ring.height / ring.width).toBeCloseTo(WORLD_ART.groundY);
      expect(ring.width).toBeGreaterThan(OWN_RING + 6);
    });

    it(`waits on the spot while ${who} is away or knocked out`, () => {
      for (const players of [
        at(who, spot.x + 200, spot.y),
        at(who, spot.x, spot.y - 5, 0),
        [],
      ])
        expect(allyRing(who, players)).toMatchObject({
          x: spot.x,
          y: spot.y + ground(who),
        });
    });

    it(`slides to ${who} as it comes, never a jump`, () => {
      let before = allyRing(who, at(who, spot.x + 100, spot.y)).x;
      for (let off = 100; off >= 0; off--) {
        const { x } = allyRing(who, at(who, spot.x + off, spot.y));
        expect(Math.abs(x - before)).toBeLessThan(3);
        before = x;
      }
    });
  }
});
