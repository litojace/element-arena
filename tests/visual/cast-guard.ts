// A visual run on another cast (cast.ts) must not draw the game's own champions
// unnoticed. The harness's server swaps the registry's lookup for one that
// throws. Loaded by vite.config.ts, so nothing here may import the client.
import type { Plugin } from "vite";

const named = process.env.VISUAL_CAST ?? "";
/**
 * The cast this run asks for instead of the game's own ("": the game's, which
 * "polished" named while it was a demo).
 */
export const VISUAL_CAST = named === "polished" ? "" : named;

const LOOKUP = "asked.has(id) ? (asked.get(id) ?? undefined) : designInUse(id)";
/** The registry, throwing where a run on `cast` would draw the game's champion. */
export function guardedRegistry(source: string, cast: string) {
  if (!source.includes(LOOKUP))
    throw new Error(`cast-guard.ts: registry.ts no longer has "${LOOKUP}"`);
  return source.replace(
    LOOKUP,
    `{
  if (!asked.has(id))
    throw new Error(\`VISUAL_CAST=${cast}, but this page draws the game's \${id}: call showAskedCast(page) (tests/visual/cast.ts)\`);
  return asked.get(id) ?? undefined;
}`,
  );
}
/** Vite's half of the guard. */
export function castGuard(cast: string): Plugin {
  return {
    name: "visual-cast-guard",
    enforce: "pre",
    transform: (code, id) =>
      /champion-redesign\/registry\.ts(\?|$)/.test(id)
        ? guardedRegistry(code, cast)
        : undefined,
  };
}
