import { appendFileSync } from "node:fs";
import { ENDS, PHONE, playOut, settled } from "../results-2-0/ends";
import { TITLE_TIER_ROWS } from "../../packages/shared/src/title-tier";
import { expect, test } from "@playwright/test";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";

/** The Lobby with two, three and four, each with a title (party.ts). */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
const ME = "11111111-1111-4111-8111-111111111111";
/** Tall ones beside short ones: a crown, antennae, ears. */
const FRIENDS = [
  ["33333333-3333-4333-8333-333333333333", "Mina", "lumoth"],
  ["66666666-6666-4666-8666-666666666666", "KaiStorm", "astrabun"],
  ["77777777-7777-4777-8777-777777777777", "Rae", "mossloth"],
].map(([id, name, character]) => ({ id, name, character }));
/** The widest titles there are, beside ordinary ones. */
const HARD = [
  ["International Grandmaster", "#ffd65b"],
  ["Stormbreaker of the Spire", "#8edfff"],
  ["Mountain Conqueror", "#ffcf66"],
  ["Legendary Grandmaster", "#ff8be0"],
];
const SIZES = {
  667: [667, 375],
  852: [852, 393],
  ipad: [1180, 820],
  desktop: [1440, 900],
} as const;
const CASES = (Object.keys(SIZES) as (keyof typeof SIZES)[]).flatMap((size) =>
  (["vi", "es"] as const).map((lang) => ({ size, lang })),
);
for (const { size, lang } of CASES)
  test(`party ${size} ${lang}`, async ({ browser }) => {
    const [width, height] = SIZES[size];
    const context = await browser.newContext({
      viewport: { width, height },
      isMobile: size !== "desktop",
      hasTouch: size !== "desktop",
      deviceScaleFactor: 2,
    });
    const page = await context.newPage();
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
    await openLobby(page);
    for (const count of [4, 3, 2]) {
      await page.evaluate(
        ([id, members]) =>
          (window as any).__sock.fire("party", {
            code: "PARTY9",
            leader: id,
            members,
          }),
        [
          ME,
          [
            { id: ME, name: "tester", character: "voltkit" },
            ...FRIENDS.slice(0, count - 1),
          ],
        ] as const,
      );
      await expect(page.locator("#lobby-party-bar")).toContainText(
        `${count}/4`,
      );
      await expect(page.locator(".lobby-member-art.is-ready")).toHaveCount(
        count - 1,
      );
      for (const way of ["none", "head", "feet", "moment"] as const) {
        await page.evaluate(
          async ({ here, way, worn }) => {
            const p = await import(/* @vite-ignore */ `${here}/party.ts`);
            p.wearParty(way, worn);
            dispatchEvent(new Event("resize"));
          },
          { here: HERE, way, worn: HARD },
        );
        await settle(page);
        await page.waitForTimeout(350);
        const found = await page.evaluate(
          async ({ here, way, worn }) => {
            const p = await import(/* @vite-ignore */ `${here}/party.ts`);
            p.wearParty(way, worn);
            return { problems: p.partyProblems(), sizes: p.partySizes() };
          },
          { here: HERE, way, worn: HARD },
        );
        appendFileSync(
          `${OUT}/party.log`,
          `PARTY ${size} ${lang} ${count} ${way}: ${JSON.stringify(found)}\n`,
        );
        await page.screenshot({
          path: `${OUT}/party-${size}-${lang}-${count}-${way}.png`,
        });
      }
    }
    await context.close();
  });
// Every title there is, in a party of four on the smallest phone: two lines
// of its own column, in every language.
for (const lang of ["en", "vi", "es", "zh-Hans", "ja", "ko"])
  test(`party column ${lang}`, async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width: 667, height: 375 },
    });
    await skipTour(page);
    await page.addInitScript((l) => localStorage.setItem("ea-locale", l), lang);
    await openLobby(page);
    await page.evaluate(
      ([id, members]) =>
        (window as any).__sock.fire("party", {
          code: "PARTY9",
          leader: id,
          members,
        }),
      [
        ME,
        [{ id: ME, name: "tester", character: "voltkit" }, ...FRIENDS],
      ] as const,
    );
    await expect(page.locator("#lobby-party-bar")).toContainText("4/4");
    await settle(page);
    const names = TITLE_TIER_ROWS.map((row) => row.name);
    const wide = await page.evaluate(
      async ({ here, names }) => {
        const p = await import(/* @vite-ignore */ `${here}/party.ts`);
        const out: string[] = [];
        for (let i = 0; i < names.length; i += 4) {
          p.wearParty(
            "feet",
            [0, 1, 2, 3].map((k) => [names[i + k] ?? names[0], "#ffd65b"]),
          );
          document
            .querySelectorAll<HTMLElement>(".pt-title > [data-dressed]")
            .forEach((tag) => {
              const words = tag.querySelector(".tt-words")!,
                range = document.createRange();
              range.selectNodeContents(words);
              const lines = [...range.getClientRects()],
                tall = new Set(lines.map((l) => Math.round(l.top))).size,
                broad = Math.max(...lines.map((l) => l.width)),
                room = tag.parentElement!.getBoundingClientRect().width;
              if (tall > 2 || broad > room)
                out.push(
                  `${words.textContent}: ${tall} lines, ${Math.round(broad)} of ${Math.round(room)} px`,
                );
            });
        }
        return out;
      },
      { here: HERE, names },
    );
    appendFileSync(
      `${OUT}/party.log`,
      `COLUMN ${lang} of ${names.length}: ${JSON.stringify(wide)}\n`,
    );
    await page.close();
  });
// The results of a 2v2 as the game shows them: who stands on the stage.
test("party results", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 852, height: 393 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript(() => localStorage.setItem("ea-locale", "vi"));
  await playOut(
    page,
    ENDS.find((e) => e.name === "teams-win")!,
    PHONE,
  );
  await settled(page);
  await page.evaluate(
    async ({ here, worn }) => {
      const p = await import(/* @vite-ignore */ `${here}/party.ts`);
      p.wearResults(worn, [150, 335], 357);
    },
    { here: HERE, worn: [HARD[1], HARD[0]] },
  );
  await page.screenshot({ path: `${OUT}/party-results.png` });
  await context.close();
});
