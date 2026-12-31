/**
 * The library's things for Blender: each piece's places and faces, in cm, what
 * it is cut by,
 * and the turns to look from (blender-turns.json):
 *   npx tsx scripts/series/props-3d/write-meshes.mts <things.json> [thing...]
 */
import { readFileSync, writeFileSync } from "node:fs";
import type { Spot } from "./engine/mesh";
import { placedOf } from "./engine/raster";
import { THINGS, thingNamed } from "./library";

const [out, ...asked] = process.argv.slice(2);
if (!out) throw new Error("Say a file for the things");
const turns = JSON.parse(
  readFileSync(new URL("blender-turns.json", import.meta.url), "utf8"),
) as unknown;
const inCm = (points: readonly Spot[], unit: number) =>
  points.map((p) => p.map((v) => v * unit));
const things = Object.fromEntries(
  (asked.length ? asked : Object.keys(THINGS)).map((name) => {
    const { pieces, unit, cutBy = [] } = thingNamed(name);
    return [
      name,
      {
        pieces: pieces
          .filter(({ hides }) => !hides)
          .map((piece) => ({
            name: piece.name,
            cut: Boolean(piece.keeps ?? piece.farWalls),
            points: inCm(placedOf(piece).points, unit),
            faces: piece.mesh.faces,
          })),
        cutBy: cutBy.map(({ points, faces }) => ({
          points: inCm(points, unit),
          faces,
        })),
      },
    ];
  }),
);
writeFileSync(out, JSON.stringify({ turns, things }));
console.log(`${out}: ${Object.keys(things).join(", ")}`);
