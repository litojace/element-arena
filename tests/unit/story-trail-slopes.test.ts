import { describe, expect, it } from "vitest";
import {
  pointOn,
  trailLayout,
} from "../../apps/client/src/story/world/trail/trail-layout";
import { TRAIL_SLOPES } from "../../apps/client/src/story/world/trail/trail-slopes";
import {
  wayLayout,
  type TrailStop,
} from "../../apps/client/src/story/world/trail/trail-way";
import {
  noteAtPlace,
  noteTurn,
} from "../../apps/client/src/story/world/trail/paint/roots/court";
import { NOTE_TONES } from "../../apps/client/src/story/octave/note-colours";

const stage = { kind: "stage" } as TrailStop;
const comic = { kind: "comic" } as TrailStop;

describe.each(Object.entries(TRAIL_SLOPES))(
  "%s's trail, which goes down on its way",
  (chapter, heights) => {
    const painted = trailLayout(heights.length, heights);

    it("puts each stop at its own height, with the road level there", () => {
      heights.forEach((y, i) => {
        expect(painted.spots[i][1]).toBe(y);
        const [, , nearing, at] = painted.bends[i];
        const [, leaving] = painted.bends[i + 1];
        expect([nearing[1], at[1], leaving[1]]).toEqual([y, y, y]);
      });
    });

    it("never climbs again between two stops on the way down", () => {
      painted.bends.forEach((bend) => {
        const ys = Array.from({ length: 21 }, (_, i) => pointOn(bend, i / 20));
        const down = Math.sign(ys[20][1] - ys[0][1]);
        ys.slice(1).forEach(([x, y], i) => {
          expect(x).toBeGreaterThan(ys[i][0]);
          expect((y - ys[i][1]) * down).toBeGreaterThanOrEqual(-1e-9);
        });
      });
    });

    it("runs the game's road where the painter's lies, small comics on it", () => {
      const stops = heights.flatMap(() => [stage, comic]);
      const way = wayLayout(stops, chapter);
      stops.forEach((stop, i) => {
        if (stop.kind === "stage")
          expect(way.spots[i]).toEqual(painted.spots[i / 2]);
      });
      // Not the plain's winding road, which every other trail keeps.
      expect(way.spots[0]).not.toEqual(wayLayout(stops).spots[0]);
    });
  },
);

describe("the finale's paved floor", () => {
  it("has one place round it for each note, and finds the note by its place", () => {
    const places = NOTE_TONES.map((_, note) =>
      Math.round((noteTurn(note) + 0.25) * NOTE_TONES.length - 0.5),
    );
    expect(new Set(places).size).toBe(NOTE_TONES.length);
    places.forEach((place, note) => expect(noteAtPlace(place)).toBe(note));
  });
});
