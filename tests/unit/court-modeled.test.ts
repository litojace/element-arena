import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARENAS } from "@arena/shared";
import { WORLD_ART } from "../../packages/shared/src/world-art";
import { coverOf } from "../../apps/client/src/battle/block-covers";
import { COURT_ART } from "../../apps/client/src/courts/index";
import {
  BLOCK_PAD,
  MODELED_SURROUND_RECT,
} from "../../apps/client/src/court-frame";
import {
  PAINTED_DIR,
  isModeled,
  madeWith,
  modelFiles,
  modelHash,
} from "../../scripts/court-blender/inputs";
import { layoutOf } from "../../scripts/court-blender/layout";
import {
  MODEL_IDS,
  greyOf,
  modelOf,
  partsOf,
} from "../../scripts/court-blender/models";
import type { CourtId } from "../../apps/client/src/arena-courts";

/*
 * Courts modeled in Blender (docs/modeled-courts.md): the committed pictures
 * are the ones their models make today, on the layout the match is played on,
 * seen by the game's own camera.
 */
const MODELED = MODEL_IDS.filter(isModeled);
/** The duel courts among them: what their art is made of is below. */
const COURTS = MODELED.filter((id): id is CourtId => id in COURT_ART);
const KIT = "scripts/court-blender";

it("there are modeled courts, and each has a model of its own", () => {
  expect(MODELED).toContain("sandstorm-canyon");
  expect(Object.keys(madeWith()).sort()).toEqual([...MODELED].sort());
});

describe.each(MODELED)("%s", (id) => {
  it("ships pictures of its model as it is now", () => {
    expect(
      madeWith()[id],
      `run npx tsx ${KIT}/make.mts ${id} and commit ${PAINTED_DIR}`,
    ).toBe(modelHash(modelOf(id)));
  });

  it("never goes through Blender's objects in a set's order, which is random", () => {
    // Joined in that order, a log took another kind on every run and lost its
    // ink outline (Lily Marsh, 1 Jan).
    for (const file of modelFiles(modelOf(id)))
      expect(readFileSync(file, "utf8"), file).not.toMatch(
        /(?:\bin|\blist\(|\btuple\()\s*set\(bpy\b/,
      );
  });

  it("is hashed over the kit, its own scripts and what they share", () => {
    const folder = `${KIT}/${id.replaceAll("-", "_")}`;
    expect(modelFiles(modelOf(id))).toEqual(
      expect.arrayContaining([
        `${KIT}/render.py`,
        `${KIT}/paint_court.py`,
        `${KIT}/cut.py`,
        `${KIT}/game_view.py`,
        `${folder}/court.py`,
        `${folder}/air.py`,
        "scripts/trail-blender/paint.py",
      ]),
    );
  });
});

describe.each(COURTS)("%s's court", (court) => {
  const art = COURT_ART[court];

  it("names only pictures that are there, and leaves none unnamed", () => {
    const shipped = readdirSync(PAINTED_DIR)
      .filter((f) => f.startsWith(`${court}-`) && f.endsWith(".webp"))
      .map((f) => f.replace(/\.webp$/, ""));
    expect([...(art.pictures ?? [])].sort()).toEqual(shipped.sort());
  });

  it("has a picture of each piece of cover, on its solid footprint", () => {
    const file = `${PAINTED_DIR}${court}-cover.json`;
    expect(existsSync(file)).toBe(true);
    const cover = JSON.parse(readFileSync(file, "utf8"));
    // What rises and sinks is the last piece, as the game counts them.
    const { obstacles, shifting } = ARENAS[court];
    expect(cover.map((p: { foot: object }) => p.foot)).toEqual(
      shifting ? [...obstacles, shifting.rect] : obstacles,
    );
    for (const { foot, from } of cover) {
      expect(from.w / from.h).toBeCloseTo(
        (foot.w + BLOCK_PAD * 2) / (foot.h + BLOCK_PAD * 2),
        5,
      );
    }
  });
});

it("a court's parts cover what the game shows of it", () => {
  const { windows } = layoutOf("sandstorm-canyon");
  const [x0, x1, y0, y1] = windows.around;
  const r = MODELED_SURROUND_RECT;
  expect([x0, x1, y0, y1]).toEqual([r.x, r.x + r.w, r.y, r.y + r.h]);
  expect(partsOf(layoutOf("sandstorm-canyon"))).toHaveLength(
    3 + ARENAS["sandstorm-canyon"].obstacles.length,
  );
});

it("only a court with crisp sides renders them and is hashed over their script", () => {
  for (const [court, crisp] of [
    ["sandstorm-canyon", false],
    ["tide-pools", true],
  ] as const) {
    const model = modelOf(court);
    const parts = partsOf(model.layout).map(([part]) => part);
    expect(parts.includes("side-0") && parts.includes("side-1")).toBe(crisp);
    expect(modelFiles(model).includes(`${KIT}/sides.py`)).toBe(crisp);
  }
});

it("Blender's camera and sun are the game's", () => {
  const view = readFileSync(`${KIT}/game_view.py`, "utf8");
  const number = (name: string) =>
    Number(view.match(new RegExp(`^${name} = ([\\d.]+)$`, "m"))?.[1]);
  const [, x, y] = view.match(/^SUN_X, SUN_Y = ([\d.]+), ([\d.]+)$/m)!;
  expect(number("GROUND_Y")).toBe(WORLD_ART.groundY);
  expect([Number(x), Number(y)]).toEqual([WORLD_ART.sun.x, WORLD_ART.sun.y]);
});

it("a duel court, a raid arena and a Spire zone each have an id and a folder", () => {
  expect(new Set(MODEL_IDS).size).toBe(MODEL_IDS.length);
  expect(MODEL_IDS.filter((id) => /^raid-/.test(id))).toHaveLength(7);
  expect(MODEL_IDS.filter((id) => /^spire-zone-\d$/.test(id))).toHaveLength(7);
  for (const id of MODEL_IDS) {
    const { layout } = modelOf(id);
    // isModeled, the hash and render.py look for the model by these.
    expect(layout.folder).toBe(id.replaceAll("-", "_"));
    // Every part is one render.py knows, at a scale of its own.
    for (const [part, scale] of partsOf(layout)) {
      expect(part).toMatch(
        /^(court|dress|around|bare|finds|(cover|shade|lit|side)-\d+)$/,
      );
      expect(scale, part).toBeGreaterThan(0);
    }
  }
  expect(() => modelOf("lagoona")).toThrow(/no such model "lagoona".*lagoon/);
});

it("the grey stand-in is a whole model: what render.py and paint_court.py ask of one", () => {
  const files = modelFiles(greyOf(modelOf("raid-coliseum")));
  expect(files).toEqual(
    expect.arrayContaining([`${KIT}/grey/court.py`, `${KIT}/grey/air.py`]),
  );
});

it("says how high each block stands, for the effects round it", () => {
  for (const id of MODELED) {
    const { cover } = modelOf(id).layout;
    for (const block of cover)
      expect(
        coverOf(id, block, 0).high,
        `${id}: run scripts/block-heights/measure.mts ${id}`,
      ).toBeGreaterThan(0);
  }
});
