import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  isPaintedFloor,
  paintJob,
  paintJobKey,
  paintJobSize,
  worldEdge,
  type PaintJob,
} from "../../apps/client/src/court-paint/jobs";
import {
  spireCourtView,
  spireFloorId,
} from "../../apps/client/src/spire-court-rig";
import { PICTURE_NAMES } from "../../apps/client/src/story/comic/scenery/pictures";
import {
  dropStoryCourt,
  storyCourtLoaded,
} from "../../apps/client/src/story/court/court-pictures";
import {
  STORY_COURTS,
  storyCourtOf,
  storyCourtOfFloor,
  storyFloorId,
  type StoryCourtId,
} from "../../apps/client/src/story/court/story-courts";
import { spireCourtLayout } from "../../packages/shared/src/spire-court";
import { FINALE_CHAPTER } from "../../packages/shared/src/story/chapters/finale";
import { stubPictureBytes } from "./picture-bytes";

// The courts story stages bring of their own (story/court/): a painted
// floor and world in place of the Spire's, over the same cover.
const COURTS = Object.keys(STORY_COURTS) as StoryCourtId[];
const room = { spire: { floor: 1, kind: "wave" as const, zone: 1 } };

describe("a story stage's own court", () => {
  it("is under the Coliseum from First Tussle's hunt to its end", () => {
    const looks = Object.fromEntries(
      FINALE_CHAPTER.stages.map(({ id }) => [id, storyCourtOf(id)]),
    );
    expect(looks).toEqual({
      "finale-t1": undefined,
      "finale-t2": undefined,
      "finale-t3": "roots",
      "finale-t4": "roots",
      "finale-t5": "roots",
    });
  });

  it("shows only in its stage: the Spire's floor stays the Spire's", () => {
    expect(spireCourtView(room)).toEqual({ zone: 1, floor: 1, kind: "wave" });
    // A stage that borrows it is no floor: it shows no floor number.
    const borrowed = spireCourtView(room, "c1-t3")!;
    expect(borrowed).toMatchObject({ zone: 1, floor: 1, story: true });
    expect(spireFloorId(borrowed)).toBe("spire-z1");
    const view = spireCourtView(room, "finale-t3")!;
    expect(view.look).toBe("roots");
    expect(spireFloorId(view)).toBe("story-roots");
    expect(spireCourtView(undefined, "finale-t3")).toBeUndefined();
  });

  it.each(COURTS)("%s: every picture it names is painted", (court) => {
    const { floor, world, stones } = STORY_COURTS[court];
    for (const name of [floor, world, stones.sheet])
      expect(PICTURE_NAMES).toContain(name);
    expect(storyCourtOfFloor(storyFloorId(court))).toBe(court);
    expect(isPaintedFloor(storyFloorId(court))).toBe(true);
  });
  it("no other floor is taken for one", () => {
    for (const id of ["story-", "story-toString", "spire-z1", "classic"])
      expect(storyCourtOfFloor(id), id).toBeUndefined();
  });

  it("a stone stands on every cover of First Tussle's hunt", () => {
    const { places } = STORY_COURTS.roots.stones;
    const feet = spireCourtLayout(1, "wave")!.blocks;
    expect(feet.length).toBeGreaterThan(0);
    expect(places.map((p) => p.foot)).toEqual(feet);
    // No two pictures share a spot on the sheet.
    const boxes = places.flatMap(({ on }) => [on.stone, on.shadow]);
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const apart =
          a.x + a.w <= b.x ||
          b.x + b.w <= a.x ||
          a.y + a.h <= b.y ||
          b.y + b.h <= a.y;
        expect(apart).toBe(true);
      }),
    );
  });
});

describe("its pictures", () => {
  const floor: PaintJob = { kind: "floor", id: "story-roots", bake: 1 };
  const world: PaintJob = { kind: "story-world", court: "roots" };
  const context = () => ({
    scale: vi.fn(),
    setTransform: vi.fn(),
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    fillStyle: "",
  });
  /** Stands in for the browser's image; `fails` for one that isn't there. */
  const imageThat = (fails: boolean) =>
    class {
      src = "";
      decode = () =>
        fails ? Promise.reject(new Error("offline")) : Promise.resolve();
    };
  const loadWith = async (fails: boolean) => {
    vi.stubGlobal("Image", imageThat(fails));
    stubPictureBytes();
    vi.stubGlobal("HTMLImageElement", (globalThis as any).Image);
    expect(storyCourtLoaded("roots")).toBe(false);
    await vi.waitFor(() => expect(storyCourtLoaded("roots")).toBe(true));
  };
  beforeEach(() => dropStoryCourt("roots"));
  afterEach(() => {
    dropStoryCourt("roots");
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("are drawn over the whole court and the world round it", async () => {
    await loadWith(false);
    const [onFloor, round] = [context(), context()];
    paintJob(onFloor as any, floor);
    expect(onFloor.drawImage.mock.calls[0].slice(1)).toEqual([0, 0, 1600, 900]);
    paintJob(round as any, world);
    expect(round.drawImage.mock.calls[0].slice(1)).toEqual([
      -1000, -450, 3600, 1800,
    ]);
    expect(paintJobSize(world)).toEqual({ width: 2160, height: 1080 });
    expect(paintJobKey(world)).toBe("story-world-roots");
    expect(worldEdge(world)).toMatch(/^rgb\(/);
  });

  it("that don't load leave plain ground, said in the console, never a wait", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    await loadWith(true);
    const c = context();
    paintJob(c as any, floor);
    expect(c.drawImage).not.toHaveBeenCalled();
    expect(c.fillRect).toHaveBeenCalledWith(0, 0, 1600, 900);
    expect(c.fillStyle).toBe(STORY_COURTS.roots.ground);
    expect(said.mock.calls[0][0]).toContain(
      'story court "roots": picture "roots-court-floor" didn\'t load: offline',
    );
  });
});
