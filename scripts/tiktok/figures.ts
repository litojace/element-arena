/**
 * A champion, or a champion in a skin, drawn by the game's own
 * `creatureSvg` (as scripts/skins/contact-sheets.ts draws them): a crisp
 * cut-out at any size, the lines at the game's weight. A skin is shown at
 * its last stage, with the stage pieces it wins (Stage III).
 */
import { writeFileSync } from "node:fs";
import path from "node:path";
import type { CharacterId } from "@arena/shared";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { SKIN_ART } from "../../apps/client/src/skins/skin-art";

/** Who to draw: a champion's own look, or one of its Shop skins, facing
 * the camera (default) or to one side. */
export type Art = {
  champion: string;
  skin?: string;
  facing?: "down" | "left" | "right";
};

/** Writes the figure as an SVG file in `dir` and returns its path. */
export function figureFile(art: Art, dir: string): string {
  // A skin's last stage: a Mythical's Awakening (Stage III, skins/mythic-art.ts),
  // or the pieces another skin wins on the way (stageAccessories).
  const skinArt = art.skin ? SKIN_ART[art.skin] : undefined;
  const stage = skinArt?.mythic || skinArt?.stageAccessories?.length ? 3 : 1;
  const look = art.skin ? { skin: art.skin, stage } : null;
  const svg = creatureSvg(
    art.champion as CharacterId,
    art.facing ?? "down",
    undefined,
    undefined,
    "normal",
    look,
  );
  if (!svg.includes("<svg"))
    throw new Error(
      `tiktok covers: creatureSvg drew nothing for ${art.skin ?? art.champion}`,
    );
  const file = path.join(
    dir,
    `${art.skin ?? art.champion}-${art.facing ?? "down"}.svg`,
  );
  writeFileSync(file, svg);
  return file;
}
