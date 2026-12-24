// Draw the redesigned bosses as the raid briefing's diagrams show them, and
// save them as the pictures the game loads
// (apps/client/src/boss-redesign/painted/guide/). Run it after changing a
// drawing or its pose, with the visual harness up on VISUAL_PORT (4291):
//
//   npx tsx scripts/boss-redesign/guides.ts [guide,…]
import { mkdirSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import { openBlank, withPage } from "./browser";
import { GUIDES, GUIDE_FOLDER, GUIDE_NOTED, guideHash } from "./guide-inputs";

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

mkdirSync(GUIDE_NOTED, { recursive: true });
await withPage({ width: 200, height: 200 }, async (page) => {
  for (const it of wanted) {
    await openBlank(page);
    const { webp, map } = await page.evaluate(
      async ({ it, quality, from }) => {
        const { paintGuide } = await import(/* @vite-ignore */ from);
        return paintGuide(it.boss, it.design, quality) as ReturnType<
          typeof import("./page/guide").paintGuide
        >;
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
    writeFileSync(
      `${GUIDE_FOLDER}${it.guide}.json`,
      await format(JSON.stringify(map), { parser: "json" }),
    );
    writeFileSync(`${GUIDE_NOTED}${it.guide}.txt`, guideHash(it) + "\n");
    console.log(`${it.guide}: ${sizes.join(", ")}`);
  }
});
