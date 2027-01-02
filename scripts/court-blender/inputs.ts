// What a model's pictures are made from: the Blender scripts its
// folder uses and the layout's numbers. make.mts writes their hash beside the
// pictures; tests/unit/court-modeled.test.ts fails when any has changed since,
// so a court never ships pictures of an older model.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { hashOf } from "../paint-inputs.mjs";
import { reachedScripts } from "../python-inputs";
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

/** These scripts and every one they import, in turn. */
const reached = (from: readonly string[]) =>
  reachedScripts(
    from,
    KITS.map((kit) => kit + "/"),
  );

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

/** What renders the clouds of a model that has some (sky_clouds.py). */
const cloudFiles = (model: Model) => {
  const list = own(model, ["clouds.py"]);
  return list.length ? [pathOf("sky_clouds.py"), ...list] : [];
};

/** Every script a model's pictures are made by. */
export const modelFiles = (model: Model) =>
  reached([
    ...["render.py", "paint_court.py", model.layout.cut ?? "cut.py"].map(
      pathOf,
    ),
    ...cloudFiles(model),
    ...(model.layout.sides ? [pathOf("sides.py")] : []),
    ...(model.layout.strips ? [pathOf("raid_strips.py")] : []),
    ...own(model, []),
  ]);
export const modelHash = (model: Model) => hashWith(model, modelFiles(model));
/** What its renders are made from: not what paints over them. */
export const renderHash = (model: Model) =>
  hashWith(model, reached([pathOf("render.py"), ...own(model, ["court.py"])]));
/** What its clouds are made from, or nothing for a model with none. */
export const cloudHash = (model: Model) => {
  const files = cloudFiles(model);
  return files.length ? hashWith(model, reached(files)) : undefined;
};

/** The hash each model's pictures were made with. */
export const HASHES = PAINTED_DIR + "modeled.json";
export const madeWith = (): Record<string, string> =>
  existsSync(HASHES) ? JSON.parse(readFileSync(HASHES, "utf8")) : {};
