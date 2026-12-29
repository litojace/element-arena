/**
 * Reference pictures for the paintings (docs/pictures-2-0-paintings.md): what
 * ChatGPT is shown so a painting has the creature players see, not a guess.
 * Each is drawn by the game's own painters, from the front, the side and the
 * back.
 *
 *   npx tsx scripts/loading-art/references.ts            # all of them
 *   npx tsx scripts/loading-art/references.ts skins      # or: welcome
 *   npx tsx scripts/loading-art/references.ts skins tidefin-hon-viet ...
 *
 * - skins: every Legendary and Mythical skin the scenes in
 *   apps/client/src/loading-art.ts use, to docs/loading-art-references/.
 * - welcome: the champions in the title and sign-up pictures, in the look
 *   they start with, to the same folder.
 */
import { mkdirSync, readFileSync } from "node:fs";
import type { CharacterId } from "@arena/shared";
import type { Facing } from "../../apps/client/src/animation/controller";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { withPage } from "../boss-redesign/browser";

const SKINS_OUT = "docs/loading-art-references";
/** Clear of the art's crests, wings and halos (art units). */
const FRAME = "-8 -38 216 224";
/** Who is in public/assets/welcome's pictures. */
const WELCOME: CharacterId[] = [
  "terradon",
  "pyranda",
  "shadopus",
  "voltkit",
  "tidefin",
  "mossloth",
];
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
function view(champion: CharacterId, skin: string | undefined, dir: Facing) {
  const own = `${dir}-`;
  const look = skin ? { skin } : undefined;
  return creatureSvg(champion, dir, undefined, FRAME, "normal", look)
    .replace(/\bid="/g, `id="${own}`)
    .replace(/url\(#/g, `url(#${own}`)
    .replace(/href="#/g, `href="#${own}`)
    .replace(/<ellipse class="fighter-shadow"[^>]*>/, "");
}

/** Each look (no skin: the one the champion starts with) in its three views. */
async function drawLooks(looks: [champion: CharacterId, skin?: string][]) {
  mkdirSync(SKINS_OUT, { recursive: true });
  await withPage({ width: 1920, height: 664 }, async (page) => {
    for (const [champion, skin] of looks) {
      const out = `${SKINS_OUT}/${skin ?? champion}.png`;
      await page.setContent(
        `<style>body{margin:0;display:flex;background:${PAPER}}svg{width:640px;height:664px;display:block}</style>${VIEWS.map((dir) => view(champion, skin, dir)).join("")}`,
      );
      await page.screenshot({ path: out });
      console.log(out);
    }
  });
}

const [only, ...names] = process.argv.slice(2);
if (!only || only === "skins")
  await drawLooks(
    sceneSkins()
      .filter(([skin]) => !names.length || names.includes(skin))
      .map(([skin, champion]) => [champion, skin]),
  );
if (!only || only === "welcome")
  await drawLooks(WELCOME.map((champion) => [champion]));
