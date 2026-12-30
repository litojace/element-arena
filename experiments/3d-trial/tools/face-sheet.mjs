// Every mood of a Voltkit's face and every sound his mouth makes, close up and labeled.
//   node tools/face-sheet.mjs <out.png> [moods|sounds|<mood>,<mood>] [view] [zoom:height]     (HERO=b for another)
import { launch, serve } from "./stills.mjs";

const [, , out, what = "moods", view = "-22,8", near = "1.9:.88"] = process.argv;
const MOODS = ["calm", "throwing", "straining", "gathering", "shouting", "hurt", "cheering", "excited", "cheeky", "sleepy", "sweet", "surprised", "sad", "cross"];
const SOUNDS = { shut: "M B P", ah: "A", ee: "E I", oh: "O", oo: "U W", ff: "F V", ll: "L T D N", ss: "S Z CH" };
const [zoom, y] = near.split(":").map(Number);
const cells = what === "sounds" ? Object.entries(SOUNDS).map(([says, name]) => ({ says, name })) : (what === "moods" ? MOODS : what.split(",")).map((mood) => ({ mood, name: mood }));

const web = await serve(),
  browser = await launch(),
  page = await browser.newPage({ viewport: { width: 1760, height: 900 } });
page.on("pageerror", (e) => console.log("page error:", e.message));
page.on("console", (m) => m.type() === "error" && !/404/.test(m.text()) && console.log(m.text().slice(0, 1500)));
await page.goto(`${web.url}/studio.html?hero=${process.env.HERO ?? "anime"}`);
await page.waitForFunction("window.ready", null, { timeout: 60000 });
const pictures = [];
for (const c of cells)
  pictures.push(
    await page.evaluate(
      ([view, o]) => (window.studio(view, "idle", 0, 440, o), document.querySelector("canvas").toDataURL()),
      [view, { mood: c.mood, says: c.says, zoom, y }],
    ),
  );
const label = (s) => `<figcaption>${s.toUpperCase()}</figcaption>`;
await page.setContent(`<style>@font-face{font-family:Anton;src:url(${web.url}/fonts/anton-latin-400-normal.woff2)}
body{margin:0;padding:8px;background:#22303a;display:grid;grid-template-columns:repeat(4,1fr);gap:8px}figure{margin:0}img{width:100%;display:block}
figcaption{font:26px/1.5 Anton;color:#f4ead5;text-align:center}</style>${pictures.map((p, i) => `<figure><img src="${p}">${label(cells[i].name)}</figure>`).join("")}`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out, fullPage: true });
await browser.close();
web.close();
