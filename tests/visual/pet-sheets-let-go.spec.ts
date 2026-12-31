import { expect, test, type Browser, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { canvasesInMemory } from "./memory-canvases";
import {
  PET_CAST,
  type PetCast,
} from "../../apps/client/src/pet-redesign/in-use";

// A pet's parts are cut out of a sheet per view, nearly all of it empty
// (pets/pet-paint.ts). A part nobody showed kept its whole sheet in memory
// until the page closed (24 Dec), in Chromium with Google's test experiments
// on. Chrome tries experiments on some of its players, and Playwright turns
// them all off, so this test starts a browser of its own that has them
// (docs/network-performance.md, "A part kept its whole sheet").
//
// The reading that is judged has its canvases in memory, in the whole
// Chromium: only there do kept sheets show. Chromium 159, 31 Dec 2026, the
// second dozen pets, version 1's / 2.0's: in memory they grew 99-139 /
// 112-138 MB, with their sheets kept 641-655 / 650-691 MB. In the headless
// shell, which draws canvases on an emulated GPU as CI's does, they grew
// 211-268 / 241-277 MB with the sheets kept or not: its GPU's own store.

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

/** How a reading is taken. */
interface Way {
  cast: PetCast;
  /** What it is, for the log. */
  name: string;
  /** Canvases in memory, where kept sheets show, or as the browser has them. */
  inMemory: boolean;
  /** Undo finishDrawing on purpose: the parts keep their sheets. */
  keepSheets?: boolean;
  /** How long the memory may take to fall (ms). */
  patience: number;
}

/**
 * Paint two dozen pets in a browser of their own, and say what it holds after
 * each. What the browser keeps once to draw with (a GPU's own store fills
 * over the first dozen, for either cast) is not what is asked: sheets that
 * were kept would come again with every dozen, so the second is the one that
 * counts.
 */
async function paintTwoDozen(
  launch: () => Promise<Browser>,
  baseURL: string | undefined,
  { cast, name, inMemory, keepSheets, patience }: Way,
) {
  const browser = await launch();
  const page = await browser.newPage({ baseURL });
  if (inMemory) await canvasesInMemory(page);
  if (keepSheets)
    await page.addInitScript(() => {
      // finishDrawing's own draw, each part into one pixel, does nothing.
      const { prototype } = CanvasRenderingContext2D;
      const draw = prototype.drawImage as (...args: unknown[]) => void;
      prototype.drawImage = function (this: unknown, ...args: unknown[]) {
        if (args.length === 5 && args[3] === 1 && args[4] === 1) return;
        draw.apply(this, args);
      } as typeof prototype.drawImage;
    });
  await page.addInitScript(
    (cast) => ((window as { __petCast?: PetCast }).__petCast = cast),
    cast,
  );
  await page.goto("/");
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
  // (The painter's code and the first pets' leftovers aren't measured.)
  await paint(0, 2);
  const start = await leastHeld(browser, page, 0);
  await paint(2, 14);
  const first = await leastHeld(browser, page, 0);
  const before = await leastHeld(browser, page, 15_000);
  const parts = (await paint(14, 26)) / MB;
  // Their sheets are over 400 MB: far from what the parts and the noise take.
  const room = parts * 2 + 120;
  const after = await leastHeld(browser, page, patience, before.mb + room);
  await browser.close();
  const line =
    `${cast}, ${name}, 12 pets: parts ${parts.toFixed(0)} MB, memory ` +
    `${before.mb.toFixed(0)} → ${after.mb.toFixed(0)} MB ` +
    `(${before.note} → ${after.note}); the 12 before them, read at once: ` +
    `${start.mb.toFixed(0)} → ${first.mb.toFixed(0)} MB ` +
    `(${start.note} → ${first.note})`;
  console.log(line);
  return { grew: after.mb - before.mb, room, line };
}

test("a painted pet keeps its parts, never the sheets they were cut from", async ({
  playwright,
  launchOptions,
  baseURL,
}, info) => {
  test.skip(process.platform !== "linux", "reads /proc");
  // Five browsers, each up to a minute of waiting beside its painting.
  test.setTimeout(900_000);
  const launch = (whole: boolean) => () =>
    playwright.chromium.launch({
      ...launchOptions,
      // The whole Chromium, not the headless shell Playwright takes for it:
      // in the shell (159) keeping the sheets on purpose changes nothing.
      ...(whole && !launchOptions.executablePath
        ? { channel: "chromium" }
        : {}),
      ignoreDefaultArgs: ["--disable-field-trial-config"],
    });
  const measure = async (way: Way) => {
    const read = await paintTwoDozen(launch(way.inMemory), baseURL, way);
    info.annotations.push({ type: "memory", description: read.line });
    return read;
  };
  // Only measured, for the log: version 1's pets on the same machine, both
  // casts where the browser draws canvases as it likes, and what this
  // browser reads when the sheets are kept on purpose.
  const cast = PET_CAST.sproutling;
  const memory = { name: "canvases in memory", inMemory: true };
  const usual = { name: "the usual browser", inMemory: false };
  const patience = 15_000;
  const others = [
    await measure({ ...memory, cast: "classic", patience }),
    await measure({ ...usual, cast: "classic", patience }),
    await measure({ ...usual, cast: "new", patience }),
    await measure({
      ...memory,
      name: "sheets kept on purpose",
      cast,
      patience,
      keepSheets: true,
    }),
  ];
  const { grew, room, line } = await measure({
    ...memory,
    cast,
    patience: 45_000,
  });
  expect(grew, [line, ...others.map((o) => o.line)].join("\n")).toBeLessThan(
    room,
  );
});
