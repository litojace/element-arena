/**
 * The library's things for Blender: each whole piece's places and faces, in cm,
 * and the turns to look from (blender-turns.json):
 *   npx tsx scripts/series/props-3d/write-meshes.mts <things.json> [thing...]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { placedOf } from "./engine/raster";
import { THINGS, thingNamed } from "./library";

const [out, ...asked] = process.argv.slice(2);
if (!out) throw new Error("Say a file for the things");
const turns = JSON.parse(
  readFileSync(new URL("blender-turns.json", import.meta.url), "utf8"),
) as unknown;
const things = Object.fromEntries(
  (asked.length ? asked : Object.keys(THINGS)).map((name) => {
    const { pieces, unit } = thingNamed(name);
    return [
      name,
      pieces
        .filter(({ hides }) => !hides)
        .map((piece) => ({
          name: piece.name,
          cut: Boolean(piece.keeps ?? piece.farWalls),
          points: placedOf(piece).points.map((p) => p.map((v) => v * unit)),
          faces: piece.mesh.faces,
        })),
    ];
  }),
);
writeFileSync(out, JSON.stringify({ turns, things }));
console.log(`${out}: ${Object.keys(things).join(", ")}`);
