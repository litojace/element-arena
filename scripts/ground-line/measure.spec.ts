import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { CHARACTERS, type CharacterId } from "../../packages/shared/src/index";
import { CHAMPION_SKINS } from "../../packages/shared/src/shop";
import { WAYS, walker, type Look, type Way } from "./walkers";

/** README.md beside this file says how to run these. */
const HERE = dirname(fileURLToPath(import.meta.url)),
  PAGE = `/@fs${HERE}/page.ts`,
  OUT = resolve(process.env.OUT ?? "ground-line"),
  DATA = resolve(
    HERE,
    "../../apps/client/src/animation/tail-undersides.data.ts",
  );
const OWN: Look[] = (Object.keys(CHARACTERS) as CharacterId[]).map((id) => ({
    id,
  })),
  SKINNED: Look[] = CHAMPION_SKINS.map((skin) => ({
    id: skin.champion,
    skin: skin.id,
  }));

async function blank(page: Page) {
  await page.route("**/blank", (route) =>
    route.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/blank");
}

test("heights: each look standing 5 s and walking 3 s, every way", async ({
  page,
}) => {
  const looks = process.env.SKINS ? [...OWN, ...SKINNED] : OWN,
    all: object[] = [];
  mkdirSync(OUT, { recursive: true });
  for (let n = 0; n < looks.length; n += 9) {
    const some = looks
      .slice(n, n + 9)
      .flatMap((look) => WAYS.map((way) => ({ ...look, way })));
    await blank(page);
    const seen = await page.evaluate(
      async ([module, walkers]) =>
        (await import(/* @vite-ignore */ module as string)).onGround(
          walkers,
          480,
        ),
      [
        PAGE,
        some.map(({ id, skin, way }) => walker({ id, skin }, way, 5, 3)),
      ] as const,
    );
    some.forEach((one, i) => all.push({ ...one, frames: seen[i] }));
    writeFileSync(`${OUT}/heights.json`, JSON.stringify(all));
  }
});
