// What the welcome deck's pictures are made from (docs/welcome-deck.md): the
// Blender scripts here, those of the story's kits they use, and the layout.
// tests/unit/welcome-deck.test.ts fails when any changed since.
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { hashOf } from "../paint-inputs.mjs";
import { reachedScripts } from "../python-inputs";
import { deckLayout } from "./layout";

const HERE = "scripts/welcome-blender/";
/** Where its scripts look for a module, in this order (comickit.py). */
const FOLDERS = [HERE, "scripts/comic-blender/", "scripts/trail-blender/"];

export const DECK_DIR = fileURLToPath(
  new URL("../../apps/client/src/welcome-deck/", import.meta.url),
);
export const PAINTED_DIR = DECK_DIR + "painted/";

export const inputsHash = () =>
  createHash("sha256")
    .update(
      hashOf(
        reachedScripts([`${HERE}render.py`, `${HERE}paint_deck.py`], FOLDERS),
      ),
    )
    .update(JSON.stringify(deckLayout()))
    .digest("hex");
