import { CHARACTERS } from "@arena/shared";
import { describe, expect, it } from "vitest";
import { measuredBox } from "../../apps/client/src/animation/rig-bounds";
import {
  SIGN_IN_CREW,
  TITLE_CREW,
} from "../../apps/client/src/welcome-deck/crew";
import { crewLayers } from "../../apps/client/src/welcome-deck/figure";

describe("the front door's crew (docs/welcome-deck.md)", () => {
  for (const [screen, crew] of Object.entries({
    title: TITLE_CREW,
    "sign-in": SIGN_IN_CREW,
  })) {
    it(`${screen}: each champion once, and whoever is nearer is drawn later`, () => {
      const ids = crew.map(({ id }) => id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(CHARACTERS).toHaveProperty(id);
      const feet = crew
        .filter(({ stands = "deck" }) => stands === "deck")
        .map(({ at }) => at.up);
      expect(feet).toEqual([...feet].sort((a, b) => b - a));
      // Side by side on one line: two rows, no foot between them.
      expect(new Set(feet).size).toBe(2);
    });
    for (const member of crew)
      it(`${screen}: ${member.id} is drawn whole, in the layers that move`, () => {
        const layers = crewLayers(member);
        const moves = layers.map((layer) => layer.moves);
        expect(moves.slice(0, 2)).toEqual(["body", "head"]);
        expect(moves.includes("lids")).toBe(!!member.blinks);
        expect(moves.filter((m) => m.startsWith("arm-"))).toHaveLength(
          member.waves === "both" ? 2 : member.waves ? 1 : 0,
        );
        for (const { moves: kind, box } of layers)
          expect(Math.min(box[2], box[3]), kind).toBeGreaterThan(2);
        // The head's picture holds all the head draws.
        const drawn = measuredBox(member.id, member.facing ?? "down", "head")!;
        const [x, y, w, h] = layers[1]!.box;
        expect(x).toBeLessThanOrEqual(drawn[0]);
        expect(y).toBeLessThanOrEqual(drawn[1]);
        expect(x + w).toBeGreaterThanOrEqual(drawn[0] + drawn[2]);
        expect(y + h).toBeGreaterThanOrEqual(drawn[1] + drawn[3]);
      });
  }
});
