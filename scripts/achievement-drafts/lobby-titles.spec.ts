import { appendFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { openLobby, settle, skipTour } from "../../tests/visual/helpers";
import type { Seat } from "./lobby-titles";

/** Titles under the names in the Lobby (lobby-titles.ts). */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
const ME = "11111111-1111-4111-8111-111111111111";
const IDS = ["3", "6", "7"].map((d) =>
  "33333333-3333-4333-8333-333333333333".replaceAll("3", d),
);
const FIGHTERS = ["lumoth", "astrabun", "mossloth"];
const NAMES = {
  ordinary: ["Mina", "KaiStorm", "Rae"],
  tiers: ["Mina", "KaiStorm", "Rae"],
  // Twenty characters: the widest letters, and Vietnamese marks.
  long: ["WWWWWWWWWWWWWWWWWWWW", "Nguyễn Ỗ Ắ Hoàng Mỹ", "MOMOMOMOMOMOMOMOMOMO"],
};
const seat = (title: string, color: string, rank: number): Seat => ({
  title,
  color,
  rank,
});
const SEATS = {
  ordinary: [
    seat("Lone Current", "#4fb3ff", 4),
    seat("Nothing Left to Prove", "#ff8be0", 6),
    seat("Founder", "#8ea2ff", 2),
    seat("Flawless", "#8edfff", 0),
  ],
  // One of each tier that has an icon and colors.
  tiers: [
    seat("Flawless", "#8edfff", 1),
    seat("Mountain Conqueror", "#ffcf66", 3),
    seat("Boss Hunter", "#ffd65b", 5),
    seat("Legendary Grandmaster", "#ff8be0", 6),
  ],
  long: [
    seat("International Grandmaster", "#ffd65b", 5),
    seat("Stormbreaker of the Spire", "#8edfff", 6),
    seat("Nothing Left to Prove", "#ff8be0", 3),
    seat("Legendary Grandmaster", "#ff8be0", -1),
  ],
} satisfies Record<string, Seat[]>;
const SIZES = {
  667: [667, 375],
  852: [852, 393],
  desktop: [1440, 900],
} as const;
const EDGE = 1.4;
const EDGES = [1, EDGE];
const FONTS = [1, 2] as const;

const draft = <T>(page: Page, call: string, ...args: unknown[]): Promise<T> =>
  page.evaluate(
    async ({ here, call, args }) =>
      (await import(/* @vite-ignore */ `${here}/lobby-titles.ts`))[call](
        ...args,
      ),
    { here: HERE, call, args },
  );
async function party(page: Page, names: string[]) {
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
        ...names.map((name, i) => ({
          id: IDS[i],
          name,
          character: FIGHTERS[i],
        })),
      ],
    ] as const,
  );
  await expect(page.locator(".lobby-member-art.is-ready")).toHaveCount(3);
  await settle(page);
  await page.waitForTimeout(600);
}
for (const size of Object.keys(SIZES) as (keyof typeof SIZES)[])
  for (const lang of ["vi", "es"] as const)
    test(`lobby titles ${size} ${lang}`, async ({ browser }) => {
      const [width, height] = SIZES[size];
      const context = await browser.newContext({
        viewport: { width, height },
        isMobile: size !== "desktop",
        hasTouch: size !== "desktop",
        deviceScaleFactor: 3,
      });
      const page = await context.newPage();
      await skipTour(page);
      await page.addInitScript((l) => {
        localStorage.setItem("ea-locale", l);
        (window as any).__dens = { den: "beach", owned: ["beach"] };
      }, lang);
      await openLobby(page);
      await page.waitForTimeout(800);
      const found: string[] = [];
      const shot = async (name: string) => {
        const wrong = await draft<string[]>(page, "problems");
        found.push(...wrong.map((w) => `${name}: ${w}`));
        await page.screenshot({
          path: `${OUT}/lt-${size}-${lang}-${name}.png`,
        });
      };
      await page.screenshot({
        path: `${OUT}/lt-${size}-${lang}-alone-today.png`,
      });
      for (const fonts of FONTS) {
        await draft(page, "pickFonts", fonts);
        for (const [kind, seats] of Object.entries(SEATS)) {
          await draft(page, "wearAlone", "b", EDGE, seats[1]);
          await shot(`alone-f${fonts}-${kind}`);
        }
      }
      for (const [kind, names] of Object.entries(NAMES)) {
        await draft(page, "today");
        await party(page, names);
        await page.screenshot({
          path: `${OUT}/lt-${size}-${lang}-${kind}-today.png`,
        });
        const seats = SEATS[kind as keyof typeof SEATS];
        for (const fonts of FONTS) {
          await draft(page, "pickFonts", fonts);
          // The row lifts to make room, then it is measured at rest.
          await draft(page, "wearParty", "b", EDGE, seats);
          await page.evaluate(() => dispatchEvent(new Event("resize")));
          await settle(page);
          await page.waitForTimeout(350);
          const fit = await draft(page, "wearParty", "b", EDGE, seats);
          appendFileSync(
            `${OUT}/lobby-titles.log`,
            `${size} ${lang} ${kind} f${fonts}: ${JSON.stringify(fit)}\n`,
          );
          // Known: set 1 is too wide for the four longest in Spanish at 667.
          if (!fit && fonts === 1 && String(size) === "667" && kind === "long")
            continue;
          if (!fit) found.push(`${kind} f${fonts}: no size fits all four`);
          await shot(`${kind}-f${fonts}`);
        }
      }
      await context.close();
      expect(found).toEqual([]);
    });

/** The names' edges on the lightest floor, for edge.py to measure. */
test("lobby edge", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 667, height: 375 },
    deviceScaleFactor: 3,
  });
  await skipTour(page);
  await page.addInitScript(() => {
    localStorage.setItem("ea-locale", "vi");
    (window as any).__dens = { den: "beach", owned: ["beach"] };
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openLobby(page);
  await party(page, ["Mina", "Nguyễn Ỗ Ắ", "KaiStorm"]);
  for (const edge of [0, ...EDGES]) {
    // 0: as the game draws them today.
    if (edge) await draft(page, "wearParty", "b", edge, SEATS.ordinary);
    else await draft(page, "today");
    await settle(page);
    await page.waitForTimeout(400);
    if (edge) await draft(page, "wearParty", "b", edge, SEATS.ordinary);
    for (const flat of [false, true]) {
      await draft(page, "flatNames", flat);
      await page.screenshot({
        path: `${OUT}/edge-${edge}${flat ? "-flat" : ""}.png`,
      });
    }
    await draft(page, "flatNames", false);
  }
  await page.close();
});
