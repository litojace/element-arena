/**
 * The accent clip's pictures: a card a character, version and line.
 *
 *   node scripts/story-voices/accent-cards.mjs <stills folder> <cards folder>
 *
 * The stills (voltkit.png…) are frames of the film. Words for the owner are
 * in Vietnamese, the lines in the film's English.
 */
import { mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { chromium } from "playwright";

const VERSIONS = [
  "Bản đang dùng",
  "Cùng giọng, phát âm kiểu Mỹ",
  "Như số 1, ít chỉnh tiếng hơn",
  "Một giọng Mỹ khác",
  "Giọng mới, tạo từ lời mô tả",
];

const [stills, folder] = process.argv.slice(2);
if (!folder)
  throw new Error("accent-cards.mjs: <stills folder> <cards folder>");
mkdirSync(folder, { recursive: true });
const { characters, lines } = JSON.parse(
  readFileSync(new URL("film-voices.json", import.meta.url), "utf8"),
);
const FONTS = new URL(
  "../../apps/client/src/themes/poster/fonts/",
  import.meta.url,
);
const data = (file, type) =>
  `data:${type};base64,${readFileSync(file).toString("base64")}`;
const face = (family, weight, subsets) =>
  subsets
    .map((subset) => {
      const name = family.toLowerCase();
      const file = new URL(`${name}-${subset}-${weight}-normal.woff2`, FONTS);
      const range =
        subset === "vietnamese"
          ? "unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB;"
          : "";
      return `@font-face{font-family:${family};font-weight:${weight};src:url(${data(file, "font/woff2")});${range}}`;
    })
    .join("");

const page = await (
  await chromium.launch({ executablePath: process.env.PW_CHROMIUM })
).newPage({
  viewport: { width: 1080, height: 1350 },
});
for (const [who, person] of Object.entries(characters)) {
  const still = data(resolve(stills, `${who}.png`), "image/png");
  for (const [version, label] of VERSIONS.entries())
    for (const name of person.lines) {
      await page.setContent(`<style>
        ${face("Oswald", 700, ["latin", "vietnamese"])}
        body{margin:0;width:1080px;height:1350px;overflow:hidden;background:#0b0b0d;color:#fff4d6;font-family:Oswald;font-weight:700}
        .still{position:absolute;inset:330px 0 0;background:url(${still}) 50% 62%/1080px auto}
        .top{position:absolute;inset:0 0 auto;height:330px;display:flex;align-items:center;gap:44px;padding:0 56px;box-sizing:border-box}
        .no{flex:none;width:210px;height:210px;display:grid;place-items:center;background:#fff4d6;color:#0b0b0d;font-size:168px;line-height:1}
        .who{font-size:84px;line-height:1.25;text-transform:uppercase}
        .label{font-size:46px;line-height:1.4}
        .line{position:absolute;inset:auto 0 44px;text-align:center;font-size:60px;line-height:1.3;padding:0 50px;-webkit-text-stroke:12px #0b0b0d;paint-order:stroke fill}
      </style><div class="still"></div>
      <div class="top"><div class="no">${version}</div><div><div class="who">${who}</div><div class="label">${label}</div></div></div>
      <div class="line">${lines[name].text}</div>`);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: join(folder, `${version}-${name}.png`) });
    }
}
await page.context().browser().close();
