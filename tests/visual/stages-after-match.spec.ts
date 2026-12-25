import { expect, test } from "@playwright/test";
import {
  createRoom,
  openLobby,
  openPlayPanel,
  pushUntilBattle,
} from "./helpers";
import { canvasesInMemory } from "./memory-canvases";
import {
  holdStages,
  photograph,
  type Stage,
  type Worn,
} from "./stage-pictures";
import { REWARD_ITEMS } from "../../packages/shared/src/journey";
import { RAID_COSMETICS } from "../../packages/shared/src/raid";
import { LOOK_ITEMS } from "../../packages/shared/src/shop";

const SLOTS = ["entrance", "victory", "aura"];
/** Every entrance, victory and aura a fighter can wear, sold or earned. */
const WORN = [
  ...new Map(
    [
      ...LOOK_ITEMS,
      ...REWARD_ITEMS,
      ...Object.entries(RAID_COSMETICS).map(([id, item]) => ({ ...item, id })),
    ]
      .filter(({ slot }) => SLOTS.includes(slot))
      .map(({ id, slot }) => [id, { id, slot } as Worn]),
  ).values(),
];
const STAGES: Stage[] = ["shop", "selection", "lobby"];
/** Every entrance and victory is in full swing. */
const MOMENTS = [900];

/**
 * The menus' stages are drawn by Phaser's Canvas renderer, the battle by
 * WebGL. The first battle gives Phaser's Graphics drawing methods of our own
 * (graphics-render.ts), for the whole page: on the way back to the Lobby the
 * Canvas renderer misread them, and Twin Spark was a pink block over the
 * stage (24 Dec 2026).
 */
test("a match leaves every worn piece on the menus' stages as it was", async ({
  page,
}) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 852, height: 393 });
  await canvasesInMemory(page);
  await holdStages(page);
  await openLobby(page);
  const round = async () => {
    // The Lobby's own fighter is made by then, and can rest.
    await expect(page.locator("#lobby-fighter-art")).toHaveClass(/is-ready/, {
      timeout: 60_000,
    });
    const all = [];
    for (const stage of STAGES)
      all.push(...(await photograph(page, stage, WORN, MOMENTS)));
    return all;
  };
  const fresh = await round();
  expect(fresh.filter((m) => m.threw || !m.ink)).toEqual([]);
  expect(fresh).toHaveLength(STAGES.length * WORN.length * MOMENTS.length);

  await page.evaluate(() =>
    (window as any).__room("pvp", { mode: "duel", phase: "playing" }),
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.click("#battle-menu");
  await page.click("#exit-room");
  await expect(page.locator("#lobby-play")).toBeVisible();

  const wrong = (await round())
    .filter((m) => m.threw || m.changed)
    .map(
      (m) =>
        `${m.stage} ${m.piece} at ${m.ms} ms: ` +
        (m.threw ?? `${m.changed} pixels differ, by up to ${m.largest}`),
    );
  expect(wrong).toEqual([]);
});
