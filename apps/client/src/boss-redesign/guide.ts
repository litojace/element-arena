// A redesigned boss in the raid briefing's diagrams: pictures drawn once by
// its battle rig and shipped (../../../../scripts/boss-redesign/guides.ts makes
// them), so the briefing paints nothing. tests/unit/boss-guides.test.ts fails
// when a drawing changed since.
import { bossRedesignOf, type BossDesigns } from "./registry";

export type GuideLook = "calm" | "exposed";
export type GuideSpot = [x: number, y: number];
/** How large each picture is, and where its weak points are on it. */
export type GuideMap = Record<
  GuideLook,
  { width: number; height: number; cores: GuideSpot[] }
>;

const urls = import.meta.glob<string>("./painted/guide/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const maps = import.meta.glob<GuideMap>("./painted/guide/*.json", {
  eager: true,
  import: "default",
});

/** The boss's picture in the design it is drawn in; none for the classic drawing. */
export function redesignGuide(boss: keyof BossDesigns, look: GuideLook) {
  const design = bossRedesignOf(boss);
  if (!design) return undefined;
  const guide = `./painted/guide/${boss}-${design.name}`,
    url = urls[`${guide}-${look}.webp`],
    map = maps[`${guide}.json`]?.[look];
  return url && map ? { url, ...map } : undefined;
}
