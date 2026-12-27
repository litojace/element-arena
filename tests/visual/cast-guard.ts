// A visual run on another cast (cast.ts) must not draw the game's own champions
// or bosses unnoticed. The harness's server swaps each registry's fallback for
// one that throws. Loaded by vite.config.ts, so nothing here may import the client.
import type { Plugin } from "vite";

const named = process.env.VISUAL_CAST ?? "";
/**
 * The cast this run asks for instead of the game's own ("": the game's, which
 * "polished" named while it was a demo).
 */
export const VISUAL_CAST = named === "polished" ? "" : named;

/** Where a registry falls back on the game's own drawing, and who it draws. */
const REGISTRIES = {
  "champion-redesign/registry.ts": ": designInUse(id)",
  "boss-redesign/registry.ts": "? bossDesignInUse(id)",
};
export type GuardedRegistry = keyof typeof REGISTRIES;

/** A registry, throwing where a run on `cast` would draw the game's own. */
export function guardedRegistry(
  file: GuardedRegistry,
  source: string,
  cast: string,
) {
  const fallback = REGISTRIES[file];
  if (!source.includes(fallback))
    throw new Error(`cast-guard.ts: ${file} no longer has "${fallback}"`);
  return source.replace(
    fallback,
    `${fallback[0]} (() => {
    throw new Error(\`VISUAL_CAST=${cast}, but this page draws the game's \${id}: call showAskedCast(page) (tests/visual/cast.ts)\`);
  })()`,
  );
}
/** Vite's half of the guard. */
export function castGuard(cast: string): Plugin {
  return {
    name: "visual-cast-guard",
    enforce: "pre",
    transform(code, id) {
      const path = id.split("?")[0];
      for (const file of Object.keys(REGISTRIES) as GuardedRegistry[])
        if (path.endsWith(`/${file}`)) return guardedRegistry(file, code, cast);
      return undefined;
    },
  };
}
