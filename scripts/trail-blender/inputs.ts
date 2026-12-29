// What a modeled trail's pictures are made from: the shared Blender scripts,
// its land's own folder and the layout's numbers. make.mts writes their hash
// beside the pictures; tests/unit/story-trail-modeled.test.ts fails when any
// has changed since, so the trail never ships pictures of an older model.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { hashOf } from "../paint-inputs.mjs";
import { layoutOf } from "./layout";

const HERE = "scripts/trail-blender/";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const PAINTED_DIR = ROOT + "apps/client/src/story/world/trail/painted/";

/** The folder each modeled chapter's land is built in (kinds.py LANDS). */
export const LAND_OF: Readonly<Record<string, string>> = { c1: "vale" };

/** The scripts a chapter is modeled by, relative to the repository. */
export function modelFiles(chapter: string): string[] {
  const land = LAND_OF[chapter];
  if (!land)
    throw new Error(`trail-blender: chapter "${chapter}" has no modeled land`);
  return ["", `${land}/`].flatMap((dir) =>
    readdirSync(ROOT + HERE + dir)
      .filter((f) => f.endsWith(".py"))
      .sort()
      .map((f) => HERE + dir + f),
  );
}

export const modelHash = (chapter: string): string =>
  createHash("sha256")
    .update(hashOf(modelFiles(chapter)))
    .update(JSON.stringify(layoutOf(chapter)))
    .digest("hex");

/** The hash each chapter's pictures were made with. */
export const HASHES = PAINTED_DIR + "modeled.json";
export const madeWith = (): Record<string, string> =>
  JSON.parse(readFileSync(HASHES, "utf8"));
