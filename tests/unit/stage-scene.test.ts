import { describe, expect, it } from "vitest";
import {
  stagePlace,
  widerThanStage,
} from "../../apps/client/src/shop-stage/camera";
import {
  stageBox,
  stageScene,
} from "../../apps/client/src/screens/stage-scene";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import { STILL_PIECE_S } from "../../apps/client/src/skins/still-piece";
import { fitStageEl as stage } from "./fit-stage-el";

const says = (action: string, look: object, skin?: string) => ({
  previewChampion: "voltkit",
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
    // ...and takes the room of that one alone.
    expect(worn.box).toEqual(
      at(says("victory", { victory: "rainbow-fan" }), clock)!.box,
    );
    // Without a live stage it is a still picture, by the wall's clock.
    expect(at(says("victory", {}, SKIN))!.ms).toBe(
      STILL_PIECE_S.victory * 1000,
    );
    expect(at(says("idle", {}, SKIN), clock)).toBeUndefined();
  });

  it("is wider than a phone's stage, not than its whole panel", () => {
    const box = stageBox(stage(210, 314, 285, says("entrance", {}, SKIN)))!;
    expect(widerThanStage(stage(210, 314, 285), box)).toBe(true);
    expect(widerThanStage(stage(561, 561, 295), box)).toBe(false);
  });

  it("shows its fighter at four fifths or more on the wide stage", () => {
    const box = stageBox(stage(210, 314, 285, says("entrance", {}, SKIN)))!,
      rest = stagePlace(stage(210, 314, 285))!,
      narrow = stagePlace(stage(210, 314, 285), box)!,
      wide = stagePlace(stage(561, 561, 295), box)!;
    expect(narrow.unit / rest.unit).toBeLessThan(0.5);
    expect(wide.unit / rest.unit).toBeGreaterThanOrEqual(0.8);
  });
});
