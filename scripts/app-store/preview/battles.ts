/**
 * Films a preview fight in the real client: opens the battle screen, then
 * pushes the fight's dumped snapshots (cast.ts, app-preview/dumps/) one per
 * filmed frame, as the server would send them. A replay, never a second
 * simulation, so the film is exactly the fight that was cast.
 */
import type { Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import {
  createRoom,
  openPlayPanel,
  pushUntilBattle,
} from "../../../tests/visual/helpers";
import type { Battle } from "./battle-sim";
import { OUT } from "./devices";

/** Opens the battle screen and loads the fight's snapshots into the page. */
export async function startBattle(page: Page, b: Battle, name: string) {
  const path = `${OUT}/dumps/${name}.json`;
  let snaps: unknown[];
  try {
    snaps = JSON.parse(readFileSync(path, "utf8"));
  } catch (e) {
    throw new Error(
      `no snapshots for fight "${name}" at ${path}: run cast.ts first (${e})`,
    );
  }
  await page.evaluate(
    (args) => (window as any).__room(...args),
    b.kind === "raid"
      ? ["raid", { boss: b.boss }]
      : ["pvp", { mode: b.mode, phase: "playing" }],
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  await page.evaluate(() => ((window as any).__previewSnaps = []));
  // In parts: one message of every snapshot can be too big for the page.
  for (let i = 0; i < snaps.length; i += 100)
    await page.evaluate(
      (part) => (window as any).__previewSnaps.push(...part),
      snaps.slice(i, i + 100),
    );
}

/** Shows snapshot `i` (clamped to the last). */
export async function show(page: Page, i: number) {
  await page.evaluate((i) => {
    const w = window as any;
    w.__snap = w.__previewSnaps[Math.min(i, w.__previewSnaps.length - 1)];
    w.__push();
  }, i);
}
