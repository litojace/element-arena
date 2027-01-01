import { readFileSync, readdirSync } from "node:fs";
import beach from "../../apps/client/src/lobby-dens/modeled/beach.json";
import cabin from "../../apps/client/src/lobby-dens/modeled/cabin.json";
import club from "../../apps/client/src/lobby-dens/modeled/club.json";
import dojo from "../../apps/client/src/lobby-dens/modeled/dojo.json";
import locker from "../../apps/client/src/lobby-dens/modeled/locker.json";
import roof from "../../apps/client/src/lobby-dens/modeled/roof.json";
import space from "../../apps/client/src/lobby-dens/modeled/space.json";
import tree from "../../apps/client/src/lobby-dens/modeled/tree.json";
import { describe, expect, it } from "vitest";
import { DEN_BOUNDS } from "../../apps/client/src/lobby-dens/camera";
import { DEN_FLOOR } from "../../apps/client/src/lobby-dens/floors";
import { DEN_IDS, type DenId } from "../../packages/shared/src/lobby-dens";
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
  it("are all of them", () => {
    expect([...MODELED].sort()).toEqual([...DEN_IDS].sort());
  });

  it("follows their scripts to the kits' and the shared places", () => {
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
      const { ceiling, sky, wall, floor } = placesOf(den);
      const top = ceiling ?? sky; // the Rooftop has the sky over it
      for (const band of [top!, wall!, floor!]) {
        expect(band.x).toBe(DEN_BOUNDS.x0);
        expect(band.x + band.w).toBe(DEN_BOUNDS.x1);
      }
      expect(top!.y).toBe(DEN_BOUNDS.y0);
      expect(top!.y + top!.h).toBeGreaterThanOrEqual(wall!.y);
      expect(wall!.y + wall!.h).toBeGreaterThanOrEqual(floor!.y);
      expect(floor!.y + floor!.h).toBe(DEN_BOUNDS.y1);
    },
  );

  // The brush's wander bends walls, lockers and tiles. The owner, 31 Dec: "từ
  // giờ làm DEN thẳng hết nha".
  it.each(MODELED)("%s: its lines are as straight as the model's", (den) => {
    const air = readFileSync(`scripts/den-blender/${den}/air.py`, "utf8");
    expect(air, `${den}/air.py: ROOM needs wander=0.0`).toMatch(
      /\bwander=0\.0\b/,
    );
  });

  // The owner, 31 Dec: "bức tranh treo ở võ đường … chưa nằm giữa".
  const AXIS = 800;
  const UNDERFOOT: Record<DenId, { x: number; y: number }> = {
    club: club.rug,
    locker: locker.mat,
    tree: tree.rug,
    dojo: dojo.mat,
    beach: beach.mat,
    cabin: cabin.rug,
    roof: roof.rug,
    space: space.rug,
  };
  it.each(DEN_IDS)("%s: the party stands on a rug about the axis", (den) => {
    expect(UNDERFOOT[den].x).toBe(AXIS);
  });

  // The Beach Hut's and the Rooftop's cameras kept aiming at the old rugs'
  // middles: the party stood 4 px too far back.
  it.each(DEN_IDS)("%s: the camera aims at its rug's middle", (den) => {
    const { x, y } = UNDERFOOT[den];
    expect(DEN_FLOOR[den]).toEqual({ x, y });
  });

  it("what hangs or stands over the party is on that axis too", () => {
    expect(tree.drawing.x).toBe(AXIS);
    expect(roof.spire.x).toBe(AXIS);
    expect(space.crest.x).toBe(AXIS);
    expect((cabin.line.x0 + cabin.line.x1) / 2).toBe(AXIS);
    expect((cabin.mittens[0]! + cabin.mittens.at(-1)!) / 2).toBe(AXIS);
  });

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
    const places = placesOf(den);
    for (const [name, place] of Object.entries(places)) {
      // "flag" stands for a picture in each color: flag-red, flag-gold. A
      // picture with a place of its own (robot-arm) is not the robot's.
      const shown = files.filter((f) => {
        const own = f.slice(`den-${den}-`.length, -".webp".length);
        return (
          own === name ||
          (!(own in places) && new RegExp(`^${name}-\\w+$`).test(own))
        );
      });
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
