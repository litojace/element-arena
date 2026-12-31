// What a model's pictures are made from: the Blender scripts its
// folder uses and the layout's numbers. make.mts writes their hash beside the
// pictures; tests/unit/court-modeled.test.ts fails when any has changed since,
// so a court never ships pictures of an older model.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { hashOf } from "../paint-inputs.mjs";
import type { Model } from "./models";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
/** Where the scripts look for what they import (courtkit.py), in its order. */
const KITS = [
  "scripts/court-blender",
  "scripts/trail-blender",
  "scripts/comic-blender",
];
export const PAINTED_DIR = ROOT + "apps/client/src/courts/painted/";

const pathOf = (folder: string) => `${KITS[0]}/${folder}`;
/** Whether there is a model for this id (models.ts). */
export const isModeled = (id: string) =>
  existsSync(`${ROOT}${pathOf(id.replaceAll("-", "_"))}/court.py`);

/** The scripts of ours a script imports, relative to the repository. */
function imported(file: string): string[] {
  const text = readFileSync(ROOT + file, "utf8");
  const found: string[] = [];
  const add = (module: string) => {
    const path = module.replaceAll(".", "/") + ".py";
    const own = [dirname(file), ...KITS].map((dir) => join(dir, path));
    const at = own.find((f) => existsSync(ROOT + f));
    if (at) found.push(normalize(at));
  };
  for (const [, names] of text.matchAll(/^import (.+)$/gm))
    for (const name of names.split(",")) add(name.trim().split(" ")[0]);
  for (const [, module, names] of text.matchAll(
    /^from \.?([\w.]*) import (.+)$/gm,
  )) {
    if (module) add(module);
    else for (const name of names.split(",")) add(name.trim().split(" ")[0]);
  }
  return found;
}

/** These scripts and every one they import, in turn. */
function reached(from: readonly string[]): string[] {
  const files = new Set(from);
  // A Set hands out what is added while it is walked.
  for (const file of files) imported(file).forEach((f) => files.add(f));
  return [...files].sort();
}

const own = ({ layout: { folder } }: Model, files: readonly string[]) =>
  readdirSync(ROOT + pathOf(folder))
    .filter((f) => files.length === 0 || files.includes(f))
    .filter((f) => f.endsWith(".py"))
    .map((f) => `${pathOf(folder)}/${f}`);

const hashWith = ({ layout }: Model, files: string[]) =>
  createHash("sha256")
    .update(hashOf(files))
    .update(JSON.stringify(layout))
    .digest("hex");

/** Every script a model's pictures are made by. */
export const modelFiles = (model: Model) =>
  reached([
    ...["render.py", "paint_court.py", "cut.py"].map(pathOf),
    ...(model.layout.sides ? [pathOf("sides.py")] : []),
    ...own(model, []),
  ]);
export const modelHash = (model: Model) => hashWith(model, modelFiles(model));
/** What its renders are made from: not what paints over them. */
export const renderHash = (model: Model) =>
  hashWith(model, reached([pathOf("render.py"), ...own(model, ["court.py"])]));

/** The hash each model's pictures were made with. */
export const HASHES = PAINTED_DIR + "modeled.json";
export const madeWith = (): Record<string, string> =>
  existsSync(HASHES) ? JSON.parse(readFileSync(HASHES, "utf8")) : {};
