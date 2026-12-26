import { test, type Page } from "@playwright/test";
import { openLobby, skipTour } from "../../../tests/visual/helpers";
const OUT = "/tmp/claude-0/s/349819960629/scratchpad/boba/den";
const ME = "11111111-1111-4111-8111-111111111111";
const FRIENDS = [
  ["33333333-3333-4333-8333-333333333333", "Pal", "pyranda"],
  ["66666666-6666-4666-8666-666666666666", "Bo", "lumoth"],
  ["44444444-4444-4444-8444-444444444444", "Cy", "tidefin"],
];
const W = 864,
  H = 720,
  DPR = 1.25,
  FEET = 490,
  S0 = Math.max(W / 1600, H / 720);
// px (css) per room unit, the fighter's frame and the floor its feet are on (measured on an 844x390 phone).
const look = (scale: number, frame: number, floor: number) => {
  const z = scale / S0;
  return { z, dy: FEET - H - (floor - 720) * scale, f: frame * scale };
};
const solo = look(W / 1072, 393, 540),
  four = look(W / 1340, 358, 600);
const cam = (c: typeof solo) =>
  `transform: translateY(${c.dy}px) scale(${c.z}) !important;`;
const box = (c: typeof solo) =>
  `position: fixed !important; left: 0 !important; right: 0 !important; top: 0 !important; bottom: ${H - FEET - c.f * 0.0693}px !important; height: auto !important; width: auto !important; margin: 0 !important; padding: 0 !important;`;
const css = `
.lobby-layer::before, .lobby-layer::after, .lobby-backdrop::before, .lobby-backdrop::after, .lobby-stage::before, .lobby-stage::after { display: none !important; }
body > *:not(.lobby-layer) { visibility: hidden !important; }
.lobby-layer > *:not(.lobby-backdrop):not(.lobby-stage), .lobby-stage > *:not(.lobby-party), #lobby-invite, .lobby-party figcaption, .lobby-party output, .lobby-party button, .lobby-party .lobby-podium.is-open { display: none !important; }
.lobby-stage { position: static !important; transform: none !important; container-type: normal !important; }
#lobby-den { position: fixed !important; inset: 0 !important; }
#lobby-den > svg, #lobby-den > .den-plane { ${cam(solo)} }
.lobby-layer:has(.lobby-party[data-count="4"]) #lobby-den > :is(svg, .den-plane) { ${cam(four)} }
:root[data-ui="poster"] .lobby-layer .lobby-party { ${box(solo)} }
:root[data-ui="poster"] .lobby-layer .lobby-party > .lobby-fighter { --fighter-size: ${solo.f}px !important; }
:root[data-ui="poster"] .lobby-layer .lobby-party[data-count="4"] { ${box(four)} --tag-room: 0px !important; }
:root[data-ui="poster"] .lobby-layer .lobby-party[data-count="4"] > * { --member: ${four.f}px !important; --fighter-size: ${four.f}px !important; }
`;
async function sheet(page: Page, name: string, words: string) {
  const png = (await page.screenshot()).toString("base64");
  const p = await page.context().newPage();
  await p.setViewportSize({ width: 1080, height: 1920 });
  await p.goto(page.url());
  await p.evaluate(
    async ([png, words]) => {
      await Promise.all(
        ["400 90px Anton"].map((f) => document.fonts.load(f, words)),
      );
      document.body.innerHTML = `<div style="position:fixed;inset:0;z-index:99999;background:#0b0b0d"><img src="data:image/png;base64,${png}" style="position:absolute;left:0;top:430px;width:1080px;height:900px"><div style="position:absolute;left:0;right:0;top:422px;height:8px;background:#f4ead2"></div><div style="position:absolute;left:0;right:0;top:1330px;height:8px;background:#f4ead2"></div><div style="position:absolute;left:0;right:0;top:290px;text-align:center;font:400 92px/1.1 Anton;color:#f4ead2">${words}</div></div>`;
    },
    [png, words],
  );
  await p.waitForTimeout(300);
  await p.screenshot({
    path: `${OUT}/s-${name}.png`,
    clip: { x: 0, y: 0, width: 1080, height: 1920 },
    scale: "css",
  });
  await p.close();
}
for (const [den, words] of [
  ["club", "FINDING A PLACE."],
  ["tree", "TREEHOUSE"],
  ["beach", "BEACH HUT"],
  ["space", "SPACE DECK"],
  ["cabin", "THIS ONE."],
])
  test(den, async ({ browser }) => {
    const page = await (
      await browser.newContext({
        viewport: { width: W, height: H },
        deviceScaleFactor: DPR,
      })
    ).newPage();
    await skipTour(page);
    await page.addInitScript((den) => {
      (window as any).__dens = { den, owned: ["cabin", "roof", "space"] };
      localStorage.setItem("arena-featured-fighter", "mossloth");
    }, den);
    await openLobby(page);
    await page.addStyleTag({ content: css });
    await page.waitForTimeout(3000);
    await sheet(page, den, words);
    if (den !== "cabin") return;
    await page.evaluate(
      ([f, me]) =>
        (window as any).__sock.fire("party", {
          code: "PARTY9",
          leader: me,
          members: [
            { id: me, name: "tester", character: "mossloth", den: "cabin" },
            ...(f as any).map(([id, name, character]: any) => ({
              id,
              name,
              character,
            })),
          ],
        }),
      [FRIENDS, ME] as const,
    );
    await page.waitForTimeout(5000);
    console.log(
      await page.evaluate(() =>
        JSON.stringify([
          document.querySelector(".lobby-party")?.getAttribute("data-count"),
          ...[...document.querySelectorAll(".lobby-party > *")].map((e) => {
            const r = e.getBoundingClientRect();
            return [
              e.id,
              Math.round(r.x),
              Math.round(r.y),
              Math.round(r.width),
              Math.round(r.height),
            ];
          }),
        ]),
      ),
    );
    await sheet(page, "four", "...AND EVERYONE MOVED IN.");
  });
