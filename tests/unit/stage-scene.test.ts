import { describe, expect, it } from "vitest";
import {
  stagePlace,
  widerThanStage,
} from "../../apps/client/src/shop-preview-layout";
import {
  stageScene,
  stageShows,
} from "../../apps/client/src/screens/stage-scene";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import { STILL_PIECE_S } from "../../apps/client/src/skins/still-piece";

/** The Shop's stage: `room` px wide, its canvas `width` × `height` px. */
function stage(
  room: number,
  width: number,
  height: number,
  dataset: Record<string, string> = {},
) {
  const box = (w: number) => ({
      left: (room - w) / 2,
      right: (room + w) / 2,
      top: 0,
      width: w,
      height,
    }),
    clip = { getBoundingClientRect: () => box(room) };
  return {
    dataset,
    getBoundingClientRect: () => box(width),
    closest: () => clip,
  } as unknown as HTMLElement;
}
const says = (action: string, look: object, skin?: string) => ({
  previewAction: action,
  previewLook: encodeURIComponent(JSON.stringify(look)),
  ...(skin && { previewSkin: skin }),
});
const SKIN = "voltkit-stormcrown";

describe("a scene on the Shop's stage", () => {
  it("lasts as long as what plays: the piece worn, else the skin's own", () => {
    const at = (dataset: Record<string, string>, live?: () => number) =>
      stageScene(stage(210, 314, 285, dataset), live);
    const clock = () => 7;
    expect(at(says("entrance", {}, SKIN), clock)).toMatchObject({
      action: "entrance",
      ms: ownScene("entrance", SKIN)!.length * 1000,
      clock,
    });
    const worn = at(says("victory", { victory: "rainbow-fan" }, SKIN), clock)!;
    expect(worn.ms).toBeGreaterThan(1000);
    expect(worn.size.half).toBeLessThan(ownScene("victory", SKIN)!.reach.w / 2);
    // Without a live stage it is a still picture, by the wall's clock.
    expect(at(says("victory", {}, SKIN))!.ms).toBe(
      STILL_PIECE_S.victory * 1000,
    );
    expect(at(says("idle", {}, SKIN), clock)).toBeUndefined();
  });

  it("is wider than a phone's stage, not than its whole panel", () => {
    const { action, size } = stageShows(
      stage(210, 314, 285, says("entrance", {}, SKIN)),
    );
    expect(widerThanStage(stage(210, 314, 285), action, size)).toBe(true);
    expect(widerThanStage(stage(561, 561, 295), action, size)).toBe(false);
  });

  it("shows its fighter at four fifths or more on the wide stage", () => {
    const { size } = stageShows(
        stage(210, 314, 285, says("entrance", {}, SKIN)),
      ),
      rest = stagePlace(stage(210, 314, 285), "idle", size)!,
      narrow = stagePlace(stage(210, 314, 285), "entrance", size)!,
      wide = stagePlace(stage(561, 561, 295), "entrance", size)!;
    expect(narrow.unit / rest.unit).toBeLessThan(0.5);
    expect(wide.unit / rest.unit).toBeGreaterThanOrEqual(0.8);
  });
});
