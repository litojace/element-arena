import { existsSync, readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ARENAS } from "@arena/shared";
import { WORLD_ART } from "../../packages/shared/src/world-art";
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
import { layoutOf, partsOf } from "../../scripts/court-blender/layout";

/*
 * Courts modeled in Blender (docs/modeled-courts.md): the committed pictures
 * are the ones their models make today, on the layout the match is played on,
 * seen by the game's own camera.
 */
const MODELED = Object.keys(ARENAS).filter(isModeled);
const KIT = "scripts/court-blender";

it("there are modeled courts, and each has a model of its own", () => {
  expect(MODELED).toContain("sandstorm-canyon");
  expect(Object.keys(madeWith()).sort()).toEqual([...MODELED].sort());
});

describe.each(MODELED)("%s", (court) => {
  const art = COURT_ART[court];

  it("ships pictures of its model as it is now", () => {
    expect(
      madeWith()[court],
      `run npx tsx ${KIT}/make.mts ${court} and commit ${PAINTED_DIR}`,
    ).toBe(modelHash(court));
  });

  it("is hashed over the kit, its own scripts and what they share", () => {
    const folder = `${KIT}/${court.replaceAll("-", "_")}`;
    expect(modelFiles(court)).toEqual(
      expect.arrayContaining([
        `${KIT}/render.py`,
        `${KIT}/paint_court.py`,
        `${KIT}/cut.py`,
        `${KIT}/game_view.py`,
        `${KIT}/rock.py`,
        `${folder}/court.py`,
        `${folder}/air.py`,
        "scripts/trail-blender/paint.py",
      ]),
    );
  });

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
    expect(cover.map((p: { foot: object }) => p.foot)).toEqual(
      ARENAS[court].obstacles,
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
  expect(partsOf("sandstorm-canyon")).toHaveLength(
    3 + ARENAS["sandstorm-canyon"].obstacles.length,
  );
});

it("Blender's camera and sun are the game's", () => {
  const view = readFileSync(`${KIT}/game_view.py`, "utf8");
  const number = (name: string) =>
    Number(view.match(new RegExp(`^${name} = ([\\d.]+)$`, "m"))?.[1]);
  const [, x, y] = view.match(/^SUN_X, SUN_Y = ([\d.]+), ([\d.]+)$/m)!;
  expect(number("GROUND_Y")).toBe(WORLD_ART.groundY);
  expect([Number(x), Number(y)]).toEqual([WORLD_ART.sun.x, WORLD_ART.sun.y]);
});
