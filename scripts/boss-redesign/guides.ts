// Draw the redesigned bosses as the raid briefing's diagrams show them, and
// save them as the pictures the game loads
// (apps/client/src/boss-redesign/painted/guide/), with the shape that stands in
// for each in a fight that is missing its picture (painted/outline/). Run it after changing a
// drawing or its pose, with the visual harness up on VISUAL_PORT (4291):
//
//   npx tsx scripts/boss-redesign/guides.ts [guide,…]
import { mkdirSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import { openBlank, withPage } from "./browser";
import {
  GUIDES,
  GUIDE_FOLDER,
  GUIDE_NOTED,
  OUTLINE_FOLDER,
  guideHash,
} from "./guide-inputs";

/** No visible loss at the size a diagram shows them. */
const QUALITY = 0.92;

const asked = process.argv[2]?.split(",") ?? GUIDES.map((g) => g.guide);
const wanted = asked.map((name) => {
  const it = GUIDES.find((g) => g.guide === name);
  if (!it)
    throw Error(
      `no guide "${name}": one of ${GUIDES.map((g) => g.guide).join(", ")}`,
    );
  return it;
});

const writeJson = async (file: string, value: object) =>
  writeFileSync(file, await format(JSON.stringify(value), { parser: "json" }));

for (const folder of [GUIDE_NOTED, OUTLINE_FOLDER])
  mkdirSync(folder, { recursive: true });
await withPage({ width: 200, height: 200 }, async (page) => {
  for (const it of wanted) {
    await openBlank(page);
    const { webp, map, outlines } = await page.evaluate(
      async ({ it, quality, from }) => {
        const { paintGuide, traceOutlines } = (await import(
          /* @vite-ignore */ from
        )) as typeof import("./page/guide");
        return {
          ...(await paintGuide(it.boss, it.design, quality)),
          outlines: await traceOutlines(it.boss, it.design),
        };
      },
      {
        it,
        quality: QUALITY,
        from: `/@fs${new URL("./page/guide.ts", import.meta.url).pathname}`,
      },
    );
    const sizes = Object.entries(webp).map(([look, data]) => {
      const bytes = Buffer.from(data, "base64");
      writeFileSync(`${GUIDE_FOLDER}${it.guide}-${look}.webp`, bytes);
      return `${look} ${Math.round(bytes.length / 1024)} KB`;
    });
    await writeJson(`${GUIDE_FOLDER}${it.guide}.json`, map);
    await writeJson(`${OUTLINE_FOLDER}${it.guide}.json`, outlines);
    writeFileSync(`${GUIDE_NOTED}${it.guide}.txt`, guideHash(it) + "\n");
    console.log(
      `${it.guide}: ${sizes.join(", ")}, outline of ${outlines.map((o) => o.points.length / 2).join(" and ")} points`,
    );
  }
});
