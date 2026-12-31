/**
 * How long a frame takes with the light of skills: four fighters casting every
 * move at once, each move in turn in four ways (WAYS), so the machine's own
 * swings hit all of them. `again` is `today` once more: how far those two lie
 * apart is what this method can't tell from nothing. GRAPHICS=high|low, SQUAD
 * (four ids by commas) and ROUNDS size it. This machine draws on its CPU: only
 * the comparison means something, not the ms. The area drawn (in screens a
 * frame) doesn't depend on the machine.
 */
import { test, type Page } from "@playwright/test";
import { ULT_SLOT } from "@arena/shared";
import { at, frames, mean, timeFrames } from "../effect-sheets/frame-time";
import { cast, openMatch, seat } from "../effect-sheets/stage";

const ROUNDS = Number(process.env.ROUNDS) || 4;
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

/** `whole` is the light without its budget (floor-budget.ts). */
const WAYS = ["today", "again", "light", "whole"] as const;
type Way = (typeof WAYS)[number];
/** Each way once in each place, and once after each of the others. */
const TURNS = [
  [0, 1, 3, 2],
  [1, 2, 0, 3],
  [2, 3, 1, 0],
  [3, 0, 2, 1],
];

/** Hooks the page's own light, budget and drawn area up for `drawAs`. */
const hookUp = (page: Page) =>
  page.evaluate(async () => {
    const w = window as any,
      load = (re: RegExp) => {
        const url = w.__loaded().find((name: string) => re.test(name));
        if (!url) throw new Error(`frame-cost: ${re} isn't loaded`);
        return import(url);
      },
      { setLightsOn } = await load(/\/skill-light\/asked\.ts(\?|$)/),
      { floorBudget } = await load(/\/skill-light\/floor-budget\.ts(\?|$)/),
      { fxFor } = await load(/\/fx-engine\.ts(\?|$)/),
      scene = w.__battle.scene.scenes.find(
        (s: any) => s.cameras?.main && s.sys.isActive(),
      ),
      budget = Object.getPrototypeOf(floorBudget(scene)),
      kept = budget.room,
      second = Object.getOwnPropertyDescriptor(budget, "second")!.get!;
    let whole = false;
    budget.room = function (...asked: unknown[]) {
      const room = kept.apply(this, asked);
      return whole ? { keep: 1, second: 1 } : room;
    };
    Object.defineProperty(budget, "second", {
      get() {
        return whole ? 1 : second.call(this);
      },
    });
    let area: Record<string, number[]> = {};
    let way = "";
    const draw = w.__battle.loop.callback;
    w.__battle.loop.callback = (...tick: unknown[]) => {
      draw(...tick);
      const { glowCover, softCover } = fxFor(scene).stats;
      (area[way] ??= []).push(glowCover + softCover);
    };
    w.__cost = {
      area: () => area,
      startOver: () => (area = {}),
      drawAs(next: string) {
        way = next;
        whole = next === "whole";
        setLightsOn(whole || next === "light");
      },
    };
  });

test("frames with the light of skills", async ({ browser }) => {
  test.setTimeout(400_000 * (ROUNDS + 1));
  const page = await openMatch(browser);
  await fight(page);
  await timeFrames(page);
  await hookUp(page);
  const took = new Map(WAYS.map((way) => [way, [] as number[][]]));
  // The first round only warms the code up.
  for (let round = -1; round < ROUNDS; round++) {
    if (!round) await page.evaluate(() => (window as any).__cost.startOver());
    for (const [i, slot] of SLOTS.entries())
      for (const turn of TURNS[(round + 1 + i) % TURNS.length]) {
        const way: Way = WAYS[turn];
        await page.evaluate((way) => {
          const w = window as any;
          w.__cost.drawAs(way);
          for (const p of w.__arena.players)
            p.cooldowns = p.cooldowns.map(() => 0);
        }, way);
        await cast(page, slot);
        const seen = await frames(page, CAST_S);
        if (round >= 0) took.get(way)!.push(...seen);
      }
  }
  const area = await page.evaluate(
    () => (window as any).__cost.area() as Record<Way, number[]>,
  );
  const frame = (way: Way) => took.get(way)!.map((f) => f[1]);
  const base = mean([...frame("today"), ...frame("again")]);
  const lines = WAYS.map((way) => {
    const ms = frame(way),
      more = (100 * mean(ms)) / base - 100;
    return `COST ${way.padEnd(5)} mean ${mean(ms).toFixed(1)} ms (${more.toFixed(1)}%) median ${at(ms, 0.5).toFixed(1)} p95 ${at(ms, 0.95).toFixed(1)}  area mean ${mean(area[way]).toFixed(3)} p95 ${at(area[way], 0.95).toFixed(3)}  (${ms.length} frames)`;
  });
  console.log(
    `FRAME_COST ${process.env.GRAPHICS ?? "high"} ${SQUAD}\n${lines.join("\n")}`,
  );
  await page.context().close();
});
