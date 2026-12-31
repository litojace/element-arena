/**
 * Every tile the game shows, by its picture's name: a skill's id, or
 * "rite-<id>" for a raid's rite, "blessing-<id>" for one of the Spire's and
 * "attack-<id>" for a raid boss's attack. The painter (paint.mts) draws them, and
 * tests/unit/skill-tiles.test.ts checks that the painted ones are of the
 * drawings, and of the effects they call, as they are now.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { CHARACTERS } from "../../packages/shared/src/index";
import type { RaidRite } from "../../packages/shared/src/raid";
import {
  RAID_RITE_THINGS,
  raidRiteTile,
} from "../../apps/client/src/skill-things/raid-rites";
import { BOSS_ATTACK_THINGS } from "../../apps/client/src/skill-things/boss-attacks";
import { BLESSING_THINGS } from "../../apps/client/src/skill-things/blessings";
import { RARE_THINGS } from "../../apps/client/src/skill-things/blessing-rares";
import { skillTile, tile } from "../../apps/client/src/skill-things/tile";

export const PAINTED = new URL(
  "../../apps/client/src/skill-things/painted/",
  import.meta.url,
).pathname;

const CLIENT = new URL("../../apps/client/", import.meta.url);
/** A drawing with the fight's own painted pictures put in where it names them. */
const withPictures = (svg: string) =>
  svg.replace(
    /href="(src\/[^"]+\.webp)"/g,
    (_, file: string) =>
      `href="data:image/webp;base64,${readFileSync(new URL(file, CLIENT), "base64")}"`,
  );

export function tiles() {
  const all = new Map<string, string>();
  for (const { basic, skills } of Object.values(CHARACTERS))
    for (const { id, name } of [basic, ...skills]) {
      const svg = skillTile(name);
      if (!svg)
        throw new Error(`skill-tiles: "${name}" (${id}) has no drawing`);
      if (all.has(id)) throw new Error(`skill-tiles: two skills are "${id}"`);
      all.set(id, withPictures(svg));
    }
  for (const id of Object.keys(RAID_RITE_THINGS) as RaidRite[])
    all.set(`rite-${id}`, raidRiteTile(id));
  for (const [id, thing] of Object.entries({
    ...BLESSING_THINGS,
    ...RARE_THINGS,
  }))
    all.set(`blessing-${id}`, tile(`blessing-${id}`, thing));
  for (const [id, thing] of Object.entries(BOSS_ATTACK_THINGS))
    all.set(`attack-${id}`, tile(`attack-${id}`, thing));
  return all;
}
/** What a drawing is, in few letters: a picture is painted again when it changes. */
export const printOf = (svg: string) =>
  createHash("sha256").update(svg).digest("hex").slice(0, 16);
