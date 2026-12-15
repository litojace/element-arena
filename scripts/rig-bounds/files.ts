// Where the measured rig boxes live, and how they were measured.
import { fileURLToPath } from "node:url";

export const BOUNDS_FILE = fileURLToPath(
  new URL("../../apps/client/src/animation/rig-bounds.json", import.meta.url),
);
/** Each look's fingerprint when it was measured (not loaded by the game). */
export const INPUTS_FILE = fileURLToPath(
  new URL("./rig-bounds.inputs.json", import.meta.url),
);
/** Art units added round each measured extent. */
export const MARGIN = 2;
/**
 * A pixel counts as drawn above this alpha (0–255): every pixel, however
 * faint, so a glow's soft edge isn't cut either.
 */
export const ALPHA = 0;
export const MEASURE_COMMAND =
  "npx playwright test --config scripts/rig-bounds/playwright.config.ts";

export interface RigBoundsFile {
  margin: number;
  alpha: number;
  /** Look key (rig-drawings.ts) → view → part → [x, y, w, h] or null. */
  looks: Record<string, Record<string, Record<string, number[] | null>>>;
}

type Views = RigBoundsFile["looks"][string];
/** The champion's own look a skin's look key belongs to. */
const ownLook = (key: string) => key.split("~")[0];
const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

/**
 * The file keeps a skin's box only where it differs from the champion's own
 * (most skins recolour and keep the outline): this fills the rest back in.
 */
export function expandLooks(looks: RigBoundsFile["looks"]) {
  const out: RigBoundsFile["looks"] = {};
  for (const [key, views] of Object.entries(looks)) {
    const own = looks[ownLook(key)];
    out[key] = Object.fromEntries(
      Object.entries(own).map(([dir, parts]) => [
        dir,
        { ...parts, ...(key === ownLook(key) ? {} : views[dir]) },
      ]),
    );
  }
  return out;
}

/** The other way: each skin keeps only the boxes its own look lacks. */
export function compactLooks(looks: RigBoundsFile["looks"]) {
  const out: RigBoundsFile["looks"] = {};
  for (const [key, views] of Object.entries(looks)) {
    if (key === ownLook(key)) {
      out[key] = views;
      continue;
    }
    const own = looks[ownLook(key)];
    const kept: Views = {};
    for (const [dir, parts] of Object.entries(views))
      for (const [part, b] of Object.entries(parts))
        if (!same(own[dir]?.[part], b)) (kept[dir] ??= {})[part] = b;
    out[key] = kept;
  }
  return out;
}
