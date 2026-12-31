/**
 * A clip of each design opening, standing and leaving on its gold button:
 * DESIGN=a|b, OUT=<folder>, CLIP=wave (none: no clip). Frames and their times come from the
 * page itself; frames.txt is ffmpeg's list (-f concat).
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { BRIEFINGS, openBriefing } from "./briefings";

const OUT = resolve(process.env.OUT ?? "briefing-2-0-shots");
const design = process.env.DESIGN ?? "a";
const name = process.env.CLIP;
const SIZE = { name: "844x390", width: 844, height: 390, phone: true };

if (name)
  test(`${name} ${design} clip`, async ({ browser }) => {
    const dir = `${OUT}/clip-${name}-${design}`;
    mkdirSync(dir, { recursive: true });
    const briefing = BRIEFINGS.find((b) => b.name === name)!;
    const { page } = await openBriefing(browser, briefing, SIZE, "vi", {
      ready: (page) =>
        page.addInitScript(
          (id) => localStorage.setItem("ea-briefing", id),
          design,
        ),
    });
    await page.locator(".bf-comic.is-drawn").waitFor({ timeout: 60_000 });
    const phase = (change: object) =>
      page.evaluate((change) => {
        const w = window as any;
        w.__snap = { ...w.__snap, ...change };
        w.__push();
      }, change);
    // Away and back, so the clip has the page opening.
    await phase({ phase: "paused" });
    await page.waitForTimeout(800);
    const cdp = await page.context().newCDPSession(page);
    const frames: { at: number; file: string }[] = [];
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
    await phase({ phase: "briefing" });
    await page.waitForTimeout(4500);
    await page.locator("#raid-instructions").click();
    await page.waitForTimeout(500);
    await phase({ phase: "countdown", remaining: 3 });
    await page.waitForTimeout(1500);
    await cdp.send("Page.stopScreencast");
    writeFileSync(
      `${dir}/frames.txt`,
      frames
        .map(
          (f, i) =>
            `file '${f.file}'\nduration ${((frames[i + 1]?.at ?? f.at + 0.3) - f.at).toFixed(4)}`,
        )
        .join("\n"),
    );
    console.log(name, design, frames.length, "frames");
    await page.close();
  });
