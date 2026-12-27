import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CHARACTERS, type CharacterId } from "@arena/shared";
import {
  creatureLayers,
  creatureSvgRenderer,
  MOODS,
} from "../../apps/client/src/creature-design";
import { POLISHED } from "../../apps/client/src/champion-redesign/plush/index";
import { useRedesign } from "../../apps/client/src/champion-redesign/registry";
import {
  rigAssets,
  toldFaceAssets,
} from "../../apps/client/src/animation/assets";
import {
  facesOnce,
  gazeShift,
  isEverydayFace,
  isStoryMood,
  STORY_MOODS,
  type StoryMood,
} from "../../apps/client/src/art/story-faces";
import {
  finalGaze,
  gazeAt,
  toldFaces,
} from "../../apps/client/src/story/comic/comic-timing";
import type { ComicActor } from "../../apps/client/src/story/comic/comic-types";
import {
  gazing,
  isStoryFace,
} from "../../apps/client/src/boss-redesign/cragmuff/story-face";
import { CRAGMUFF_A } from "../../apps/client/src/boss-redesign/cragmuff/design-a";
import "../../apps/client/src/skins/tailored/index";

/**
 * The comics' own faces (the owner, 27 Dec 2026: a figure's face should fit
 * the moment). They are drawn from each champion's own parts, and nothing
 * outside the comics has them.
 */
const IDS = Object.keys(CHARACTERS) as CharacterId[];
/** Beaks: their eyes and brows say it all. */
const BEAKED: readonly CharacterId[] = ["mystowl", "halcyra"];
const VIEWS = ["down", "left"] as const;

beforeEach(() => IDS.forEach((id) => useRedesign(id, POLISHED[id]!)));
afterEach(() => IDS.forEach((id) => useRedesign(id, null)));

const headOf = (
  id: CharacterId,
  dir: "down" | "left",
  mood: StoryMood | "normal",
  skin?: string,
) =>
  creatureSvgRenderer(id, dir, mood, skin ? { skin, stage: 1 } : null)("head");

describe("a champion's story faces", () => {
  it.each(IDS)("%s has seven that differ", (id) => {
    for (const dir of VIEWS) {
      const eyes = ["normal" as const, ...STORY_MOODS].map(
        (mood) => creatureLayers(id, dir, mood).layers.eyes,
      );
      // In profile a brow with no room over it is left out, and an eye wide
      // open is its own: the mouth tells them apart.
      expect(new Set(eyes).size, dir).toBeGreaterThanOrEqual(
        dir === "down" ? 6 : 5,
      );
      for (const drawn of eyes) expect(drawn, dir).not.toMatch(/NaN|undefined/);
      if (BEAKED.includes(id)) continue;
      const mouths = STORY_MOODS.map((mood) => headOf(id, dir, mood));
      expect(new Set(mouths).size, `${dir}, mouths`).toBe(STORY_MOODS.length);
    }
  });

  it("change the mouth of a skin with a face of its own", () => {
    // Its hood has a bare face under it, drawn after the champion's own.
    const skin = "shadopus-anglerlight";
    for (const dir of VIEWS)
      expect(headOf("shadopus", dir, "sad", skin), dir).not.toBe(
        headOf("shadopus", dir, "normal", skin),
      );
  });

  it("look where they are told, mirrored drawings too", () => {
    expect(gazeShift("left")!.x).toBeLessThan(0);
    expect(gazeShift("left", true)!.x).toBeGreaterThan(0);
    expect(gazeShift("up-right")!.y).toBeLessThan(0);
    expect(gazeShift(undefined)).toBeUndefined();
  });
});

describe("only a comic has them", () => {
  it("no fight's moods or textures are a story's", () => {
    expect(MOODS.some(isStoryMood)).toBe(false);
    const keys = rigAssets("terradon").map(({ key }) => key);
    for (const mood of STORY_MOODS)
      expect(keys.filter((key) => key.includes(mood))).toEqual([]);
  });
  it("draws only the faces asked for, and none from behind", () => {
    const sad = { mood: "sad", gaze: "left" } as const;
    expect(isEverydayFace({ mood: "happy" })).toBe(true);
    expect(isEverydayFace({ mood: "happy", gaze: "left" })).toBe(false);
    const keys = toldFaceAssets("terradon", null, "down", [
      { mood: "happy" },
      sad,
    ]).map(({ key }) => key);
    expect(keys.length).toBeGreaterThanOrEqual(2);
    expect(keys.every((key) => key.includes("sad"))).toBe(true);
    expect(toldFaceAssets("terradon", null, "up", [sad])).toEqual([]);
  });
});

describe("an actor's faces", () => {
  const actor = {
    mood: "listening",
    moods: [{ at: 1000, mood: "sad" }],
    gaze: "left",
    gazes: [{ at: 1000 }, { at: 2000, gaze: "right" }],
  } as unknown as ComicActor;
  it("has each gaze from its time on", () => {
    expect([0, 999, 1000, 2000].map((ms) => gazeAt(actor, ms))).toEqual([
      "left",
      "left",
      undefined,
      "right",
    ]);
    expect(finalGaze(actor)).toBe("right");
  });
  it("lists each face it will have once", () => {
    const faces = [
      { mood: "listening", gaze: "left" },
      { mood: "sad", gaze: undefined },
      { mood: "sad", gaze: "right" },
    ];
    expect(toldFaces(actor)).toEqual(faces);
    expect(facesOnce([...toldFaces(actor), ...toldFaces(actor)])).toEqual(
      faces,
    );
  });
});

describe("Cragmuff's", () => {
  const names = CRAGMUFF_A.pieces("story").map(({ name }) => name);
  it("are on his story page alone, every one a comic can ask for", () => {
    const raid = new Set(CRAGMUFF_A.pieces("raid").map(({ name }) => name));
    for (const mood of STORY_MOODS)
      for (const view of [0, 1, 2]) {
        expect(names).toContain(`eyes_${view}_${mood}`);
        expect(names).toContain(`mouth_${view}_${mood}`);
        expect(raid.has(`eyes_${view}_${mood}`)).toBe(false);
      }
  });
  it("are no part of the stickers' sheet, which is packed as it was", () => {
    const left = names.filter((name) => !isStoryFace(name));
    expect(left).toContain("eyes_0_closed");
    expect(left).toContain("eyes_0_fierce");
    const raid = new Set(CRAGMUFF_A.pieces("raid").map(({ name }) => name));
    expect(left.filter((name) => !raid.has(name))).toEqual([]);
  });
  it("look aside the other way in a drawing turned over", () => {
    expect(gazing("sad", "down-right", false)).toBe("sad@right");
    expect(gazing("sad", "down-right", true)).toBe("sad@left");
    expect(gazing("sad", "up", false)).toBe("sad");
    for (const view of [0, 1])
      expect(names).toContain(`eyes_${view}_${gazing("idle", "left", false)}`);
  });
});
