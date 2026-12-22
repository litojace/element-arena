import { test, type Browser } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { DEN_KEEPER_IDS } from "../../packages/shared/src/den-keepers";
import { openLobby, settle, skipTour } from "./helpers";
import { ISLAND, setInsets } from "./ui-measure";
const OUT = process.env.KEEPER_OUT! + "/pics";
mkdirSync(OUT, { recursive: true });
const ME = "11111111-1111-4111-8111-111111111111",
  LEAD = "44444444-4444-4444-8444-444444444444";
const pets = [
  "pet-quillpup-dragonling",
  "pet-shellkin-nebula",
  "pet-sproutling-aurora",
  "pet-sproutling-classic",
];
const seats = (den: string) => [
  {
    id: LEAD,
    name: "Mochi",
    character: "tidefin",
    den,
    keepers: DEN_KEEPER_IDS,
    pet: pets[0],
  },
  { id: ME, name: "tester", character: "voltkit", pet: pets[1] },
  {
    id: "33333333-3333-4333-8333-333333333333",
    name: "Pal",
    character: "pyranda",
    pet: pets[2],
  },
  {
    id: "66666666-6666-4666-8666-666666666666",
    name: "Bo",
    character: "lumoth",
    pet: pets[3],
  },
];
const SIZES = [
  { width: 667, height: 375, phone: true, island: false },
  { width: 852, height: 393, phone: true, island: true },
  { width: 1440, height: 900, phone: false, island: false },
];
async function open(
  browser: Browser,
  s: (typeof SIZES)[number],
  lang: string,
  dsf = 2,
) {
  const context = await browser.newContext({
    viewport: { width: s.width, height: s.height },
    isMobile: s.phone,
    hasTouch: s.phone,
    deviceScaleFactor: dsf,
  });
  const page = await context.newPage();
  await skipTour(page);
  await page.addInitScript(
    ({ k, lang }) => {
      (window as any).__keepers = { friends: k, away: [] };
      localStorage.setItem("ea-locale", lang);
    },
    { k: DEN_KEEPER_IDS as any, lang },
  );
  await openLobby(page);
  if (s.island) await setInsets(page, ISLAND);
  return { context, page };
}
for (const s of SIZES)
  for (const lang of ["en", "vi"])
    test(`pic ${s.width} ${lang}`, async ({ browser }) => {
      const { context, page } = await open(browser, s, lang);
      const name = `${s.width}x${s.height}-${lang}`;
      await page.waitForTimeout(1200);
      await settle(page);
      await page.locator('.dk[data-keeper="tidewyrm"]').click();
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/${name}-alone.png` });
      await page.evaluate(
        (m) =>
          (window as any).__sock.fire("party", {
            code: "P9",
            leader: m[0].id,
            members: m,
            room: null,
            invites: [],
          }),
        seats("roof") as any,
      );
      // Past the "joined your party" note.
      await page.waitForTimeout(6000);
      await settle(page);
      await page.screenshot({ path: `${OUT}/${name}-party-of-4.png` });
      await context.close();
    });
test("clip", async ({ browser }) => {
  const { context, page } = await open(browser, SIZES[1], "en", 2);
  await page.waitForTimeout(1500);
  const dir = OUT + "/frames";
  mkdirSync(dir, { recursive: true });
  const cdp = await context.newCDPSession(page);
  const list: { f: string; t: number }[] = [];
  cdp.on("Page.screencastFrame", (e: any) => {
    const f = `${dir}/${String(list.length).padStart(4, "0")}.jpg`;
    writeFileSync(f, Buffer.from(e.data, "base64"));
    list.push({ f, t: e.metadata.timestamp });
    void cdp.send("Page.screencastFrameAck", { sessionId: e.sessionId });
  });
  await cdp.send("Page.startScreencast", {
    format: "jpeg",
    quality: 92,
    maxWidth: 1704,
    maxHeight: 786,
  });
  await page.waitForTimeout(3000);
  for (const id of [
    "tidewyrm",
    "grumblecrag",
    "somnara",
    "storm-twins",
    "emberwing",
    "gloomshade",
    "prismatail",
  ]) {
    await page.locator(`.dk[data-keeper="${id}"]`).click({ force: true });
    await page.waitForTimeout(2900);
  }
  await cdp.send("Page.stopScreencast");
  writeFileSync(
    dir + "/list.txt",
    list
      .map(
        (x, i) =>
          `file '${x.f}'\nduration ${((list[i + 1]?.t ?? x.t + 0.05) - x.t).toFixed(4)}`,
      )
      .join("\n"),
  );
  execFileSync("ffmpeg", [
    "-y",
    "-loglevel",
    "error",
    "-f",
    "concat",
    "-safe",
    "0",
    "-i",
    dir + "/list.txt",
    "-vf",
    "fps=30,scale=1280:-2",
    "-c:v",
    "libx264",
    "-crf",
    "20",
    "-pix_fmt",
    "yuv420p",
    OUT + "/keepers-in-your-den.mp4",
  ]);
  console.log("frames", list.length);
  await context.close();
});
