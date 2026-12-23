// Paint the redesign's pages and save them as the pictures the game loads
// (apps/client/src/boss-redesign/painted/). Run it after changing a drawing,
// with the visual harness up on VISUAL_PORT (4291):
//
//   npx tsx scripts/boss-redesign/pictures.ts [page,…]
import { mkdirSync, writeFileSync } from "node:fs";
import { format } from "prettier";
import { openBlank, withPage } from "./browser";
import { NOTED, PAINTED, SHIPPED, inputsHash } from "./picture-inputs";

/** No visible loss on a page's lines at three times its size. */
const QUALITY = 0.92;

const asked = process.argv[2]?.split(",") ?? SHIPPED.map((s) => s.page);
const wanted = asked.map((page) => {
  const it = SHIPPED.find((s) => s.page === page);
  if (!it)
    throw Error(
      `no page "${page}": one of ${SHIPPED.map((s) => s.page).join(", ")}`,
    );
  return it;
});

mkdirSync(NOTED, { recursive: true });
await withPage({ width: 200, height: 200 }, async (page) => {
  await openBlank(page);
  for (const it of wanted) {
    const { webp, map } = await page.evaluate(
      async ({ it, quality, from }) => {
        const { paintPage } = await import(/* @vite-ignore */ from);
        return paintPage(it, quality) as ReturnType<
          typeof import("./page/picture").paintPage
        >;
      },
      {
        it,
        quality: QUALITY,
        from: `/@fs${new URL("./page/picture.ts", import.meta.url).pathname}`,
      },
    );
    const bytes = Buffer.from(webp, "base64");
    writeFileSync(`${PAINTED}${it.page}.webp`, bytes);
    writeFileSync(
      `${PAINTED}${it.page}.json`,
      await format(JSON.stringify(map), { parser: "json" }),
    );
    writeFileSync(`${NOTED}${it.page}.txt`, inputsHash(it) + "\n");
    console.log(
      `${it.page}: ${Object.keys(map.frames).length} pieces, ${Math.round(bytes.length / 1024)} KB`,
    );
  }
});
