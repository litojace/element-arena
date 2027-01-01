/** Writes the welcome ship's layout where ship_scene.py reads it. */
import { writeFileSync } from "node:fs";
import { deckLayout } from "../../welcome-blender/layout";

const work = process.argv[2];
if (!work) throw new Error("usage: ship-layout.mts <work folder>");
writeFileSync(`${work}/layout.json`, JSON.stringify(deckLayout(), null, 2));
