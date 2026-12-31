import { describe, expect, it } from "vitest";
import { firesOf } from "../../apps/client/src/story/world/trail/paint/peaks/fires";
import { trailFrame } from "../../apps/client/src/story/world/trail/paint/trail-frame";
import { placeScenes } from "../../apps/client/src/story/world/trail/paint/trail-placement";
import { STORY_CHAPTERS } from "../../packages/shared/src/story/catalog";
import { freshStoryState } from "../../apps/client/src/story/world/world-model";
import {
  filesOf,
  trailPictureUrls,
} from "../../apps/client/src/story/world/trail/trail-pictures";
import {
  TRAIL_TURNS,
  chapterTurned,
  hasTurned,
} from "../../apps/client/src/story/world/trail/trail-turns";

// A trail's place can look otherwise until a stage of it is won (chapter 3's
// lanterns are out until Inkpurr gives the light back; owner's lead, 23 Dec).
describe("a trail's place turning with its story", () => {
  const c3 = STORY_CHAPTERS.find((c) => c.id === "c3")!;
  const keeper = TRAIL_TURNS.c3;

  it("turns once its stage has a star, whatever the others have", () => {
    const others = Object.fromEntries(
      c3.stages.filter((s) => s.id !== keeper).map((s) => [s.id, 7]),
    );
    expect(hasTurned("c3", {})).toBe(false);
    expect(hasTurned("c3", { ...others, [keeper]: 0 })).toBe(false);
    expect(hasTurned("c3", { [keeper]: 1 })).toBe(true);
    // An earlier stage played again changes nothing.
    expect(hasTurned("c3", { ...others, [keeper]: 1 })).toBe(true);
  });

  it("reads the same from the state the server sends", () => {
    const [state] = freshStoryState([c3]).chapters;
    expect(chapterTurned(state)).toBe(false);
    const won = state.stages.map((s) =>
      s.id === keeper ? { ...s, stars: 1 } : s,
    );
    expect(chapterTurned({ ...state, stages: won })).toBe(true);
  });

  it("a place nothing turns shows its own pictures all along", () => {
    for (const { id } of STORY_CHAPTERS.filter((c) => !TRAIL_TURNS[c.id])) {
      expect(hasTurned(id, {}), id).toBe(true);
      expect(trailPictureUrls(id, false), id).toEqual(
        trailPictureUrls(id, true),
      );
    }
  });

  it.each(["c2", "c3", "c6"])(
    "only the ground is another picture before %s turns",
    (id) => {
      const before = trailPictureUrls(id, false)!;
      const after = trailPictureUrls(id, true)!;
      const own = (url: string) => url.includes(`trail-${id}-ground-before`);
      expect(filesOf(before.ground)).not.toEqual([]);
      expect(filesOf(before.ground).filter((url) => !own(url))).toEqual([]);
      expect(filesOf(after.ground)).not.toEqual([]);
      expect(filesOf(after.ground).filter(own)).toEqual([]);
      expect(before.far).toEqual(after.far);
    },
  );

  // Chapter 6: every brazier on the Terrace and its stair burns, each fire
  // in its own bowl, its tips inside the picture.
  it("lights every brazier of chapter 6's trail, in its bowl", () => {
    const { placements } = placeScenes(
      trailFrame(STORY_CHAPTERS.find((c) => c.id === "c6")!),
    );
    const braziers = placements
      .filter(({ kind }) => /brazier/i.test(kind))
      .sort((a, b) => a.x - b.x);
    const fires = firesOf(placements);
    expect(braziers).toHaveLength(5);
    expect(fires.map((f) => f.x)).toEqual(braziers.map((b) => b.x));
    fires.forEach((fire, i) => {
      const { box } = braziers[i];
      expect(fire.bowl).toBeGreaterThan(box.y0);
      expect(fire.bowl).toBeLessThan(box.y0 + (box.y1 - box.y0) * 0.25);
      expect(fire.w).toBeLessThan(box.x1 - box.x0);
      expect(fire.bowl - fire.h * 1.2).toBeGreaterThan(0);
    });
  });
});
