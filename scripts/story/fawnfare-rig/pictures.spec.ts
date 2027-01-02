import { test, type Page } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Cell } from "../../../tests/visual/fawnfare-stage";

// Fawnfare's rig in every pose and view, through the game's own path
// (tests/visual/fawnfare-stage.ts). boards.py lays them out and crops.
const ROOT = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const STAGE = `/@fs${ROOT}/tests/visual/fawnfare-stage.ts`;
const OUT = resolve(ROOT, process.env.FAWN_OUT ?? "fawnfare-rig-shots");
const BG = "#cfdac4";

async function shot(page: Page, name: string, cells: Cell[], zoom: number) {
  await page.evaluate(() => document.querySelector("#fawn-stage")?.remove());
  await page.setViewportSize({
    width: Math.round(cells.length * 200 * zoom),
    height: Math.round(220 * zoom),
  });
  await page.evaluate(
    async ([url, o]) => (await import(/* @vite-ignore */ url)).showFawnStage(o),
    [
      STAGE,
      { cells, zoom, q: Math.max(1, Math.ceil(zoom)), background: BG },
    ] as const,
  );
  writeFileSync(`${OUT}/${name}.png`, await page.screenshot());
}

const MOVES = [
  ["stand", 0],
  ["walk", 0.16],
  ["walk", 0.48],
  ["hum", 0.2],
  ["headbutt", 0.25],
  ["headbutt", 0.45],
  ["rest", 0],
  ["hide", 1],
  ["peek", 0.5],
  ["sniff", 0.3],
  ["lookBack", 0.9],
] as const;

test("Fawnfare's rig pictures", async ({ page }) => {
  mkdirSync(OUT, { recursive: true });
  await page.route("**/fawnfare-pictures", (r) =>
    r.fulfill({
      contentType: "text/html",
      body: "<body style='margin:0'></body>",
    }),
  );
  await page.goto("/fawnfare-pictures");
  await page.evaluate("window.__name = (f) => f");
  for (const stage of ["newborn", "tuned"] as const) {
    // The approved whole picture beside the rig at rest, each view.
    for (const facing of ["down", "left", "up"] as const) {
      await shot(
        page,
        `rest-${stage}-${facing}`,
        [{ stage, facing, move: "stand", t: 0, reduced: true }],
        3,
      );
      const pic = await page.evaluate(
        async ([url, stage, facing]) =>
          (await import(/* @vite-ignore */ url)).compareWithPicture(
            stage,
            facing,
            3,
            48,
            "#cfdac4",
          ),
        [STAGE, stage, facing] as const,
      );
      writeFileSync(
        `${OUT}/approved-${stage}-${facing}.png`,
        Buffer.from(pic.picture.split(",")[1], "base64"),
      );
    }
    // Every pose, each view, enlarged.
    for (const facing of ["down", "left", "right", "up"] as const)
      await shot(
        page,
        `poses-${stage}-${facing}`,
        MOVES.map(([move, t]) => ({ stage, facing, move, t, time: 1 })),
        2,
      );
  }
  // Fight size: beside Pangrove and Mossloth, drawn by the champions' rig.
  const fight = (facing: "down" | "left"): Cell[] => [
    { champion: "pangrove", stage: "newborn", facing, move: "stand", t: 0 },
    { stage: "newborn", facing, move: "stand", t: 0, time: 1 },
    { stage: "newborn", facing, move: "walk", t: 0.16, time: 1 },
    { stage: "newborn", facing, move: "hum", t: 0.2, time: 1 },
    { stage: "newborn", facing, move: "headbutt", t: 0.45, time: 1 },
    { stage: "newborn", facing, move: "rest", t: 0, time: 1 },
    { stage: "tuned", facing, move: "walk", t: 0.12, time: 1 },
    { champion: "mossloth", stage: "newborn", facing, move: "stand", t: 0 },
  ];
  await shot(page, "fight-down", fight("down"), 0.5);
  await shot(page, "fight-left", fight("left"), 0.5);
});
