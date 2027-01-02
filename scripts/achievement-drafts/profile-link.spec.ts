import { test } from "@playwright/test";
import { openLobby, skipTour } from "../../tests/visual/helpers";

/** The Profile's list of ten today, and the one line that takes its place. */
const OUT = process.env.OUT || "test-results/achievement-drafts";
const HERE = `/@fs${process.cwd()}/scripts/achievement-drafts`;
/** The ten of migration 004, in the server's own (English) words. */
const TODAY: [string, string][] = [
  ["First Victory", "Win a match."],
  ["Seasoned Brawler", "Win 10 matches."],
  ["Arena Legend", "Win 50 matches."],
  ["Flawless", "Win a match without dropping a round."],
  ["Comeback Kid", "Win after losing the first two rounds."],
  ["Combo Artist", "Land 5 signature combos in one match."],
  ["Dynamic Duo", "Win 10 team (2v2) matches."],
  ["Bot Breaker", "Beat a Hard bot."],
  ["Sworn Rivals", "Play 10 matches against the same player."],
  ["Elemental Master", "Win a match with every fighter."],
];
test("the Profile's link", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 852, height: 393 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript((names) => {
    localStorage.setItem("ea-locale", "vi");
    (window as any).__progress = {
      matches: 31,
      wins: 20,
      fighters: { voltkit: { matches: 12, wins: 7 } },
      achievements: names.map(([name, description], i) => ({
        id: `a${i}`,
        name,
        description,
        earnedAt: i < 4 ? "2026-12-20T00:00:00Z" : null,
      })),
      season: { id: "2026-12", matches: 31, wins: 20 },
    };
  }, TODAY);
  await openLobby(page);
  await page.click("#account-profile");
  await page.locator('[data-ui-profile-tab="trophies"]').click();
  const heading = page.locator("#pf-ach-h");
  await heading.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/profile-list-today.png` });
  await page.evaluate(async (here) => {
    const load = (p: string) => import(/* @vite-ignore */ p);
    await load(`${here}/draft.css`);
    const { profileLink } = await load(`${here}/view.ts`);
    const list = document.querySelector(".pf-achievements")!;
    const head = document.querySelector("#pf-ach-h")!;
    const top = head.closest("header, .pf-section, .pf-head") ?? head;
    list.insertAdjacentHTML("afterend", profileLink("vi"));
    list.remove();
    top.remove();
    document.querySelector(".ac-link")!.scrollIntoView({ block: "end" });
  }, HERE);
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/profile-link.png` });
  await context.close();
});
