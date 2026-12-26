import { describe, expect, it } from "vitest";
import { fighterMoveMs } from "../../apps/client/src/lobby/fighter-move";
import { QUIP_MOVE_MS } from "../../apps/client/src/lobby-quips";
import {
  drawCollectionEntrance,
  drawCollectionVictory,
  sceneSeconds,
} from "../../apps/client/src/skins/collection-fx";
import { wornEffects } from "../../scripts/effect-spread/measure";
import { recorder } from "./fx-recorder";

/** Paint weaker than this is as good as gone. */
const FADED = 0.2;
/** One last spark or star may still be going out (rig units across). */
const SPARK = 32;

/** How wide a drawn scene's paint still is, `t` seconds in; 0 once faded. */
function stillSeen(move: "wave" | "victory", id: string, t: number) {
  const r = recorder(FADED),
    g = r.g as never;
  if (move === "wave") drawCollectionEntrance(g, id, 0, 0, 1, t, g);
  else
    drawCollectionVictory(
      g,
      g,
      () => {},
      () => false,
      id,
      0,
      0,
      1,
      t,
      1 / 60,
      false,
    );
  const { minX, maxX } = r.bounds();
  return Math.max(0, maxX - minX);
}

// The Lobby stopped a tapped victory at 2.3 s and an entrance at 2 s, before
// the scene had faded: it vanished from one frame to the next.
describe("a tapped fighter's move", () => {
  const drawn = (
    [
      ["wave", "entrance"],
      ["victory", "victory"],
    ] as const
  ).flatMap(([move, slot]) =>
    wornEffects(slot)
      .filter((id) => sceneSeconds(id))
      .map((id) => [move, id] as const),
  );

  it("has drawn scenes of both kinds to check", () => {
    expect(new Set(drawn.map(([move]) => move)).size).toBe(2);
  });

  it.each(drawn)("%s: %s has faded when the move ends", (move, id) => {
    const lastFrame = fighterMoveMs(move, id) / 1000 - 1 / 60;
    expect(stillSeen(move, id, lastFrame)).toBeLessThan(SPARK);
  });

  it("keeps its own length with nothing drawn", () => {
    expect(fighterMoveMs("wave", null)).toBe(QUIP_MOVE_MS.wave);
    expect(fighterMoveMs("jump")).toBe(QUIP_MOVE_MS.jump);
  });
});
