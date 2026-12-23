/**
 * Reference pictures for the paintings (docs/pictures-2-0-paintings.md): what
 * ChatGPT is shown so a painting has the creature players see, not a guess.
 * Each is drawn by the game's own painters, from the front, the side and the
 * back.
 *
 *   npx tsx scripts/loading-art/references.ts            # all of them
 *   npx tsx scripts/loading-art/references.ts skins      # or: bosses
 *
 * - skins: every Legendary and Mythical skin the scenes in
 *   apps/client/src/loading-art.ts use, to docs/loading-art-references/.
 * - bosses: the seven raid bosses, calm, to docs/raid-splash-references/.
 *   They need the visual harness served:
 *   VISUAL_PORT=4291 npx vite --config tests/visual/vite.config.ts
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import type { CharacterId } from "@arena/shared";
import {
  RAID_BOSS_ORDER,
  type RaidBossId,
} from "../../packages/shared/src/raid-roster";
import type { Facing } from "../../apps/client/src/animation/controller";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { withPage } from "../boss-redesign/browser";

const SKINS_OUT = "docs/loading-art-references";
const BOSSES_OUT = "docs/raid-splash-references";
/** Clear of the art's crests, wings and halos (art units). */
const FRAME = "-8 -38 216 224";
const VIEWS: Facing[] = ["down", "left", "up"];
/** Plain and pale, so ChatGPT takes nothing of it for the creature. */
const PAPER = "#e9edf0";

/** Each skin the scenes use, and who wears it (read from the scenes' source,
 * which only Vite can run). */
function sceneSkins(): [skin: string, champion: CharacterId][] {
  const source = readFileSync("apps/client/src/loading-art.ts", "utf8");
  const pairs = source.matchAll(/champion: "([a-z]+)", skin: "([a-z0-9-]+)"/g);
  const skins = new Map<string, CharacterId>();
  for (const [, champion, skin] of pairs)
    skins.set(skin, champion as CharacterId);
  if (!skins.size) throw new Error("references.ts: no skins in loading-art.ts");
  return [...skins];
}

/** One view, its gradient ids its own: the views share a page. */
function view(champion: CharacterId, skin: string, dir: Facing) {
  const own = `${dir}-`;
  return creatureSvg(champion, dir, undefined, FRAME, "normal", { skin })
    .replace(/\bid="/g, `id="${own}`)
    .replace(/url\(#/g, `url(#${own}`)
    .replace(/href="#/g, `href="#${own}`)
    .replace(/<ellipse class="fighter-shadow"[^>]*>/, "");
}

async function drawSkins() {
  mkdirSync(SKINS_OUT, { recursive: true });
  await withPage({ width: 1920, height: 664 }, async (page) => {
    for (const [skin, champion] of sceneSkins()) {
      await page.setContent(
        `<style>body{margin:0;display:flex;background:${PAPER}}svg{width:640px;height:664px;display:block}</style>${VIEWS.map((dir) => view(champion, skin, dir)).join("")}`,
      );
      await page.screenshot({ path: `${SKINS_OUT}/${skin}.png` });
      console.log(`${SKINS_OUT}/${skin}.png`);
    }
  });
}

/** How wide a cell each needs (the battle's pixels), wings and gills in. */
const SPAN: Partial<Record<RaidBossId, number>> = {
  emberwing: 380,
  tidewyrm: 360,
  somnara: 290,
  "storm-twins": 340,
};
/** From the front, ¾, the side and the back, in the 2.0 design ("a"). */
function drawBosses() {
  mkdirSync(BOSSES_OUT, { recursive: true });
  for (const boss of RAID_BOSS_ORDER) {
    const out = `${BOSSES_OUT}/${boss}.png`;
    // The twins get a row each.
    const shown = boss === "storm-twins" ? `${boss}:0,${boss}:1` : boss;
    const span = SPAN[boss] ?? 270;
    const zoom = String(510 / span);
    const args = [out, shown, zoom, "0,45,90,180", "a", String(span)];
    execFileSync("npx", ["tsx", "scripts/boss-redesign/stand.ts", ...args]);
    console.log(out);
  }
}

const only = process.argv[2];
if (only !== "bosses") await drawSkins();
if (only !== "skins") drawBosses();
