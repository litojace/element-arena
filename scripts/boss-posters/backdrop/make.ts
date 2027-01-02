/**
 * Renders and paints the arenas behind the raid bosses' posters, from the
 * arenas' own Blender models (docs/raid-boss-splash.md):
 *
 *   PYTHON=<python with bpy> npx tsx scripts/boss-posters/backdrop/make.ts \
 *     <work folder> <cuts folder> <boss> [<picture> ...]
 *
 * Leaves behind-<boss>-<picture>.* in the cuts folder, where paint.ts reads
 * them. QUICK=1 takes a small coarse first look; PAINT=1 only paints again.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import type { PictureName } from "../page/poster";
import { writeView } from "./views";

const [work, cuts, boss, ...asked] = process.argv.slice(2);
if (!boss) throw Error("Usage: make.ts <work> <cuts> <boss> [<picture> ...]");
const names = (
    asked.length ? asked : ["hero", "lower", "portrait", "thumb"]
  ) as PictureName[],
  /** A thumbnail is painted far larger than it is shown, or its pen would be all it has. */
  scaleOf = (name: PictureName) => (name === "thumb" ? 4 : 1.5),
  python = (script: string, ...args: string[]) =>
    execFileSync(
      process.env.PYTHON ?? "python3",
      [new URL(script, import.meta.url).pathname, ...args],
      { stdio: "inherit" },
    );
mkdirSync(work, { recursive: true });
for (const name of names) {
  const stem = `${boss}-${name}`;
  writeView(work, boss, name);
  if (!process.env.PAINT)
    python(
      "behind.py",
      work,
      stem,
      ...(process.env.QUICK
        ? ["--quick", "--scale", "0.5", "--samples", "16"]
        : ["--scale", String(scaleOf(name))]),
    );
  python("paint_behind.py", work, stem, cuts);
}
