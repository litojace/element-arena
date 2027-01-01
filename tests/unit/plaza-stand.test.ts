import { describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import { rigAssets, rigKey } from "../../apps/client/src/animation/assets";
import {
  FAR_SOLE,
  SOLES,
  undersideOf,
} from "../../apps/client/src/animation/on-ground";
import { gaitPose } from "../../apps/client/src/plaza/plaza-gait";
import type { PlazaRig } from "../../apps/client/src/plaza/plaza-rig";
import { standOnGround } from "../../apps/client/src/plaza/plaza-stand";
import type { PlazaView } from "../../apps/client/src/plaza/plaza-view";

// The Plaza poses its fighters itself, and its ground is everyone's
// (docs/figures-on-ground.md). Lengths are rig units.
const IDS = Object.keys(CHARACTERS) as CharacterId[],
  VIEWS: PlazaView[] = ["left", "down", "up"];

/** What standing on the ground needs of a rig, without its pictures. */
function bareRig(id: CharacterId, view: PlazaView) {
  const tail = rigAssets(id).find((a) => a.key === rigKey(id, view, "tail")),
    parts = tail
      ? [{ part: "tail", jx: tail.x * 2 + 100, jy: tail.y * 2 + 130 }]
      : [];
  return { rig: { id, view, suffix: "", parts } as never, tail };
}
/** How far under its soles the tail is, `time` seconds into standing. */
function under(id: CharacterId, view: PlazaView, time: number, ground = 1) {
  const { rig, tail } = bareRig(id, view),
    pose = gaitPose({ time, phase: 0, face: -1, ground, view, id });
  standOnGround(rig as PlazaRig, pose, ground);
  const low = Math.max(
    ...undersideOf(id, "", view).map(
      ([x, y]) => x * Math.sin(pose.tail) + y * Math.cos(pose.tail),
    ),
  );
  return {
    pose,
    under:
      pose.y +
      ((tail?.y ?? 0) - pose.tailUp! + low) * pose.sy -
      SOLES * pose.sy,
  };
}
const times = Array.from({ length: 40 }, (_, i) => i * 0.11);

describe("standing in the Plaza", () => {
  it.each(IDS)("%s's tail is never under its feet", (id) => {
    for (const view of VIEWS)
      for (const time of undersideOf(id, "", view).length ? times : [])
        expect(under(id, view, time).under, view).toBeLessThan(0.001);
  });

  it("Terradon's short tail keeps its root in the body, side on", () => {
    expect(under("terradon", "left", 0).pose.tailAside).toBeLessThan(-2);
    expect(under("terradon", "down", 0).pose.tailAside).toBe(0);
  });

  it("the far foot stands a little further off, side on", () => {
    expect(under("cindrake", "left", 0).pose.liftL).toBe(FAR_SOLE);
    expect(under("cindrake", "down", 0).pose.liftL).toBe(0);
    expect(under("lumoth", "left", 0).pose.liftL).toBe(0);
  });
});
