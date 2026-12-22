/**
 * The game's own colours for the store pictures (the App Store screenshots
 * and the header and search art), read from its tokens, never retyped.
 */
import { readFileSync } from "node:fs";

const TOKENS: Record<string, string> = {};
for (const file of [
  "apps/client/src/ui/tokens.css",
  "apps/client/src/themes/poster/tokens.css",
])
  for (const [, name, hex] of readFileSync(file, "utf8").matchAll(
    /--([\w-]+):\s*(#[0-9a-fA-F]{6})\b/g,
  ))
    TOKENS[name] = hex;

/** A colour token's hex (`--name`), or an error naming the missing token. */
export function token(name: string) {
  const hex = TOKENS[name];
  if (!hex) throw new Error(`no colour token --${name}`);
  return hex;
}
