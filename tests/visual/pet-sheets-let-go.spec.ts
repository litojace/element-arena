import { expect, test, type Browser } from "@playwright/test";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// A pet's parts are cut out of a sheet per view, nearly all of it empty
// (pets/pet-paint.ts). A part nobody showed kept its whole sheet in memory
// until the page closed (24 Dec), in Chromium with Google's test experiments
// on. Chrome tries experiments on some of its players, and Playwright turns
// them all off, so this test starts a browser of its own that has them
// (docs/network-performance.md, "A part kept its whole sheet").

const here = dirname(fileURLToPath(import.meta.url));
const src = (p: string) => "/@fs" + resolve(here, "../../apps/client/src", p);
const MB = 1024 * 1024;

/** MB the browser's own processes hold, all together (its GPU's too). */
async function held(browser: Browser) {
  const cdp = await browser.newBrowserCDPSession();
  const { processInfo } = await cdp.send("SystemInfo.getProcessInfo");
  await cdp.detach();
  let kb = 0;
  for (const { id } of processInfo)
    // (Shared memory is counted where the picture may be on the GPU.)
    for (const name of ["RssAnon", "RssShmem"])
      kb += Number(
        new RegExp(`${name}:\\s+(\\d+)`).exec(
          readFileSync(`/proc/${id}/status`, "utf8"),
        )?.[1] ?? 0,
      );
  return kb / 1024;
}

test("a painted pet keeps its parts, never the sheets they were cut from", async ({
  playwright,
  launchOptions,
  baseURL,
}, info) => {
  test.skip(process.platform !== "linux", "reads /proc");
  const browser = await playwright.chromium.launch({
    ...launchOptions,
    ignoreDefaultArgs: ["--disable-field-trial-config"],
  });
  const page = await browser.newPage({ baseURL });
  await page.goto("/");
  // The painter's code and the first pet's leftovers aren't what is measured.
  const paint = (from: number, to: number) =>
    page.evaluate(
      async ({ paint, pets, from, to }) => {
        const { paintPetParts } = await import(paint);
        const { PET_SKIN_BY_ID } = await import(pets);
        let px = 0;
        for (const skin of Object.values(PET_SKIN_BY_ID).slice(from, to))
          for (const parts of Object.values(await paintPetParts(skin, 3.2)) as {
            image: HTMLCanvasElement;
          }[][])
            for (const { image } of parts) px += image.width * image.height * 4;
        return px;
      },
      {
        paint: src("pets/pet-paint.ts"),
        pets: "/@fs" + resolve(here, "../../packages/shared/src/pets.ts"),
        from,
        to,
      },
    );
  const settled = async () => {
    await page.requestGC();
    await page.waitForTimeout(1500);
    return held(browser);
  };
  await paint(0, 2);
  const before = await settled();
  const parts = (await paint(2, 14)) / MB;
  const after = await settled();
  const line = `12 pets: parts ${parts.toFixed(0)} MB, memory ${before.toFixed(0)} → ${after.toFixed(0)} MB`;
  info.annotations.push({ type: "memory", description: line });
  console.log(line);
  // Their sheets are over 400 MB: far from what the parts and the noise take.
  expect(after - before, line).toBeLessThan(parts * 2 + 120);
  await browser.close();
});
