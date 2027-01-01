// The Python scripts a Blender-made picture comes from, found by following
// their imports (scripts/trail-blender, scripts/welcome-blender,
// scripts/court-blender). A hash over them beside the pictures tells a test
// when one has changed since.
import { existsSync, readFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../", import.meta.url));

/** The scripts one script imports: its own folder's (`from . import paints`)
 *  and those on the path, whichever of `folders` has the module first. */
function imported(file: string, folders: readonly string[]): string[] {
  const text = readFileSync(ROOT + file, "utf8");
  const found = [...text.matchAll(/^\s*import (\w+)/gm)].map((m) => ({
    dot: "",
    path: m[1]!,
  }));
  for (const [, dot = "", module = "", names = ""] of text.matchAll(
    /^\s*from (\.?)([\w.]*) import (.+)$/gm,
  )) {
    const base = module.replaceAll(".", "/");
    if (base) found.push({ dot, path: base });
    for (const name of names.split(","))
      found.push({
        dot,
        path: `${base && base + "/"}${name.trim().split(" ")[0]}`,
      });
  }
  return found.flatMap(({ dot, path }) => {
    const where = dot ? [dirname(file) + "/"] : folders;
    return (
      where
        .flatMap((folder) => [
          `${folder}${path}.py`,
          `${folder}${path}/__init__.py`,
        ])
        .find((f) => existsSync(ROOT + f)) ?? []
    );
  });
}

/** These scripts and every one they import, in turn: all relative to the
 *  repository, sorted. */
export function reachedScripts(
  from: readonly string[],
  folders: readonly string[],
): string[] {
  const files = new Set(from);
  // A Set hands out what is added while it is walked.
  for (const file of files)
    imported(file, folders).forEach((f) =>
      files.add(relative(ROOT, resolve(ROOT, f))),
    );
  return [...files].sort();
}
