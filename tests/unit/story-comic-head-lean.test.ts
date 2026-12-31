// A head that leans on its neck while the body stays as it sits
// (ComicActor.headLean): the picture is another one, its size the same.
import { describe, expect, it, vi } from "vitest";
import {
  hasMoreOn,
  inOwnLook,
  poseKey,
  type PoseOrder,
} from "../../apps/client/src/story/comic/comic-actors";
import { isGuest } from "../../apps/client/src/story/comic/cast";
import { COMICS } from "../../apps/client/src/story/comic/comics";

vi.mock("phaser", () => ({ default: {} }));

describe("a head that leans on its neck", () => {
  const order: PoseOrder = {
    who: "sunbara",
    skin: null,
    pose: "sit",
    at: 0.3,
    facing: "right",
    shell: false,
  };

  it("is another picture, sized by the body with its head up", () => {
    const looksUp = { ...order, headLean: -8 };
    expect(poseKey(looksUp)).not.toBe(poseKey(order));
    expect(hasMoreOn(looksUp)).toBe(true);
    expect(poseKey(inOwnLook(looksUp))).toBe(poseKey(order));
  });

  it("is how a champion who sits on a floor looks up: a tilt lifts its seat", () => {
    for (const comic of COMICS)
      for (const page of comic.pages)
        for (const panel of page.panels)
          for (const a of panel.actors ?? [])
            if (!isGuest(a.who) && a.pose === "sit" && !a.afloat)
              expect(a.tilt ?? 0, `${comic.id}: ${a.who}`).toBe(0);
  });
});
