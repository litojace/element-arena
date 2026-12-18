/**
 * The boards that go to the owner (docs/story/fawnfare/): one per option
 * (its turnaround at each stage, then the court, the Plaza and the comic
 * page as taken by the other specs) and one that sets the three newborns
 * beside the Nature champions. Laid out in the client's page, so the
 * captions are in Poster's fonts and pass the fallback check. Run after the
 * scenes and the sheets:
 *
 *   npx tsx scripts/story/fawnfare/sheet.ts <dir>
 *   npx tsx scripts/story/fawnfare/lineup.ts <dir>/lineup-<view>.png <view> 1.5
 *   FAWN_OUT=<dir> npx playwright test --config … boards.spec.ts
 *
 * Every picture on a board is taken from the game's own drawing (CLAUDE.md,
 * "Pictures for the owner to approve look like the game").
 */
import { test } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";
import { openLobby } from "../../../../tests/visual/helpers";
import { assertNoFontFallback } from "../../../../tests/visual/font-fallback";
import { OPTIONS, type OptionId } from "../options";

const OUT = process.env.FAWN_OUT ?? "fawnfare-shots";
const SHEETS = process.env.FAWN_SHEETS ?? OUT;
const png = (file: string) => {
  if (!existsSync(file))
    throw new Error(`boards: missing ${file}; run the scenes and sheets first`);
  return "data:image/png;base64," + readFileSync(file).toString("base64");
};

/** What each option is, in a line, for the board's head. */
const IDEA: Record<OptionId, { en: string; vi: string }> = {
  birchling: {
    en: "Birch bark and a collar of new leaves. Its fawn spots are the birch's dark marks; its buds are pale bark with green tips; its tail is one leaf.",
    vi: "Vỏ bạch dương và cổ áo lá non. Đốm hươu là vệt sẫm của vỏ bạch dương; hai mầm sừng màu vỏ cây, đầu xanh; đuôi là một chiếc lá.",
  },
  fernfawn: {
    en: "Moss and fern. Leaf ears, clover spots, a mane of leaves down its spine, and buds that are fern fiddleheads, still curled.",
    vi: "Rêu và dương xỉ. Tai là lá, đốm hình cỏ ba lá, bờm lá dọc sống lưng, hai mầm sừng là đọt dương xỉ còn cuộn.",
  },
  chime: {
    en: "Warm fawn bark. One antler, a real tuning fork, grows from the middle of its brow; a ruff of round leaves; a bell-flower tail that chimes.",
    vi: "Vỏ cây màu hươu ấm. Một chiếc sừng là âm thoa thật mọc giữa trán; cổ áo lá tròn; đuôi là hoa chuông kêu leng keng.",
  },
};

const CSS = `
  body { margin: 0; }
  #fawn-board { position: fixed; inset: 0; z-index: 999999; overflow: auto; background: var(--paper); color: var(--ink);
    font-family: var(--font-body); padding: 18px; width: 1600px; box-sizing: border-box; }
  #fawn-board h1 { margin: 0 0 4px; font: 400 34px / 1.25 var(--font-display); letter-spacing: .03em; text-transform: uppercase; padding-top: .15em; }
  #fawn-board .tag { display: inline-block; background: var(--el-nature); color: var(--ink); border: 3px solid var(--ink);
    font: 400 15px / 1.3 var(--font-display); letter-spacing: .06em; text-transform: uppercase; padding: 2px 8px; margin-right: 8px; }
  #fawn-board p { margin: 4px 0 2px; font: 600 16px / 1.4 var(--font-body); max-width: 1500px; color: var(--ink); }
  #fawn-board p[lang="vi"] { color: color-mix(in oklab, var(--ink) 75%, var(--paper)); }
  #fawn-board h2 { margin: 18px 0 6px; font: 400 20px / 1.3 var(--font-display); letter-spacing: .05em; text-transform: uppercase; padding-top: .1em; }
  #fawn-board .row { display: flex; gap: 12px; align-items: flex-start; }
  #fawn-board figure { margin: 0; }
  #fawn-board figure img { display: block; border: 3px solid var(--ink); }
  #fawn-board img.zoom { image-rendering: pixelated; }
  #fawn-board figcaption { font: 600 13px / 1.35 var(--font-body); padding: 4px 2px 0; max-width: 780px; }
`;

async function board(
  browser: import("@playwright/test").Browser,
  html: string,
  file: string,
) {
  const context = await browser.newContext({
    viewport: { width: 1600, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  await openLobby(page);
  await page.evaluate(
    async ([css, html]) => {
      const style = document.createElement("style");
      style.textContent = css;
      document.head.append(style);
      const el = document.createElement("div");
      el.id = "fawn-board";
      el.innerHTML = html;
      document.body.append(el);
      await Promise.all([...el.querySelectorAll("img")].map((i) => i.decode()));
      await document.fonts.ready;
    },
    [CSS, html],
  );
  await assertNoFontFallback(page, file, { root: "#fawn-board" });
  const height = await page.evaluate(
    () => document.getElementById("fawn-board")!.scrollHeight,
  );
  await page.setViewportSize({ width: 1600, height });
  await page.screenshot({ path: `${OUT}/${file}.png` });
  await context.close();
}

for (const id of Object.keys(OPTIONS) as OptionId[])
  test(`board ${id}`, async ({ browser }) => {
    test.setTimeout(240_000);
    const o = OPTIONS[id];
    const html = `
      <h1><span class="tag">Option ${o.letter}</span>Fawnfare · ${o.name}</h1>
      <p>${IDEA[id].en}</p><p lang="vi">${IDEA[id].vi}</p>
      <p>Design for approval, not in the game. Drawn in the champions' own art kit at their line weight (0.8).
      Every option has the tuning fork on its face: a pale yoke across the brow between the buds, and a blaze down the nose for the stem.</p>
      <h2>From the front, the side and behind · newborn (the finale), after “DO!” (the Plaza), grown (a look ahead)</h2>
      <figure><img src="${png(`${SHEETS}/${o.letter}-${id}.png`)}" style="width:1280px"></figure>
      <h2>Its faces · calm, curious, scared, happy, determined, humming, and a blink (for the motion comics)</h2>
      <figure><img src="${png(`${SHEETS}/${o.letter}-${id}-faces.png`)}" style="width:1268px"></figure>
      <h2>On a court at battle size, beside two champions in a live duel (844 × 390 phone)</h2>
      <div class="row">
        <figure><img src="${png(`${OUT}/court-${id}.png`)}" style="width:844px">
        <figcaption>The real court and HUD; Mossloth (you) and Auralynx from the battle rig; Fawnfare at your heels, newborn, side view facing your way.</figcaption></figure>
        <figure><img class="zoom" src="${png(`${OUT}/court-${id}-zoom.png`)}" style="width:680px">
        <figcaption>The same picture enlarged, pixels as the phone shows them (nothing redrawn).</figcaption></figure>
      </div>
      <h2>In the Plaza after the story, by the fountain</h2>
      <div class="row">
        <figure><img src="${png(`${OUT}/plaza-${id}.png`)}" style="width:844px">
        <figcaption>The running Plaza at midday; you as Auralynx; Fawnfare (after “DO!”) drawn in the Plaza's own canvas at a fighter's scale.</figcaption></figure>
        <figure><img class="zoom" src="${png(`${OUT}/plaza-${id}-zoom.png`)}" style="width:680px">
        <figcaption>The same picture enlarged, pixels as the phone shows them.</figcaption></figure>
      </div>
      <h2>In the comic: the finale, page 3 (English, then Vietnamese)</h2>
      <div class="row">
        <figure><img src="${png(`${OUT}/comic-${id}-en.png`)}" style="width:774px"></figure>
        <figure><img src="${png(`${OUT}/comic-${id}-vi.png`)}" style="width:774px"></figure>
      </div>
      <h2>Panel 1 as it plays in the motion comic: calm, then curious, then scared, its buds ringing</h2>
      <div class="row">
        <figure><img src="${png(`${OUT}/comic-${id}-frame1.png`)}" style="width:420px"><figcaption>Frame 1 · calm</figcaption></figure>
        <figure><img src="${png(`${OUT}/comic-${id}-frame2.png`)}" style="width:420px"><figcaption>Frame 2 · curious: head tilted, one ear up, “hm?”</figcaption></figure>
        <figure><img src="${png(`${OUT}/comic-${id}-frame3.png`)}" style="width:420px"><figcaption>Frame 3 · scared: ears down, buds ringing, “hm?!”</figcaption></figure>
      </div>
      <p>Panels: Pangrove finds it, its buds ring; Terradon remembers who planted it while it hums; its first tussle lands: DO!</p>`;
    await board(browser, html, `board-${o.letter}-${id}`);
  });

test("board compare", async ({ browser }) => {
  test.setTimeout(240_000);
  const html = `
    <h1><span class="tag">Fawnfare</span>Three options beside the Nature champions</h1>
    <p>The newborn of each option (A Birchling, B Fernfawn, C Chime), then Pangrove, Mossloth and Terradon, each drawn by its own renderer at one scale.
    It stands as tall as a champion, as the world bible asks.</p>
    <h2>Front</h2><figure><img src="${png(`${SHEETS}/lineup-down.png`)}" style="width:1500px"></figure>
    <h2>Side</h2><figure><img src="${png(`${SHEETS}/lineup-left.png`)}" style="width:1500px"></figure>
    <h2>Behind</h2><figure><img src="${png(`${SHEETS}/lineup-up.png`)}" style="width:1500px"></figure>`;
  await board(browser, html, "board-0-compare");
});
