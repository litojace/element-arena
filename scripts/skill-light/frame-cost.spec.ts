/**
 * How long a frame takes with the light of skills at each strength: four
 * fighters casting every move at once, the same fight in turn without light,
 * calm and rich, so the machine's own swings hit all three. GRAPHICS=high|low
 * and ROUNDS size it. This machine draws on its CPU: only the comparison means
 * something, not the ms.
 */
import { test, type Page } from "@playwright/test";
import { ULT_SLOT } from "@arena/shared";
import { at, frames, mean, timeFrames } from "../effect-sheets/frame-time";
import { cast, openMatch, seat } from "../effect-sheets/stage";

const ROUNDS = Number(process.env.ROUNDS) || 1;
const STRENGTHS = [null, "calm", "rich"];
const SQUAD = ["voltkit", "glacelle", "pyranda", "voltkit"];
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
const lightUp = (page: Page, strength: string | null) =>
  page.evaluate(async (strength) => {
    const url = (window as any)
      .__loaded()
      .find((name: string) => /\/skill-light\/strength\.ts(\?|$)/.test(name));
    if (!url) throw new Error("lightUp: skill-light/strength.ts isn't loaded");
    (await import(url)).setLightStrength(strength);
  }, strength);

test("frames with the light of skills", async ({ browser }) => {
  test.setTimeout(900_000);
  const page = await openMatch(browser);
  await fight(page);
  await timeFrames(page);
  const drawn = new Map(STRENGTHS.map((s) => [s, [] as number[][]]));
  // The first round only warms the code up.
  for (let round = -1; round < ROUNDS; round++)
    for (const strength of STRENGTHS) {
      await lightUp(page, strength);
      for (const slot of SLOTS) {
        await page.evaluate(() => {
          for (const p of (window as any).__arena.players)
            p.cooldowns = p.cooldowns.map(() => 0);
        });
        await cast(page, slot);
        const took = await frames(page, CAST_S);
        if (round >= 0) drawn.get(strength)!.push(...took);
      }
    }
  const lines = [...drawn].map(([strength, took]) => {
    const [code, frame] = [0, 1].map((k) => {
      const ms = took.map((f) => f[k]);
      return `mean ${mean(ms).toFixed(2)} median ${at(ms, 0.5).toFixed(2)} p95 ${at(ms, 0.95).toFixed(2)}`;
    });
    return `${(strength ?? "today").padEnd(6)} frame ${frame}  code ${code}  (${took.length} frames)`;
  });
  console.log(
    `FRAME_COST ${process.env.GRAPHICS ?? "high"}\n${lines.join("\n")}`,
  );
  await page.context().close();
});
