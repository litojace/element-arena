// node sheet.cjs <lang> <out.jpg> [from] [to]: the labelled picture, today | A | B
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const [lang, out, from = 1, to = 10] = process.argv.slice(2);
const here = __dirname, client = here + "/wt1/apps/client";
const b64 = (f, mime) => `data:${mime};base64,${fs.readFileSync(f).toString("base64")}`;
const face = (name, file, weight, range = "") => `@font-face{font-family:"${name}";font-weight:${weight};src:url(${b64(file, "font/woff2")}) format("woff2");${range}}`;
const VI = "unicode-range:U+0102-0103,U+0110-0111,U+0128-0129,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+20AB;";
const fonts = path.join(client, "public/assets/fonts"), poster = path.join(client, "src/themes/poster/fonts");
const ROWS = [
  ["ch2.opening-reply", "Một người, một câu", "chương 2 · Tidefin · ban ngày"],
  ["ch2.opening-tidefin", "Một người, hai câu", "chương 2 · Tidefin · ban ngày"],
  ["ch1.planA-bulldoze", "Hai người nói", "chương 1 · Wombolder, Terradon"],
  ["ch2.slide-again", "Hét", "chương 2 · Flurry hét, Glacelle nói thường"],
  ["ch2.ending-everybody-leaves", "Nói nhỏ", "chương 2 · Tidelotl · hoàng hôn"],
  ["ch1.goodWhile-never-me", "Keeper nói", "chương 1 · Cragmuff (Keeper), Wombolder"],
  ["ch2.idol-halt", "Keeper hét", "chương 2 · Tidelotl · hoàng hôn"],
  ["ch4.nest-the-dreamer", "Cảnh đêm, ba bóng thoại", "chương 4 · Mystowl, Astrabun"],
  ["ch3.shadow-which-one", "Cảnh đêm, nói nhỏ", "chương 3 · Inkpurr"],
  ["ch3.maze-smudging", "Ba câu liền (khó nhất)", "chương 3 · Shadopus · ban đêm"],
].map((r, i) => [i + 1, ...r]).slice(from - 1, to);
const LANG = { vi: "tiếng Việt", en: "tiếng Anh", es: "tiếng Tây Ban Nha (dài nhất)" }[lang];
const COLS = [["today", "Hôm nay", "bản đang có trên nhánh các chương"], ["a", "A", "bầu dục, nét mảnh, hai câu nhập một"], ["b", "B", "thoi bo tròn, nét cọ, hai câu nối cổ"]];
const html = `<!doctype html><meta charset=utf8><style>
${face("Archivo", fonts + "/archivo-latin-wght-normal.woff2", "100 900")}
${face("Archivo", poster + "/archivo-vietnamese-wght-normal.woff2", "100 900", VI)}
body{margin:0;padding:36px;width:${3 * 1278 + 2 * 24}px;background:#f6efdc;color:#0d0d10;font:600 34px/1.35 Archivo}
h1{font-size:60px;font-weight:900;margin:0 0 6px}.sub{margin:0 0 30px}
.g{display:grid;grid-template-columns:repeat(3,1278px);gap:12px 24px}
.c b{font-size:56px;font-weight:900;margin-right:18px}.r{grid-column:1/-1;margin-top:20px}.r b{font-size:42px;font-weight:800;margin-right:16px}
img{display:block;width:1278px}</style>
<h1>Bóng thoại trong truyện tranh: hôm nay, A, B</h1>
<p class=sub>Chụp từ trình đọc truyện của game, màn hình 667×375, chụp ở tỉ lệ 2. Chữ ${LANG}. A và B là bản thử, chưa vào game.</p>
<div class=g>${COLS.map(([, n, d]) => `<div class=c><b>${n}</b>${d}</div>`).join("")}
${ROWS.map(([n, f, t, d]) => `<div class=r><b>${n}. ${t}</b>${d}</div>` + COLS.map(([k]) => `<img src="${b64(`${here}/out/${f}-${lang}-${k}.png`, "image/png")}">`).join("")).join("")}</div>`;
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 3954, height: 800 } });
  await p.setContent(html); await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: out, fullPage: true, type: "jpeg", quality: 93 });
  await b.close();
})();
