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
  CHANNEL,
  noteAtPlace,
  noteTurn,
} from "../../apps/client/src/story/world/trail/paint/roots/court";
import {
  COURT,
  outOn,
} from "../../apps/client/src/story/world/trail/paint/roots/place";
import { RUNNELS } from "../../apps/client/src/story/world/trail/paint/roots/runnels";
import {
  placeScenes,
  roadHalf,
} from "../../apps/client/src/story/world/trail/paint/trail-placement";
import {
  TRAIL_H,
  trailFrame,
} from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { roadYAt } from "../../apps/client/src/story/world/trail/trail-layout";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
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

  const frame = trailFrame(STORY_CHAPTERS.find(({ id }) => id === "finale")!);

  it("is fed by runnels that never cross the road", () => {
    for (const { note, line } of RUNNELS) {
      // How far north (-) or south (+) of the road's edges each place is.
      const off = line
        .filter(([x, y]) => outOn(x, y) > 1)
        .map(([x, y]) => {
          const road = roadYAt(frame.layout.bends, x / TRAIL_H) * TRAIL_H;
          return { side: Math.sign(y - road), far: Math.abs(y - road) };
        });
      expect(new Set(off.map(({ side }) => side)).size, `note ${note}`).toBe(1);
      expect(off[0].far, `note ${note}`).toBeGreaterThan(roadHalf(TRAIL_H));
    }
  });

  it("has nothing standing on it, or before its channel", () => {
    const over = placeScenes(frame).placements.filter(({ x, y, box }) => {
      if (outOn(x, y) < 1.02) return true;
      // What stands nearer us hides what is behind it, as high as it is.
      return (
        y > COURT.y &&
        [box.x0, x, box.x1].some((at) => outOn(at, box.y0) < CHANNEL.to)
      );
    });
    expect(over.map(({ kind, x, y }) => ({ kind, x, y }))).toEqual([]);
  });
});
