// Draw the redesigned bosses as a raid's results show them (beaten, still
// standing, and gilded), and save them as the pictures the game loads
// (apps/client/src/boss-redesign/painted/end/). Run it after changing a
// drawing or its pose, with the visual harness up on VISUAL_PORT (4291):
//
//   npx tsx scripts/boss-redesign/ends.ts [guide,…]
import { mkdirSync, writeFileSync } from "node:fs";
import { openBlank, withPage } from "./browser";
import { BOSS_ENDS, END_NOTED, endFile, endHash } from "./end-inputs";
import { fitToPhone, type EndPicture } from "./end-fit";
import { GUIDES, type Guide } from "./guide-inputs";

const QUALITY = 0.9;

const asked = process.argv[2]?.split(",") ?? GUIDES.map((g) => g.guide),
  unknown = asked.find((name) => !GUIDES.some((g) => g.guide === name));
if (unknown)
  throw Error(
    `no boss "${unknown}": one of ${GUIDES.map((g) => g.guide).join(", ")}`,
  );

mkdirSync(END_NOTED, { recursive: true });
/** One boss at one end. On a page of its own: a modeled boss takes minutes. */
const paint = (it: Guide, how: (typeof BOSS_ENDS)[number]) =>
  withPage({ width: 200, height: 200 }, async (page): Promise<EndPicture> => {
    await openBlank(page);
    const painted = await page.evaluate(
      async ({ it, how, quality, from }) => {
        const { paintEnd } = (await import(
          /* @vite-ignore */ from
        )) as typeof import("./page/end");
        return paintEnd(it.boss, it.design, how, quality);
      },
      {
        it,
        how,
        quality: QUALITY,
        from: `/@fs${new URL("./page/end.ts", import.meta.url).pathname}`,
      },
    );
    return { end: how.end, ...painted };
  });
const fitted = (pictures: EndPicture[]) =>
  withPage({ width: 200, height: 200 }, async (page) => {
    await openBlank(page);
    return fitToPhone(page, pictures, QUALITY);
  });
for (const it of GUIDES.filter((g) => asked.includes(g.guide))) {
  const painted = await Promise.all(BOSS_ENDS.map((how) => paint(it, how)));
  for (const { end, data, width, height } of await fitted(painted)) {
    const bytes = Buffer.from(data, "base64");
    writeFileSync(endFile(it, end), bytes);
    console.log(
      `${it.guide} ${end}: ${width}×${height}, ${Math.round(bytes.length / 1024)} KB`,
    );
  }
  writeFileSync(`${END_NOTED}${it.guide}.txt`, endHash(it) + "\n");
}
