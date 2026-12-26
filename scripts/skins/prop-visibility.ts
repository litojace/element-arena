// Audit: which Legendary costume pieces are mostly hidden, by the head or
// the body, in which view (scripts/skins/prop-visibility-measure.ts).
//
//   npx tsx scripts/skins/prop-visibility.ts [out.json] [skins]
//
// skins: ids or collection slugs (all Legendary skins when empty). Prints
// each piece that covers at least MIN_AREA pixels and shows less than
// SHOWN (default 0.5) of itself, worst first.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";
import type { CharacterId } from "@arena/shared";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { creatureSvg } from "../../apps/client/src/creature-design";
import { measurePieces } from "./prop-visibility-measure";

const [, , outFile = "", match = ""] = process.argv;
const SHOWN = Number(process.env.SHOWN ?? 0.5);
const MIN_AREA = Number(process.env.MIN_AREA ?? 150);
// PIECES="[data-prop]": only the marked props, in every skin that has one.
const PIECES = process.env.PIECES ?? ".skin-accessory";
const skins = CHAMPION_SKINS.filter(
  (s) =>
    (s.rarity === "legendary" || PIECES !== ".skin-accessory") &&
    (!match || match.split(",").some((m) => s.id === m || s.collection === m)),
);
const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage();
const pictures = skins.flatMap((s) =>
  (["down", "left", "right", "up"] as const).map((v) => ({
    key: `${s.id} ${v}`,
    svg: creatureSvg(
      s.champion as CharacterId,
      v,
      undefined,
      undefined,
      "normal",
      {
        skin: s.id,
        stage: 1,
      },
    ),
  })),
);
const seen = [];
for (let i = 0; i < pictures.length; i += 30)
  seen.push(
    ...(await measurePieces(
      page,
      pictures
        .slice(i, i + 30)
        .filter(
          (p) => PIECES === ".skin-accessory" || p.svg.includes("data-prop"),
        ),
      PIECES,
    )),
  );
await browser.close();
if (outFile) writeFileSync(outFile, JSON.stringify(seen, null, 1));
const low = seen
  .filter((p) => p.area >= MIN_AREA && p.shown < SHOWN)
  .sort((a, b) => a.shown - b.shown);
for (const p of low)
  console.log(
    `${p.key.padEnd(34)} #${String(p.index).padEnd(2)} ${p.part.padEnd(8)} area ${String(p.area).padStart(5)}  shown ${Math.round(p.shown * 100)}%${p.prop ? "  prop " + p.prop : ""}`,
  );
console.log(
  `${low.length} of ${seen.length} pieces show less than ${SHOWN * 100}%`,
);
