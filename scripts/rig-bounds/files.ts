// Where the measured rig boxes live, and how they were measured.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { VISUAL_CAST } from "../../tests/visual/cast-guard";

/**
 * DEMO ONLY: a cast that isn't the game's yet (VISUAL_CAST=polished) keeps
 * its boxes in files of its own beside the game's, which its visual run reads
 * in their place (tests/visual/cast-guard.ts).
 */
const CAST = VISUAL_CAST && `.${VISUAL_CAST}`;

/**
 * The game reads the boxes from this module, made by measure.spec.ts: the
 * data as one JSON string (a module, not a .json file, so every loader
 * takes it: Node's needs an import attribute for JSON).
 */
export const BOUNDS_FILE = fileURLToPath(
  new URL(
    `../../apps/client/src/animation/rig-bounds${CAST}.data.ts`,
    import.meta.url,
  ),
);
/** Each look's fingerprint when it was measured (not loaded by the game). */
export const INPUTS_FILE = fileURLToPath(
  new URL(`./rig-bounds${CAST}.inputs.json`, import.meta.url),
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

const HEAD = `// Made by scripts/rig-bounds (docs/rig-bounds.md). Don't edit: change the
// art and measure again.
import type { RigBoundsData } from "./rig-bounds";
export const RIG_BOUNDS: RigBoundsData = JSON.parse(
  '`;
const TAIL = `',
);
`;
/** The measured boxes as the module holds them. */
export function readBounds(): RigBoundsFile {
  const text = readFileSync(BOUNDS_FILE, "utf8");
  if (!text.startsWith(HEAD) || !text.endsWith(TAIL))
    throw new Error(`${BOUNDS_FILE} isn't as measure.spec.ts writes it`);
  return JSON.parse(text.slice(HEAD.length, -TAIL.length));
}
/** Save the measured boxes as the module the game reads. */
export function writeBounds(bounds: RigBoundsFile) {
  const json = JSON.stringify(bounds);
  if (/['\\\n]/.test(json))
    throw new Error("rig bounds hold a quote, backslash or line break");
  writeFileSync(BOUNDS_FILE, HEAD + json + TAIL);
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
