/**
 * DEMO ONLY: the Lobby (lineup and pet) and a duel frame at 667×375, at
 * each outline weight, stacked for comparison.
 */
import { test } from "@playwright/test";
import { mkdirSync, readFileSync } from "node:fs";
import { openLobby } from "../../tests/visual/helpers";
import { shopServer } from "../../tests/visual/shop-server";
import { SCENES, middayZone, phone, player } from "../app-store/scenes";

const OUT = "pr-shots/outline-demo";
const RAW = "test-results/outline-demo-raw";
const LEVELS = [1, 0.85, 0.7];
const duel = SCENES.find((s) => s.name === "duel")!;

async function lobby(page: import("@playwright/test").Page) {
  await shopServer(page, {
    pets: {
      pets: {
        sproutling: { adopted: true, trialUsed: true, powerUntil: null },
      },
      skins: ["pet-sproutling-grove"],
      active: "sproutling",
      wearing: { sproutling: "pet-sproutling-grove" },
    },
  });
  await openLobby(page);
  await phone(page);
  await page.waitForTimeout(2500);
}

test.beforeAll(() => {
  mkdirSync(OUT, { recursive: true });
  mkdirSync(RAW, { recursive: true });
});

for (const k of LEVELS)
  for (const [name, capture] of [
    ["lobby", lobby],
    ["duel", duel.capture],
  ] as const)
    test(`${name} at ${k}`, async ({ browser }) => {
      const context = await browser.newContext({
        viewport: { width: 667, height: 375 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true,
        timezoneId: middayZone(),
      });
      try {
        const page = await context.newPage();
        await page.addInitScript((k) => {
          (globalThis as any).__OUTLINE__ = k;
        }, k);
        await player(page);
        await capture(page);
        await page.screenshot({ path: `${RAW}/${name}-${k}.png` });
      } finally {
        await context.close();
      }
    });

test("stack the levels", async ({ browser }) => {
  const ctx = await browser.newContext({
    viewport: { width: 700, height: 400 },
    deviceScaleFactor: 1,
  });
  const p = await ctx.newPage();
  const src = (f: string) =>
    `data:image/png;base64,${readFileSync(`${RAW}/${f}`).toString("base64")}`;
  const label = (k: number) =>
    k === 1
      ? "1.0 (now)"
      : k === 0.85
        ? "0.85 (slightly thinner)"
        : "0.7 (thinner)";
  for (const name of ["lobby", "duel"]) {
    await p.setContent(
      `<!doctype html><html><body style="margin:0;background:#15121f;font:600 26px system-ui;color:#f4ecd8">${LEVELS.map(
        (k) =>
          `<div style="padding:14px 18px 6px">${name} · ${label(k)} · 667×375</div><img style="display:block;width:1334px;margin:0 18px" src="${src(`${name}-${k}.png`)}">`,
      ).join("")}<div style="height:16px"></div></body></html>`,
    );
    await p.screenshot({ path: `${OUT}/b-${name}-667.png`, fullPage: true });
  }
  await ctx.close();
});
