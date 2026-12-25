import { describe, expect, it } from "vitest";
import { playedScenes } from "../../apps/client/src/lobby/fighter-move";
import {
  lobbyPad,
  SELECTION_PREVIEW,
} from "../../apps/client/src/shop-preview-layout";
import { sceneRoom } from "../../apps/client/src/skins/collection-fx";
import { ownScene } from "../../apps/client/src/skins/own-scene";
import { SIGNATURE_VICTORIES } from "../../apps/client/src/skins/signature/index";
import { MENU_GROUND_FLAT } from "../../apps/client/src/ground";
import { ownScenes } from "../../scripts/effect-spread/measure";
import { recorder } from "./fx-recorder";

/**
 * The entrances and victories skins bring of their own get the room a worn
 * one gets on every stage that plays them: until 25 Dec 2026 the Lobby cut
 * the sky ship and the silk dragon at both sides.
 */
const scenes = (["entrance", "victory"] as const).flatMap((slot) =>
  [...ownScenes(slot)].map(([id, [scene]]) => ({ id, slot, scene })),
);
/** All a scene paints over its whole life, round the fighter, on a stage. */
const ink = ({ length, draw }: (typeof scenes)[number]["scene"]) => {
  const r = recorder();
  for (let t = 0; t <= length; t += 0.02)
    draw(r.g as never, r.g as never, t, MENU_GROUND_FLAT, false);
  return r.bounds();
};

describe("a skin's own scene", () => {
  it("is found for both Mythical collections and the Legendaries' victories", () => {
    expect(scenes.map(({ id }) => id).sort()).toEqual([
      "alma-mexicana-own-victory",
      "arirang-own-victory",
      "goldmend-own-entrance",
      "goldmend-own-victory",
      "hon-viet-own-victory",
      "hua-yun-own-victory",
      "nova-vanguard-own-victory",
      "sky-pirates-own-victory",
      "stars-stripes-own-victory",
      "sun-dynasty-own-victory",
      "void-own-entrance",
      "void-own-victory",
      "wa-no-kokoro-own-victory",
    ]);
    for (const skin of [undefined, null, "voltkit-nobody"])
      expect(ownScene("victory", skin)).toBeUndefined();
  });

  it.each(scenes)("$id stays inside its reach", ({ scene }) => {
    const { minX, maxX, minY, maxY } = ink(scene),
      { w, h, feet } = scene.reach;
    expect(minX).toBeGreaterThanOrEqual(-w / 2);
    expect(maxX).toBeLessThanOrEqual(w / 2);
    expect(minY).toBeGreaterThanOrEqual(-h * feet);
    expect(maxY).toBeLessThanOrEqual(h * (1 - feet));
  });

  it.each(scenes)("$id has air round it on the Lobby's canvas", ({ scene }) => {
    const { minX, maxX, minY, maxY } = ink(scene),
      { width, height, x, y, scale } = SELECTION_PREVIEW,
      pad = lobbyPad({ own: scene }, true);
    expect(x + minX * scale + pad.x).toBeGreaterThanOrEqual(4);
    expect(width + pad.x - (x + maxX * scale)).toBeGreaterThanOrEqual(4);
    expect(y + minY * scale + pad.top).toBeGreaterThanOrEqual(4);
    expect(height + pad.bottom - (y + maxY * scale)).toBeGreaterThanOrEqual(4);
  });

  it("makes room on the Shop's and the Wardrobe's stage beside what is worn", () => {
    const skin = "voltkit-sky-pirates",
      { w, h, feet } = ownScene("victory", skin)!.reach,
      worn = "retro-victory",
      { reach } = SIGNATURE_VICTORIES[worn];
    expect(sceneRoom("victory", {}, skin)).toEqual({
      half: w / 2,
      top: h * feet,
    });
    expect(sceneRoom("victory", { victory: worn }, skin)).toEqual({
      half: Math.max(w, reach.w) / 2,
      top: Math.max(h * feet, reach.h * reach.feet),
    });
    // Only while it plays, and only from the skin that brings it.
    expect(sceneRoom("idle", {}, skin)).toEqual({ half: 0, top: 0 });
    expect(sceneRoom("entrance", {}, skin)).toEqual({ half: 0, top: 0 });
    expect(sceneRoom("victory", {}, "voltkit-nobody").half).toBe(0);
  });

  it("is one of the scenes the Lobby makes way for, with the one it wears", () => {
    expect(
      playedScenes("victory", "retro-victory", "voltkit-sky-pirates").map(
        ({ id }) => id,
      ),
    ).toEqual(["retro-victory", "sky-pirates-own-victory"]);
    expect(playedScenes("entrance", null, "voltkit-stormcrown")).toEqual([
      {
        id: "void-own-entrance",
        held: {
          at: ownScene("entrance", "voltkit-stormcrown")!.still,
          seconds: expect.any(Number),
        },
      },
    ]);
    expect(playedScenes("entrance", null, null)).toEqual([]);
  });
});
