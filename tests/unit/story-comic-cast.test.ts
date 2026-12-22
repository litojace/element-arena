// The comics' figures: the guests who aren't champions
// (apps/client/src/story/comic/cast/), what bends or lies down in a panel,
// and where the camera leaves them.
import { describe, expect, it } from "vitest";
import { GUESTS } from "../../apps/client/src/story/comic/cast";
import {
  cragmuffBody,
  hornLight,
} from "../../apps/client/src/story/comic/cast/cragmuff-rig";
import { throughCamera } from "../../apps/client/src/story/comic/comic-bubbles";
import {
  actorFrame,
  cameraOf,
  crestAt,
  motionEnds,
} from "../../apps/client/src/story/comic/comic-timing";
import { heldMove } from "../../apps/client/src/story/comic/comic-actors";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";
import { COMICS } from "../../apps/client/src/story/comic/comics";

const panels = COMICS.flatMap((comic) =>
  comic.pages.flatMap((page) =>
    page.panels.map((panel, i) => ({
      at: `${comic.id}/${page.id}/${i}`,
      panel,
    })),
  ),
);

describe("a comic's figures", () => {
  // The sprout's panel, 22 Dec: the camera tilted up and "YOU" slid off the
  // panel's foot.
  it("keeps each name under a fighter inside the panel where the camera rests", () => {
    // story.css, .sc-you: its foot this far under the feet (1.3em of 12 px
    // and 8 px), in percent of the shortest panel (247 px, at 667×375), and
    // never under 4.5% before the camera.
    const UNDER_FEET = ((1.3 * 12 + 8) / 247) * 100;
    for (const { at, panel } of panels)
      for (const a of panel.actors) {
        if (!a.tag) continue;
        const foot = throughCamera(
          {
            x: a.spot.x,
            y: 100 - Math.max(4.5, a.spot.bottom - UNDER_FEET),
          },
          { width: 100, height: 100 },
          cameraOf(panel).to,
        );
        expect(foot.y, `${at}: ${a.who}'s name`).toBeLessThan(99.5);
      }
  });

  // Plan A, 22 Dec: "you" waved, and a gate opened under a Mythical skin.
  // The rig's wave and victory are a champion's whole arena entrance and
  // finale, with its skin's own: one hides, one flies, one brings a gate.
  it('asks "you", who may be anyone in any skin, for no entrance or finale', () => {
    for (const { at, panel } of panels)
      for (const a of panel.actors) {
        if (a.who !== "you") continue;
        const moves = [
          a.pose,
          ...[...(a.holds ?? []), ...(a.beats ?? [])].map((m) => m.pose),
        ];
        for (const move of ["wave", "victory"])
          expect(moves, `${at}`).not.toContain(move);
      }
  });

  it("has no guest that no panel draws", () => {
    const drawn = new Set(
      panels.flatMap((p) => p.panel.actors.map((a) => a.who)),
    );
    for (const id of Object.keys(GUESTS)) expect(drawn, id).toContain(id);
  });
});

describe("a crest that bends (Pangrove's sprout)", () => {
  const sprout: ComicActor = {
    who: "pangrove",
    pose: "idle",
    crest: { lean: 0.8, tugs: [2000] },
    spot: { x: 50, bottom: 14, height: 54 },
  };

  it("holds its lean, and tugs further the same way once, with no jump", () => {
    expect(crestAt({ ...sprout, crest: undefined }, 0)).toBeUndefined();
    expect(crestAt(sprout, 0)).toBe(0.8);
    expect(crestAt(sprout, 2210)).toBeCloseTo(1.2);
    expect(crestAt(sprout, 5000)).toBe(0.8);
    for (let ms = 1900; ms < 2600; ms += 16)
      expect(
        Math.abs(crestAt(sprout, ms + 16)! - crestAt(sprout, ms)!),
        `${ms} ms`,
      ).toBeLessThan(0.06);
  });

  it("only leans with Reduce motion", () => {
    expect(actorFrame(sprout, 2210, 2200, heldMove, true).crest).toBe(0.8);
    expect(actorFrame(sprout, 2210, 2200, heldMove).crest).toBeCloseTo(1.2);
  });

  it("keeps its panel playing until the last tug is over", () => {
    const panel = { width: 1, ms: 100, backdrop: "columns", actors: [sprout] };
    expect(motionEnds(panel as never)).toBeGreaterThanOrEqual(2420);
  });
});

describe("Cragmuff in a comic", () => {
  it("dims and lights its horns either side of how they always are", () => {
    expect(hornLight(0.5)).toEqual({ dim: 0, glow: 0 });
    expect(hornLight(0).dim).toBe(1);
    expect(hornLight(1).glow).toBeGreaterThan(1);
  });

  it("starts and ends each move where it stands, but for the bonk's hit", () => {
    for (const move of ["blink", "idle"] as const)
      for (const k of [0, 1])
        expect(Math.abs(cragmuffBody(move, k).head ?? 0), move).toBeLessThan(
          1e-9,
        );
    // Its head goes down into the pillar, further than it drew back.
    const hit = cragmuffBody("basic", 0.46);
    expect(hit.head).toBeGreaterThan(0.5);
    expect(cragmuffBody("basic", 1).head).toBeCloseTo(0);
  });
});
