// DEMO ONLY: a visual run on another cast (cast.ts) must not draw today's
// champions unnoticed. The harness's server swaps the registry's lookup for one
// that throws. Loaded by vite.config.ts, so nothing here may import the client.
import type { Plugin } from "vite";

/** The cast this run asks for ("": today's champions). */
export const VISUAL_CAST = process.env.VISUAL_CAST ?? "";

const LOOKUP = `export const redesignOf = (id: CharacterId): Redesign | undefined =>
  (active.has(id) ? active.get(id) : adoptedCast()[id]) ?? undefined;`;
/** The registry, throwing where a run on `cast` would draw today's champion. */
export function guardedRegistry(source: string, cast: string) {
  if (!source.includes(LOOKUP))
    throw new Error(`cast-guard.ts: registry.ts no longer has "${LOOKUP}"`);
  return source.replace(
    LOOKUP,
    `export const redesignOf = (id: CharacterId) => {
  const design = active.get(id) ?? undefined;
  if (!design && (globalThis as any).__redesign !== "today")
    throw new Error(\`VISUAL_CAST=${cast}, but this page draws today's \${id}: call showAskedCast(page) (tests/visual/cast.ts)\`);
  return design;
};`,
  );
}
/** That cast's measured crops and frames (scripts/rig-bounds) for the game's. */
export function castBounds(cast: string): Plugin {
  return {
    name: "visual-cast-bounds",
    enforce: "pre",
    resolveId(source, importer) {
      return source === "./rig-bounds.data" && importer
        ? this.resolve(`./rig-bounds.${cast}.data`, importer)
        : undefined;
    },
  };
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
