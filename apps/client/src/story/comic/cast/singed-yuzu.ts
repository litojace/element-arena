/**
 * Sunbara's yuzu after a prism lance went by (ComicActor.singed): a stripe
 * burned across it, dark in the middle and brown at its edges. Drawn into
 * the rig's own art right over the fruit, from the fruit's own size, so it
 * moves with it and fits however the yuzu is drawn.
 */
import type { CharacterId } from "@arena/shared";
import { rigAssets, type RigAsset } from "../../../animation/assets";
import { redrawnAssets } from "./redrawn-assets";

/** After a texture's key: the part with its yuzu singed. */
const SINGED = "~singed";
/** The fruit: the round thing filled with the yuzu's own gradient. */
const YUZU =
  /<ellipse\b(?=[^>]*url\(#[^)]*-yuzu\))[^>]*?cx="([\d.]+)" cy="([\d.]+)" rx="([\d.]+)" ry="([\d.]+)"[^>]*\/>/g;

/** Across the fruit from its lower left to its upper right, round as it is. */
function stripe(cx: number, cy: number, rx: number, ry: number) {
  const band = (half: number, colour: string, opacity: number) => {
    // Its ends lie on the peel; between them it bows with the fruit.
    const at = (deg: number) => {
      const a = (deg * Math.PI) / 180;
      return `${(cx + Math.cos(a) * rx * 0.95).toFixed(2)} ${(cy + Math.sin(a) * ry * 0.95).toFixed(2)}`;
    };
    const bow = (by: number) =>
      `${(cx + rx * 0.16 + by * 0.5).toFixed(2)} ${(cy + ry * 0.2 + by).toFixed(2)}`;
    return `<path d="M${at(168 - half)}Q${bow(half * 0.16)} ${at(-22 + half)}L${at(-22 - half)}Q${bow(-half * 0.16)} ${at(168 + half)}Z" fill="${colour}" stroke="none" opacity="${opacity}"/>`;
  };
  return (
    band(17, "#a8622a", 0.55) +
    band(11, "#6b3a1c", 0.85) +
    band(5, "#2f1a10", 0.9)
  );
}

/** The champion's own look, its yuzu singed: every facing's textures. */
export const singedAssets = (champion: CharacterId): RigAsset[] =>
  redrawnAssets(
    rigAssets(champion),
    SINGED,
    (svg) =>
      svg.replace(YUZU, (fruit, ...size: string[]) => {
        const [cx, cy, rx, ry] = size.slice(0, 4).map(Number);
        return fruit + stripe(cx, cy, rx, ry);
      }),
    `singed-yuzu: ${champion} carries no yuzu`,
  );
