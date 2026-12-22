/**
 * A story Keeper's stage on screen, for the specs of each chapter's phase:
 * the server's own room (harness/story-keeper-demo.ts) in the real raid
 * scene, run on by hand, and what its HUD reads.
 */
import type { Page } from "@playwright/test";
import type { Locale } from "../../apps/client/src/i18n/all";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";

/** The screens every Keeper's phase is checked at. */
export const KEEPER_SIZES = [
  { name: "667x375", width: 667, height: 375, phone: true },
  { name: "844x390", width: 844, height: 390, phone: true },
  { name: "852x393", width: 852, height: 393, phone: true, island: true },
  { name: "desktop", width: 1440, height: 900, phone: false },
];

/** The raid scene, then the Keeper's story room in its place. */
export async function openKeeper(
  page: Page,
  size: (typeof KEEPER_SIZES)[number],
  lang: Locale,
  {
    boss,
    stage,
    encore = false,
  }: { boss: string; stage: string; encore?: boolean } = {
    boss: "grumblecrag",
    stage: "c1-t8",
  },
) {
  await page.addInitScript((id) => localStorage.setItem("ea-locale", id), lang);
  await exposeBattleGame(page, "__keeperGame");
  const errors = await openHub(page);
  await page.evaluate((boss) => {
    const w = window as any;
    w.__room("raid", { boss });
    // The harness starts the raid already in play, where the server
    // refuses the Lobby fighter the client sends on entering ("browse").
    const reply = w.__reply;
    w.__reply = (ev: string, data: unknown) =>
      ev === "browse" ? { ok: true } : reply(ev, data);
  }, boss);
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  if (size.island) await setInsets(page, ISLAND);
  await page.evaluate(
    async ({ stage, encore }) => {
      const w = window as any;
      const { createStoryKeeperDemo } = await import("/story-keeper-demo.ts");
      w.__keeper = createStoryKeeperDemo(
        (w.__raidArena?.serial ?? 0) + 1000,
        stage,
        encore,
      );
      w.__keeper.snapshot();
    },
    { stage, encore },
  );
  return errors;
}

/** Run the room on, a few drawn frames after. */
export async function run(
  page: Page,
  seconds: number,
  at?: { x: number; y: number },
) {
  await page.evaluate(
    ([seconds, at]) => (window as any).__keeper.step(seconds, at),
    [seconds, at] as const,
  );
  await page.waitForTimeout(300);
}

/** What the HUD and the arrow show. */
export function reads(page: Page) {
  return page.evaluate(() => {
    const text = (sel: string) =>
      document.querySelector<HTMLElement>(sel)?.textContent ?? "";
    const cue = document.querySelector<HTMLElement>('[data-hud="cue"]');
    const mark = document.querySelector<HTMLElement>(".answer-bearing");
    return {
      title: text('[data-hud="title"]'),
      cue: cue?.textContent ?? "",
      cueCut: cue ? cue.scrollWidth > cue.clientWidth + 1 : true,
      arrow: mark
        ? {
            shown: !mark.hidden,
            opacity: Number(getComputedStyle(mark).opacity),
            color: getComputedStyle(mark.querySelector("span")!, "::before")
              .borderLeftColor,
            // Which way it points, and the way from it to the circle.
            ...(() => {
              const arrow = mark.querySelector("span")!,
                m = new DOMMatrix(getComputedStyle(arrow).transform),
                r = arrow.getBoundingClientRect();
              const w = window as any,
                k = w.__keeper.arena,
                circle = k.raid.warnings.find((q: any) => q.kind === "share");
              const v =
                  w.__keeperGame.scene.getScene("arena").cameras.main.worldView,
                game = document.getElementById("game")!.getBoundingClientRect();
              if (!circle) return { turned: 0, toCircle: 0 };
              const cx = game.left + ((circle.x - v.x) / v.width) * game.width,
                cy = game.top + ((circle.y - v.y) / v.height) * game.height;
              return {
                turned: Math.atan2(m.b, m.a),
                toCircle: Math.atan2(
                  cy - (r.top + r.height / 2),
                  cx - (r.left + r.width / 2),
                ),
              };
            })(),
          }
        : null,
    };
  });
}
