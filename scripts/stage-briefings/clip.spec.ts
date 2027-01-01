/**
 * A clip of a briefing opening for the first time, its button still loading, standing and leaving on its gold button:
 * OUT=<folder>, CLIP=wave (none: no clip). Frames and their times come from the
 * page itself; frames.txt is ffmpeg's list (-f concat).
 */
import { test, type CDPSession } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BRIEFINGS, openBriefing } from "./briefings";

const OUT = resolve(process.env.OUT ?? "test-results/stage-briefings-shots");
const name = process.env.CLIP;
/** The clip begins this long before the page, s. */
const LEAD_S = 0.3;
const SIZE = { name: "844x390", width: 844, height: 390, phone: true };

if (name)
  test(`${name} clip`, async ({ browser }) => {
    const dir = `${OUT}/clip-${name}`;
    mkdirSync(dir, { recursive: true });
    const briefing = BRIEFINGS.find((b) => b.name === name)!;
    const frames: { at: number; file: string }[] = [];
    let cdp!: CDPSession;
    const { page } = await openBriefing(browser, briefing, SIZE, "vi", {
      ready: async (page) => {
        await page.addInitScript(() => {
          // (The harness's room is briefed before a champion can be picked in
          // it, and the client says so: no player sees that.)
          addEventListener("DOMContentLoaded", () => {
            const style = document.createElement("style");
            style.textContent = "#toast { display: none !important }";
            document.head.append(style);
          });
          const look = () => {
            if (document.querySelector("#arena-overlay.is-sheet"))
              (window as any).__opened = Date.now() / 1000;
            else requestAnimationFrame(look);
          };
          look();
        });
        cdp = await page.context().newCDPSession(page);
        cdp.on("Page.screencastFrame", (f) => {
          const file = `${dir}/${String(frames.length).padStart(4, "0")}.jpg`;
          writeFileSync(file, Buffer.from(f.data, "base64"));
          frames.push({ at: f.metadata.timestamp!, file });
          void cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId });
        });
        await cdp.send("Page.startScreencast", {
          format: "jpeg",
          quality: 92,
          maxWidth: 1688,
          maxHeight: 780,
        });
      },
    });
    await page.locator(".bf-comic.is-drawn").waitFor({ timeout: 60_000 });
    const opened = await page.evaluate(() => (window as any).__opened);
    await page.waitForTimeout(3500);
    await page.locator("#raid-instructions").click();
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      const w = window as any;
      w.__snap = { ...w.__snap, phase: "countdown", remaining: 3 };
      w.__push();
    });
    await page.waitForTimeout(1500);
    await cdp.send("Page.stopScreencast");
    // From the last moment before the page.
    const shown = frames.filter(({ at }) => at > opened - LEAD_S);
    writeFileSync(
      `${dir}/frames.txt`,
      shown
        .map(
          (f, i) =>
            `file '${f.file}'\nduration ${((shown[i + 1]?.at ?? f.at + 0.3) - f.at).toFixed(4)}`,
        )
        .join("\n"),
    );
    console.log(name, shown.length, "frames");
    await page.close();
  });
