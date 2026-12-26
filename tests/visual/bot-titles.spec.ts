import { expect, test, type Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  snap,
} from "./helpers";
import { expectNoFontFallback } from "./font-fallback";
import { expectMarksWhole } from "./marks-cut";
import { ISLAND, setInsets } from "./ui-measure";

/*
 * A bot's title over its name ("AI · Easy", which the server writes in
 * English: packages/shared/src/bot-title.ts) in the player's language
 * (cosmetic-names.ts titleName), on the battle's plates: a four-way fight
 * with a bot at each level, in its level's colour as the server gives it.
 */
const SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];
/** What each language's three titles read (i18n/areas/hub). */
const READS: Record<string, string[]> = {
  es: ["IA · Fácil", "IA · Normal", "IA · Difícil"],
  vi: ["AI · Dễ", "AI · Thường", "AI · Khó"],
};

async function openFight(
  page: Page,
  size: (typeof SIZES)[number],
  lang: Locale,
) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await exposeBattleGame(page, "__botTitlesGame");
  const errors = await openHub(page);
  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "ffa", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  if (size.island) await setInsets(page, ISLAND);
  // The three others as the server seats bots (server.ts: title and colour
  // by level), in a row with you, a step apart, clear of the controls.
  await page.evaluate(() => {
    const w = window as any,
      s = w.__snap;
    const bots = [
      ["AI · Easy", "#65d38a", 320, 700],
      ["AI · Normal", "#7ff3ff", 540, 700],
      ["AI · Hard", "#ff697f", 980, 700],
    ];
    const others = s.players.filter((p: any) => p.id !== "me");
    others.forEach((p: any, i: number) => {
      const [title, titleColor, x, y] = bots[i];
      Object.assign(p, { title, titleColor, x, y, vx: 0, vy: 0, hp: 100 });
    });
    Object.assign(
      s.players.find((p: any) => p.id === "me"),
      { x: 760, y: 700, vx: 0, vy: 0 },
    );
    w.__push();
  });
  // The fighters glide to their new places and the camera follows: wait
  // until the camera has you in the middle of the screen and no plate has
  // moved for a second. CI's slow renderer took longer than a fixed 600 ms
  // (it read no titles, or a plate on its way past the controls), and two
  // reads 250 ms apart could match there while the camera had not yet come
  // round to you.
  const scene = () =>
    page.evaluate(() => {
      const plates = Array.from(
        document.querySelectorAll<HTMLElement>(".battle-nameplate"),
      ).filter((e) => !e.hidden && e.offsetWidth > 0);
      const mine = plates.find((e) => e.textContent?.includes("tester"));
      const r = mine?.getBoundingClientRect();
      return {
        centred: !!r && Math.abs((r.left + r.right) / 2 - innerWidth / 2) < 30,
        where: JSON.stringify(
          plates.map((e) => {
            const b = e.getBoundingClientRect();
            return [Math.round(b.left), Math.round(b.top)];
          }),
        ),
      };
    });
  let last = "",
    stillFor = 0;
  await expect
    .poll(
      async () => {
        await page.waitForTimeout(250);
        const now = await scene();
        stillFor = now.centred && now.where === last ? stillFor + 1 : 0;
        last = now.where;
        return stillFor >= 4;
      },
      { timeout: 45_000, intervals: [0] },
    )
    .toBe(true);
  return errors;
}

for (const lang of ["es", "vi"] as const)
  for (const size of SIZES)
    test(`bots' titles in your language (${lang} at ${size.name})`, async ({
      browser,
    }, info) => {
      test.setTimeout(180_000);
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        isMobile: size.phone,
        hasTouch: size.phone,
      });
      try {
        const page = await context.newPage();
        const errors = await openFight(page, size, lang);
        // Read until the plates are drawn: CI's renderer can take longer
        // than the wait above (it once read none at 667×375).
        await expect
          .poll(
            () =>
              page.evaluate(() =>
                Array.from(
                  document.querySelectorAll<HTMLElement>(
                    ".battle-nameplate .player-title",
                  ),
                )
                  .filter((e) => !e.hidden)
                  .map(
                    (e) =>
                      e
                        .querySelector(".title-tag > span")
                        ?.textContent?.trim() ?? "",
                  )
                  .filter(Boolean)
                  .sort(),
              ),
            { timeout: 20_000 },
          )
          .toEqual([...READS[lang]].sort());
        // No plate on another, or on a control.
        expect(
          await page.evaluate(() => {
            const box = (e: Element) => e.getBoundingClientRect();
            const plates = Array.from(
              document.querySelectorAll<HTMLElement>(".battle-nameplate"),
            )
              .filter((e) => !e.hidden && e.offsetWidth > 0)
              .map(box);
            const controls = Array.from(
              document.querySelectorAll<HTMLElement>(
                ".touch-buttons > button, .touch-pad .joystick, .ability, .movement-ability, .basic-hint",
              ),
            )
              .filter((e) => e.offsetWidth > 0)
              .map(box);
            const all = [...plates, ...controls];
            const touching: string[] = [];
            plates.forEach((p, i) =>
              all.slice(i + 1).forEach((q) => {
                if (
                  p.left < q.right &&
                  q.left < p.right &&
                  p.top < q.bottom &&
                  q.top < p.bottom
                )
                  touching.push(`${Math.round(p.left)}/${Math.round(q.left)}`);
              }),
            );
            return touching;
          }),
        ).toEqual([]);
        await expectMarksWhole(page, `bot-titles-${lang}-${size.name}`);
        await expectNoFontFallback(page, `bot-titles-${lang}-${size.name}`, {
          root: ".battle-nameplate",
        });
        await snap(page, info, `bot-titles-${lang}-${size.name}`);
        expect(errors).toEqual([]);
      } finally {
        await context.close();
      }
    });
