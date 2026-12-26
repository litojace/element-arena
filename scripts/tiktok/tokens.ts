/**
 * The game's colour tokens, read from its stylesheets, so a cover never
 * carries a hex of its own (CLAUDE.md, design rule 2): Poster's tokens
 * first, then the shared ones (elements, rarities).
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const SHEETS = [
  "apps/client/src/themes/poster/tokens.css",
  "apps/client/src/ui/tokens.css",
];

/** Every `--name: #hex;` declared in the sheets, the first one winning. */
function readTokens(): Map<string, string> {
  const found = new Map<string, string>();
  for (const sheet of SHEETS) {
    const css = readFileSync(path.join(ROOT, sheet), "utf8");
    for (const [, name, hex] of css.matchAll(
      /(--[a-z0-9-]+):\s*(#[0-9a-f]{3,8})\s*;/gi,
    ))
      if (!found.has(name)) found.set(name, hex.toLowerCase());
  }
  return found;
}

const TOKENS = readTokens();

/** A token's colour; throws, naming the token and the sheets, if none has it. */
export function token(name: `--${string}`): string {
  const hex = TOKENS.get(name);
  if (!hex)
    throw new Error(
      `tiktok covers: no colour token ${name} in ${SHEETS.join(", ")}`,
    );
  return hex;
}

/** An element's colour, as the game's --el-<element>. */
export const elementColour = (element: string) =>
  token(`--el-${element.toLowerCase()}`);

/** A Shop rarity's colour, as the game's --r-<rarity> (Mythical is --r-mythic). */
export const rarityColour = (rarity: string) =>
  token(rarity === "mythical" ? "--r-mythic" : `--r-${rarity}`);
