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
  STORY_FACES,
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
import { TIDELOTL_FACES } from "../../apps/client/src/story/comic/cast/tidelotl-rig";
import { wearing } from "../../apps/client/src/story/comic/chapters/wearing";
import { CRAGMUFF_CROWNED } from "../../apps/client/src/boss-redesign/cragmuff-crowned/design";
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

  // A proud face with the stern one's brows and mouth read as cross (31 Dec
  // 2026).
  it.each(IDS)("%s is never stern when it is proud", (id) => {
    for (const dir of VIEWS) {
      const [proud, keen, stern] = (
        ["proud", "keen", "determined"] as const
      ).map((mood) => creatureLayers(id, dir, mood).layers.eyes);
      expect(new Set([proud, keen, stern]).size, dir).toBeGreaterThan(1);
      expect(proud, dir).not.toBe(stern);
    }
    expect(STORY_FACES.proud.brow.nose).toBeGreaterThan(0);
    expect(STORY_FACES.proud.mouth).toBe("smile");
  });

  it("change the mouth of a skin with a face of its own", () => {
    // Its hood has a bare face under it, drawn after the champion's own.
    const skin = "shadopus-anglerlight";
    for (const dir of VIEWS)
      expect(headOf("shadopus", dir, "sad", skin), dir).not.toBe(
        headOf("shadopus", dir, "normal", skin),
      );
  });

  it.each(["lumoth", "glacelle"] as const)(
    "%s's lashes are whole: under a lid one, at its end, never cut by it",
    (id) => {
      const WIDTH = { lumoth: "2.6", glacelle: "2.2" }[id],
        lash = new RegExp(
          `<path d="([^"]*)" stroke="[^"]*" stroke-width="${WIDTH}" stroke-linecap="round" fill="none"/>`,
          "g",
        );
      const drawn = (mood: StoryMood) => {
        const eyes = creatureLayers(id, "left", mood).layers.eyes;
        const cut = eyes.replace(
          /<g clip-path="url\(#lid.*?<!--\/lid-->/gs,
          "",
        );
        const count = (svg: string) =>
          [...svg.matchAll(lash)].reduce(
            (sum, [, d]) => sum + d!.split("l").length - 1,
            0,
          );
        return { all: count(eyes), whole: count(cut) };
      };
      expect(drawn("listening")).toEqual({ all: 3, whole: 3 });
      for (const mood of ["sad", "worried", "determined"] as const)
        expect(drawn(mood), mood).toEqual({ all: 1, whole: 1 });
    },
  );

  it("open eyes that are half shut every day, or sad would look cross", () => {
    for (const id of ["terradon", "mossloth"] as const) {
      const clip = (mood: StoryMood) =>
        creatureLayers(id, "left", mood).layers.eyes;
      // Seen from the left, the nose is left: the lid falls to the right.
      for (const mood of ["sad", "worried", "ashamed"] as const) {
        const [, , y0, y1] = clip(mood).match(
          /<path d="M([\d.]+) ([\d.]+)Q[\d.]+ [\d.]+ [\d.]+ ([\d.]+)" stroke-width="2.6"/,
        )!;
        expect(
          Math.abs(Number(y0) - Number(y1)),
          `${id} ${mood}`,
        ).toBeGreaterThan(2);
      }
    }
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

describe("Tidelotl's", () => {
  it("cry only when it is sad, and grin only when it is happy", () => {
    const having = (part: "expr" | "mouth", look: string) =>
      STORY_MOODS.filter((mood) => TIDELOTL_FACES[mood][part] === look);
    expect(having("expr", "sad")).toEqual(["sad"]);
    expect(having("mouth", "grin")).toEqual([]);
    for (const mood of ["sad", "worried", "ashamed"] as const)
      expect(TIDELOTL_FACES[mood].mouth, mood).not.toMatch(/smi|grin/);
  });

  // A comic sizes a figure by its outline: other frills resized it on five
  // pages of chapter 2's ending, and moved its bubbles (27 Dec 2026).
  it("hold its frills as an everyday face does, so its size stays", () => {
    const frills = ({
      expr: _eyes,
      mouth: _mouth,
      ...outline
    }: (typeof TIDELOTL_FACES)[StoryMood]) => outline;
    const everyday = (["normal", "hurt"] as const).map((mood) =>
      frills(TIDELOTL_FACES[mood]),
    );
    for (const mood of STORY_MOODS)
      expect(everyday, mood).toContainEqual(frills(TIDELOTL_FACES[mood]));
  });
});

describe("Actors shared by several pages", () => {
  const actors: ComicActor[] = [
    { who: "tidefin", pose: "idle", spot: { x: 20, bottom: 0, height: 40 } },
    { who: "you", pose: "sit", spot: { x: 80, bottom: 0, height: 40 } },
  ];
  it("wear a page's faces and change nothing else", () => {
    const worn = wearing(actors, { tidefin: { mood: "ashamed" } });
    expect(worn).toEqual([{ ...actors[0], mood: "ashamed" }, actors[1]]);
    expect(actors[0]).not.toHaveProperty("mood");
  });
});

describe("Cragmuff's", () => {
  const names = CRAGMUFF_CROWNED.pieces("story").map(({ name }) => name);
  it("are on his story page alone, every one a comic can ask for", () => {
    const raid = new Set(
      CRAGMUFF_CROWNED.pieces("raid").map(({ name }) => name),
    );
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
    const raid = new Set(
      CRAGMUFF_CROWNED.pieces("raid").map(({ name }) => name),
    );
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
