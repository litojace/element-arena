/**
 * How long a frame takes with the light of skills: four fighters casting every
 * move at once, the same fight in turn without and with it, so the machine's
 * own swings hit both. GRAPHICS=high|low, SQUAD (four ids by commas) and
 * ROUNDS size it (4 for a difference of a few percent). This machine draws on its CPU: only the comparison means
 * something, not the ms.
 */
import { test, type Page } from "@playwright/test";
import { ULT_SLOT } from "@arena/shared";
import { at, frames, mean, timeFrames } from "../effect-sheets/frame-time";
import { cast, openMatch, seat } from "../effect-sheets/stage";

const ROUNDS = Number(process.env.ROUNDS) || 1;
const SQUAD = (process.env.SQUAD ?? "voltkit,glacelle,pyranda,voltkit").split(
  ",",
);
const SLOTS = [0, 1, 2, ULT_SLOT];
const CAST_S = 1.5;

const fight = (page: Page) =>
  seat(
    page,
    SQUAD.map((champion, i) => ({
      id: i ? `f${i}` : "me",
      champion,
      dx: i < 2 ? 0 : 230,
      dy: (i % 2) * 130,
      team: i < 2 ? (0 as const) : (1 as const),
      casts: true,
    })),
    { court: "lantern-yard", at: [600, 390] },
  );

/** The page's own copy of the setting, changed while it plays. */
const lightUp = (page: Page, on: boolean) =>
  page.evaluate(async (on) => {
    const url = (window as any)
      .__loaded()
      .find((name: string) => /\/skill-light\/asked\.ts(\?|$)/.test(name));
    if (!url) throw new Error("lightUp: skill-light/asked.ts isn't loaded");
    (await import(url)).setLightsOn(on);
  }, on);

test("frames with the light of skills", async ({ browser }) => {
  test.setTimeout(300_000 * (ROUNDS + 1));
  const page = await openMatch(browser);
  await fight(page);
  await timeFrames(page);
  const drawn = new Map([false, true].map((on) => [on, [] as number[][]]));
  // The first round only warms the code up.
  for (let round = -1; round < ROUNDS; round++)
    // Turn about: what is measured first in a round is not always the same.
    for (const on of round % 2 ? [true, false] : [false, true]) {
      await lightUp(page, on);
      for (const slot of SLOTS) {
        await page.evaluate(() => {
          for (const p of (window as any).__arena.players)
            p.cooldowns = p.cooldowns.map(() => 0);
        });
        await cast(page, slot);
        const took = await frames(page, CAST_S);
        if (round >= 0) drawn.get(on)!.push(...took);
      }
    }
  const lines = [...drawn].map(([on, took]) => {
    const [code, frame] = [0, 1].map((k) => {
      const ms = took.map((f) => f[k]);
      return `mean ${mean(ms).toFixed(2)} median ${at(ms, 0.5).toFixed(2)} p95 ${at(ms, 0.95).toFixed(2)}`;
    });
    return `${on ? "light" : "today"} frame ${frame}  code ${code}  (${took.length} frames)`;
  });
  console.log(
    `FRAME_COST ${process.env.GRAPHICS ?? "high"}\n${lines.join("\n")}`,
  );
  await page.context().close();
});
