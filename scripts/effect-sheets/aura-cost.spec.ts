/**
 * What an aura costs a match (README.md, "Auras"): six fighters wearing the
 * same one, the time of a whole frame (the scene's code and its drawing).
 * Compared with the heaviest of its rarity before the redraw, drawn by the
 * checkout served at OLD_URL, the two taking turns so the machine's own swings hit both.
 *
 * GRAPHICS=high|low; ONLY picks auras; ROUNDS and FRAMES size the sample. This
 * machine draws on its CPU: only the comparison means something, not the ms.
 */
import { test, type Page } from "@playwright/test";
import { join } from "node:path";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";
import { clearLane, openMatch, seat } from "./stage";

const OLD_URL = process.env.OLD_URL;
const ONLY = (process.env.ONLY ?? "").split(",").filter(Boolean);
const ROUNDS = Number(process.env.ROUNDS) || 12;
const FRAMES = Number(process.env.FRAMES) || 8;
/** Today's, to compare with: the heaviest of each rarity (BEFORE picks). */
const BEFORE = (
  process.env.BEFORE ?? "firefly-aura,rune-aura,borealis-aura"
).split(",");

const worn = (ids: string[]) =>
  LOOK_ITEMS.filter(
    (i) => i.slot === "aura" && (!ids.length || ids.includes(i.id)),
  );

async function sixFighters(page: Page) {
  await seat(
    page,
    Array.from({ length: 6 }, (_, i) => ({
      id: i ? `f${i}` : "me",
      champion: "voltkit",
      dx: (i % 3) * 125,
      dy: Math.floor(i / 3) * 110,
      facing: "front",
    })),
    { court: "classic", at: clearLane("classic", 250) },
  );
}
/** Lets a test put an aura on everyone from one frame to the next: it changes
 *  the client's own copy of the match, which stands still meanwhile. */
async function dressable(page: Page, stateUrl: string) {
  await page.evaluate(async (stateUrl) => {
    const app = await import(stateUrl);
    (window as any).__worn = (aura: string) => (on: boolean) => {
      for (const p of app.state.players)
        if (p.id !== "foe") p.raidLook = on ? { aura } : undefined;
    };
  }, stateUrl);
}
/** Nothing but the scene's own drawing (Graphics) from here on: the court, the
 *  fighters and the words take most of a frame, and swing more than an aura
 *  costs. EVERYTHING=1 leaves them in. */
const drawingOnly = (page: Page) =>
  page.evaluate(() => {
    const game = (window as any).__battle;
    for (const scene of game.scene.getScenes(true))
      for (const child of scene.children.list)
        if (child.type !== "Graphics") child.willRender = () => false;
  });
/** ms a frame over wearing nothing, each frame finished on the canvas before
 *  the next. The two alternate frame by frame: the machine's own swings, and
 *  what else differs between two pages, are in both. */
const frameTime = (page: Page, aura: string, frames: number) =>
  page.evaluate(
    ({ aura, frames }) => {
      const w = window as any,
        game = w.__battle,
        gl = game.renderer.gl,
        pixel = new Uint8Array(4),
        worn = w.__worn(aura);
      w.__at ??= performance.now();
      const one = (on: boolean) => {
        worn(on);
        const start = w.__realNow();
        game.step((w.__at += 1000 / 60), 1000 / 60);
        const code = w.__realNow() - start;
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        return [code, w.__realNow() - start];
      };
      const more: number[][] = [];
      for (let i = 0; i < frames; i++) {
        // Which goes first alternates too.
        const first = one(i % 2 === 0),
          second = one(i % 2 === 1);
        const way = i % 2 === 0 ? 1 : -1;
        more.push(first.map((ms, k) => way * (ms - second[k])));
      }
      return more;
    },
    { aura, frames },
  );
/** The mean of the middle half, and how far it could be off (about two
 *  standard errors). A median would do, but the clock only ticks every 0.1. */
function summary(list: number[]) {
  const by = [...list].sort((a, b) => a - b),
    [from, to] = [0.25, 0.75].map((k) => Math.round(k * (by.length - 1))),
    half = by.slice(from, to + 1);
  return {
    mid: half.reduce((sum, ms) => sum + ms, 0) / half.length,
    spread: (2.4 * (by[to] - by[from])) / 1.35 / Math.sqrt(by.length),
  };
}
/** The address the page loaded the match's state from: importing it again
 *  gives the same module. */
const stateModule = async (page: Page) => {
  const url = await page.evaluate(() =>
    ((window as any).__loaded() as string[]).find((name) =>
      /\/app\/app-state\.ts(\?|$)/.test(name),
    ),
  );
  if (!url) throw new Error("aura-cost: app/app-state.ts was not loaded");
  return url;
};

test("six fighters in the same aura", async ({ browser }) => {
  if (!OLD_URL) throw new Error("OLD_URL: the harness of the checkout before");
  const open = async (url?: string) => {
    const page = await openMatch(browser, url);
    await sixFighters(page);
    await dressable(page, await stateModule(page));
    if (!process.env.EVERYTHING) await drawingOnly(page);
    return page;
  };
  const [now, old] = await Promise.all([open(), open(OLD_URL)]);
  const cases = [
    ...worn(BEFORE).map((i) => ({ ...i, page: old, when: "before" })),
    ...worn(ONLY).map((i) => ({ ...i, page: now, when: "now" })),
  ].map(({ id, rarity, page, when }) => ({
    name: `${when.padEnd(6)} ${rarity}: ${id}`,
    page,
    aura: id as string,
  }));
  const times = cases.map(() => [] as number[][]);
  // The first round only warms the code up.
  for (let round = -1; round < ROUNDS; round++)
    for (const [i, { page, aura }] of cases.entries()) {
      const more = await frameTime(page, aura, FRAMES);
      if (round >= 0) times[i].push(...more);
    }
  const lines = cases.map(({ name }, i) => {
    const [code, frame] = [0, 1].map((k) => {
      const { mid, spread } = summary(times[i].map((ms) => ms[k]));
      return `${mid.toFixed(2).padStart(6)} ± ${spread.toFixed(2)}`;
    });
    return `  ${frame}  (code ${code})  ${name}`;
  });
  console.log(
    [
      `graphics ${process.env.GRAPHICS ?? "high"}: ms a frame that six add, and the code's share`,
      ...lines,
    ].join("\n"),
  );
  if (process.env.OUT) {
    for (const [page, name] of [
      [now, "now"],
      [old, "before"],
    ] as const)
      await page.screenshot({ path: join(process.env.OUT, `${name}.png`) });
  }
});
