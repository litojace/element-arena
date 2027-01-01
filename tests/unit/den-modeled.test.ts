import { readFileSync, readdirSync } from "node:fs";
import dojo from "../../apps/client/src/lobby-dens/modeled/dojo.json";
import { describe, expect, it } from "vitest";
import { DEN_BOUNDS } from "../../apps/client/src/lobby-dens/camera";
import {
  MODELED,
  PAINTED_DIR,
  madeWith,
  modelFiles,
  modelHash,
  placesOf,
} from "../../scripts/den-blender/inputs";

// Dens modeled and lit in Blender, their pictures shipped as painted ones are
// (docs/lobby-dens.md, "Dens modeled in Blender").
describe("the dens modeled in Blender", () => {
  it("follows their scripts to the kits' and the shared places", () => {
    expect(MODELED).toContain("club");
    const files = modelFiles("club");
    for (const file of [
      "scripts/den-blender/room.py",
      "scripts/den-blender/club/shell.py",
      "scripts/trail-blender/paint.py",
      "apps/client/src/lobby-dens/modeled/club.json",
    ])
      expect(files).toContain(file);
  });

  it.each(MODELED)("%s: its pictures are of the model as it is now", (den) => {
    expect(
      madeWith()[den],
      `scripts/den-blender or its kits changed: run \`npx tsx scripts/den-blender/make.mts ${den}\`, then the den painter, and commit lobby-dens/painted/`,
    ).toBe(modelHash(den));
  });

  it.each(MODELED)(
    "%s: its still pictures cover all a stage can show",
    (den) => {
      const { ceiling, wall, floor } = placesOf(den);
      for (const band of [ceiling!, wall!, floor!]) {
        expect(band.x).toBe(DEN_BOUNDS.x0);
        expect(band.x + band.w).toBe(DEN_BOUNDS.x1);
      }
      expect(ceiling!.y).toBe(DEN_BOUNDS.y0);
      expect(ceiling!.y + ceiling!.h).toBeGreaterThanOrEqual(wall!.y);
      expect(wall!.y + wall!.h).toBeGreaterThanOrEqual(floor!.y);
      expect(floor!.y + floor!.h).toBe(DEN_BOUNDS.y1);
    },
  );

  // The brush's wander bends walls, lockers and tiles (owner, 31 Dec: "nét …
  // bị cong cong quằng quện"). The Clubhouse was approved with it.
  it.each(MODELED.filter((den) => den !== "club"))(
    "%s: its lines are as straight as the model's",
    (den) => {
      const air = readFileSync(`scripts/den-blender/${den}/air.py`, "utf8");
      expect(air, `${den}/air.py: ROOM needs wander=0.0`).toMatch(
        /\bwander=0\.0\b/,
      );
    },
  );

  // The owner, 31 Dec: "bức tranh treo ở võ đường … chưa nằm giữa".
  it("dojo: the alcove, its scroll and the lanterns stand about the room's axis", () => {
    const { mat, scroll, alcove, lanterns, bays } = dojo;
    const middle = (pair: readonly number[]) => (pair[0]! + pair[1]!) / 2;
    expect(mat.x).toBe(800);
    expect(scroll.x).toBe(mat.x);
    expect(middle([alcove.x0, alcove.x1])).toBe(mat.x);
    expect(middle([bays[3]!, bays[4]!]), "the alcove's posts").toBe(mat.x);
    expect(middle([lanterns[0]!, lanterns[3]!])).toBe(mat.x);
    expect(middle([lanterns[1]!, lanterns[2]!])).toBe(mat.x);
  });

  it.each(MODELED)("%s: every place shows a picture of its shape", (den) => {
    const files = readdirSync(PAINTED_DIR + den);
    const markup = readFileSync(`${PAINTED_DIR}${den}.ts`, "utf8");
    for (const [name, place] of Object.entries(placesOf(den))) {
      // "flag" stands for a picture in each color: flag-red, flag-gold.
      const shown = files.filter((f) =>
        new RegExp(`^den-${den}-${name}(-\\w+)?\\.webp$`).test(f),
      );
      expect(shown.length, `${den}: no picture for ${name}`).toBeGreaterThan(0);
      for (const file of shown) {
        const { width, height } = webpSize(`${PAINTED_DIR}${den}/${file}`);
        expect(
          Math.abs(width / height / (place.w / place.h) - 1),
          `${file}: ${width}x${height} in a box of ${place.w}x${place.h}`,
        ).toBeLessThan(0.02);
        expect(markup).toContain(
          `{{${file.slice(`den-${den}-`.length, -".webp".length)}}}`,
        );
      }
    }
  });
});

/** A WebP's size from its header (VP8X, or a plain VP8 or VP8L). */
function webpSize(file: string) {
  const b = readFileSync(file);
  const kind = b.toString("latin1", 12, 16);
  if (kind === "VP8X")
    return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
  if (kind === "VP8 ")
    return {
      width: b.readUInt16LE(26) & 0x3fff,
      height: b.readUInt16LE(28) & 0x3fff,
    };
  const bits = b.readUInt32LE(21);
  return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
}
