// What the comic's modeled pictures were made from, as made_from.py noted it
// beside them: per place its scripts, their hash and its pictures' names.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { hashOf } from "../paint-inputs.mjs";

export const HERE = "scripts/comic-blender/";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
/** Its name, beside the pictures. */
export const NOTE = "modeled.json";

/** @returns {Record<string, { inputs: string, scripts: string[], pictures: string[] }>} */
export const modeled = () =>
  JSON.parse(
    readFileSync(
      `${ROOT}apps/client/src/story/comic/scenery/painted/${NOTE}`,
      "utf8",
    ),
  );

/** Every modeled picture's name. */
export const modeledPictures = () =>
  Object.values(modeled()).flatMap(({ pictures }) => pictures);

/** The places that have a folder of scripts here. */
export const places = () =>
  readdirSync(ROOT + HERE).filter((name) =>
    existsSync(`${ROOT}${HERE}${name}/pictures.py`),
  );

/** A place's own scripts as they are now. */
export const ownScripts = (place) =>
  readdirSync(`${ROOT}${HERE}${place}`)
    .filter((name) => name.endsWith(".py"))
    .map((name) => `${HERE}${place}/${name}`);

/** The hash over a place's scripts as they are now. */
export const hashNow = (place) => hashOf(modeled()[place].scripts);
