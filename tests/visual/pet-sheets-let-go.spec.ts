import { expect, test, type Browser, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { canvasesInMemory } from "./memory-canvases";

// A pet's parts are cut out of a sheet per view, nearly all of it empty
// (pets/pet-paint.ts). A part nobody showed kept its whole sheet in memory
// until the page closed (24 Dec), in Chromium with Google's test experiments
// on. Chrome tries experiments on some of its players, and Playwright turns
// them all off, so this test starts a browser of its own that has them
// (docs/network-performance.md, "A part kept its whole sheet").
//
// Read with its canvases in memory, in the whole Chromium: only there do kept
// sheets show. In the headless shell, which draws canvases on an emulated GPU
// as CI's does, memory grew as much without the fault as with it (Chromium
// 159, 31 Dec 2026; the numbers are in the same section).

const here = dirname(fileURLToPath(import.meta.url));
const src = (p: string) => "/@fs" + resolve(here, "../../apps/client/src", p);
const MB = 1024 * 1024;

/** MB each kind of the browser's processes holds (the page's, the GPU's…). */
async function heldByKind(browser: Browser) {
  const cdp = await browser.newBrowserCDPSession();
  const { processInfo } = await cdp.send("SystemInfo.getProcessInfo");
  await cdp.detach();
  const kinds: Record<string, number> = {};
  for (const { id, type } of processInfo)
    // (Shared memory is counted where the picture may be on the GPU.)
    for (const name of ["RssAnon", "RssShmem"])
      kinds[type] =
        (kinds[type] ?? 0) +
        Number(
          new RegExp(`${name}:\\s+(\\d+)`).exec(
            readFileSync(`/proc/${id}/status`, "utf8"),
          )?.[1] ?? 0,
        ) /
          1024;
  return kinds;
}
const total = (kinds: Record<string, number>) =>
  Object.values(kinds).reduce((sum, mb) => sum + mb, 0);

/**
 * The least the browser holds within `ms`, all its processes together: it
 * stops at `enough`. One reading is not what stays: a browser that draws
 * canvases on the GPU keeps what it drew with for some seconds, then lets
 * all of it go at once (docs/network-performance.md, the same section). A
 * sheet that a part keeps never goes, however long this waits.
 */
async function leastHeld(browser: Browser, page: Page, ms: number, enough = 0) {
  let least = Infinity;
  let kinds: Record<string, number> = {};
  const start = Date.now();
  do {
    await page.requestGC();
    await page.waitForTimeout(1500);
    const now = await heldByKind(browser);
    if (total(now) < least) [least, kinds] = [total(now), now];
  } while (least >= enough && Date.now() - start < ms);
  const seconds = ((Date.now() - start) / 1000).toFixed(0);
  const parts = Object.entries(kinds)
    .filter(([, mb]) => mb >= 1)
    .map(([kind, mb]) => `${kind} ${mb.toFixed(0)}`);
  return { mb: least, note: `${parts.join(", ")}; ${seconds} s` };
}

test("a painted pet keeps its parts, never the sheets they were cut from", async ({
  playwright,
  launchOptions,
  baseURL,
}, info) => {
  test.skip(process.platform !== "linux", "reads /proc");
  // One browser, up to a minute of waiting beside its painting.
  test.setTimeout(300_000);
  const browser = await playwright.chromium.launch({
    ...launchOptions,
    // The whole Chromium, not the headless shell Playwright takes for it.
    ...(launchOptions.executablePath ? {} : { channel: "chromium" }),
    ignoreDefaultArgs: ["--disable-field-trial-config"],
  });
  try {
    const page = await browser.newPage({ baseURL });
    await canvasesInMemory(page);
    await page.goto("/");
    const paint = (from: number, to: number) =>
      page.evaluate(
        async ({ paint, pets, from, to }) => {
          const { paintPetParts } = await import(paint);
          const { PET_SKIN_BY_ID } = await import(pets);
          let px = 0;
          for (const skin of Object.values(PET_SKIN_BY_ID).slice(from, to))
            for (const parts of Object.values(
              await paintPetParts(skin, 3.2),
            ) as { image: HTMLCanvasElement }[][])
              for (const { image } of parts)
                px += image.width * image.height * 4;
          return px;
        },
        {
          paint: src("pets/pet-paint.ts"),
          pets: "/@fs" + resolve(here, "../../packages/shared/src/pets.ts"),
          from,
          to,
        },
      );
    // The painter's code and what the browser keeps once to draw with come in
    // over the first pets. Sheets that were kept would come again with every
    // dozen, so the dozen after them is the one that counts.
    await paint(0, 14);
    const before = await leastHeld(browser, page, 15_000);
    const parts = (await paint(14, 26)) / MB;
    // Their sheets are over 400 MB: far from what the parts and the noise take.
    const room = parts * 2 + 120;
    const after = await leastHeld(browser, page, 45_000, before.mb + room);
    const line =
      `12 pets: parts ${parts.toFixed(0)} MB, memory ` +
      `${before.mb.toFixed(0)} → ${after.mb.toFixed(0)} MB ` +
      `(${before.note} → ${after.note})`;
    console.log(line);
    info.annotations.push({ type: "memory", description: line });
    expect(after.mb - before.mb, line).toBeLessThan(room);
  } finally {
    await browser.close();
  }
});
