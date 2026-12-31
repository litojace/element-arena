// What a modeled trail's pictures are made from: the Blender scripts its land
// uses, the land's own folder and the layout's numbers. make.mts writes their
// hash beside the pictures; tests/unit/story-trail-modeled.test.ts fails when
// any has changed since, so the trail never ships pictures of an older model.
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { BEFORE } from "../../apps/client/src/story/world/trail/trail-turns";
import { hashOf } from "../paint-inputs.mjs";
import { layoutOf } from "./layout";

const HERE = "scripts/trail-blender/";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
export const PAINTED_DIR = ROOT + "apps/client/src/story/world/trail/painted/";

/** The folder each modeled chapter's land is built in (make.mts passes it on). */
export const LAND_OF: Readonly<Record<string, string>> = {
  c1: "vale",
  c2: "shallows",
  c3: "gardens",
  c4: "heights",
  c5: "promenade",
  c6: "peaks",
  c7: "coilworks",
  finale: "roots",
};

/** The layers that look otherwise until the chapter's place turns
 *  (trail-turns.ts): those its canvas painter gives a `before`. */
const TURNING: Readonly<Record<string, readonly string[]>> = {
  c2: ["ground"],
  c3: ["ground"],
  c5: ["far", "ground"],
  c6: ["ground"],
  finale: ["far", "ground"],
};

/** The scripts that make every land's pictures. */
const MAKERS = ["model.py", "paint.py", "cut.py"];

/** The layers a chapter shows, those from before its turn included. */
export function layersOf(chapter: string): string[] {
  const before = TURNING[chapter] ?? [];
  return ["far", "ground"].flatMap((layer) =>
    before.includes(layer) ? [layer, layer + BEFORE] : [layer],
  );
}

/** The scripts a script imports, relative to this folder: shared ones, its
 *  own land's (`from . import palette`) and another land's
 *  (`from vale.far import land`). */
function imported(file: string): string[] {
  const text = readFileSync(ROOT + HERE + file, "utf8");
  const folder = file.includes("/") ? dirname(file) + "/" : "";
  const found = [...text.matchAll(/^\s*import (\w+)/gm)].map((m) => m[1]);
  for (const [, dot, module, names] of text.matchAll(
    /^\s*from (\.?)([\w.]*) import (.+)$/gm,
  )) {
    const base = (dot ? folder : "") + module.replaceAll(".", "/");
    found.push(base);
    for (const name of names.split(","))
      found.push(`${base.replace(/\/$/, "")}/${name.trim().split(" ")[0]}`);
  }
  return found.map((f) => f + ".py").filter((f) => existsSync(ROOT + HERE + f));
}

/** These scripts and every one they import, in turn. */
function reached(from: readonly string[]): string[] {
  const files = new Set(from);
  // A Set hands out what is added while it is walked.
  for (const file of files) imported(file).forEach((f) => files.add(f));
  return [...files].sort();
}

/** The scripts a chapter is modeled by, relative to the repository: its own
 *  land's and the others they reach. A script only another land uses
 *  doesn't make this one's pictures old. */
export function modelFiles(chapter: string): string[] {
  const land = LAND_OF[chapter];
  if (!land)
    throw new Error(`trail-blender: chapter "${chapter}" has no modeled land`);
  const own = readdirSync(ROOT + HERE + land)
    .filter((f) => f.endsWith(".py"))
    .map((f) => `${land}/${f}`);
  return reached([...MAKERS, ...own]).map((f) => HERE + f);
}

const hashWith = (chapter: string, files: string[]): string =>
  createHash("sha256")
    .update(hashOf(files))
    .update(JSON.stringify(layoutOf(chapter)))
    .digest("hex");

export const modelHash = (chapter: string): string =>
  hashWith(chapter, modelFiles(chapter));

/** What the render of one of a chapter's layers ("far", "ground") is made
 *  from: neither the other layer's scripts nor what paints over it. */
export const renderHash = (chapter: string, layer: string): string =>
  hashWith(
    chapter,
    reached(["model.py", `${LAND_OF[chapter]}/${layer}.py`]).map(
      (f) => HERE + f,
    ),
  );

/** The hash each chapter's pictures were made with. */
export const HASHES = PAINTED_DIR + "modeled.json";
export const madeWith = (): Record<string, string> =>
  JSON.parse(readFileSync(HASHES, "utf8"));
