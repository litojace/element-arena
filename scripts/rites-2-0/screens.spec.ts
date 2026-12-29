/**
 * The three screens a rite or a skill tile is seen on, in the real game on
 * the visual harness: the PvP rite pick, a raid's opening rite pick and the
 * fight's buttons. LOOK is a list of looks: "today" shows the screens as they
 * are, "new" puts the proposed look on them (looks.ts).
 */
import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
  settle,
  skipTour,
} from "../../tests/visual/helpers";
import { wearLook, type Look } from "./looks";

const OUT = resolve(process.env.OUT ?? "test-results/rites-2-0");
const LOOKS = (process.env.LOOK ?? "today").split(",") as Look[];
const WORDS = process.env.WORDS ?? "vi";
const size = {
  width: Number(process.env.WIDTH ?? 667),
  height: Number(process.env.HEIGHT ?? 375),
};

/** What a player is offered before round 3: both majors, then a minor. */
const PVP_OFFERS = {
  voltkit: ["voltkit-high-voltage", "voltkit-tailwind", "voltkit-quick-lance"],
  astrabun: [
    "astrabun-harvest-moon",
    "astrabun-double-hop",
    "astrabun-gooey-mochi",
  ],
};
/** Cragmuff's six: the rites every boss offers. */
const RAID_OFFERS = [
  "shelter",
  "sharing",
  "core",
  "rescue",
  "courage",
  "mending",
];

mkdirSync(OUT, { recursive: true });

async function match(
  browser: import("@playwright/test").Browser,
  room: [string, object],
) {
  const context = await browser.newContext({
    viewport: size,
    deviceScaleFactor: 2,
    isMobile: size.height < 500,
    hasTouch: size.height < 500,
  });
  const page = await context.newPage();
  await page.addInitScript(
    (id) => localStorage.setItem("ea-locale", id),
    WORDS,
  );
  await skipTour(page);
  await openHub(page);
  await page.evaluate(
    ([kind, options]) => (window as any).__room(kind, options),
    room,
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  return page;
}

const push = (page: Page, change: string) =>
  page.evaluate((change) => {
    const w = window as any;
    new Function("s", change)(w.__snap);
    w.__push();
  }, change);

async function shoot(page: Page, name: string) {
  for (const look of LOOKS) {
    await wearLook(page, look);
    await settle(page);
    // The harness's own notice, never in the game here.
    await page.addStyleTag({ content: "#toast { display: none !important }" });
    await page.screenshot({
      path: join(OUT, `${name}-${look}-${size.width}.png`),
    });
  }
}

for (const [champion, offers] of Object.entries(PVP_OFFERS))
  test(`PvP rites: ${champion}`, async ({ browser }) => {
    const page = await match(browser, [
      "pvp",
      { mode: "duel", phase: "playing", me: champion },
    ]);
    await push(
      page,
      `const me = s.players.find((p) => p.id === "me"); me.character = "${champion}"; s.phase = "intermission"; s.remaining = 12; s.roundWinner = "me"; me.riteOffer = ${JSON.stringify(offers)};`,
    );
    await page.locator("[data-rite]").first().waitFor();
    await shoot(page, `pvp-${champion}`);
  });

test("raid rites", async ({ browser }) => {
  const page = await match(browser, ["raid", { boss: "grumblecrag" }]);
  await push(
    page,
    `s.phase = "intermission"; s.remaining = 15; s.raid.offers.me = ${JSON.stringify(RAID_OFFERS)};`,
  );
  await page.locator("[data-raid-rite]").first().waitFor();
  await shoot(page, "raid");
  // One taken, as the screen shows it until the second is.
  if (!LOOKS.includes("new")) return;
  await wearLook(page, "new", 1);
  await settle(page);
  await page.screenshot({
    path: join(OUT, `raid-picked-new-${size.width}.png`),
  });
});

test("the fight's buttons", async ({ browser }) => {
  const page = await match(browser, [
    "pvp",
    { mode: "duel", phase: "playing" },
  ]);
  await page.locator(".touch-skill .skill-icon").first().waitFor();
  await push(
    page,
    `s.remaining = 95; s.players.find((p) => p.id === "me").ult = 100;`,
  );
  await shoot(page, "fight-voltkit");
});
