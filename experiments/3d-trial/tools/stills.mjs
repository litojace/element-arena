// Stills of the hero on the studio's plain stage.
// HERO=a for version A.
//   node tools/stills.mjs <out.png> <size> <view:clip:time[:eyes:mouth[:zoom:y]]> ...
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
const { chromium } = createRequire(
  new URL("../../../package.json", import.meta.url),
)("playwright");

export async function serve() {
  const root = new URL("../dist/", import.meta.url).pathname;
  const types = {
    html: "text/html",
    js: "text/javascript",
    css: "text/css",
    webp: "image/webp",
    png: "image/png",
    glb: "model/gltf-binary",
    woff2: "font/woff2",
    mp3: "audio/mpeg",
    m4a: "audio/mp4",
  };
  const s = createServer(async (q, r) => {
    const f = decodeURIComponent(q.url.split("?")[0]).replace(
      /^\/$/,
      "/index.html",
    );
    try {
      const b = await readFile(root + f);
      r.writeHead(200, {
        "content-type": types[f.split(".").pop()] ?? "application/octet-stream",
      }).end(b);
    } catch {
      r.writeHead(404).end();
    }
  });
  await new Promise((ok) => s.listen(0, ok));
  return {
    url: `http://localhost:${s.address().port}`,
    close: () => s.close(),
  };
}

export const uri = (f) =>
  `data:image/png;base64,${readFileSync(f).toString("base64")}`;
/** The 2D drawing from one side: down, left, right or up. */
export const flat = (v) =>
  uri(new URL(`../reference/2d-${v}.png`, import.meta.url));

export const launch = () =>
  chromium.launch({
    executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium",
    args: [
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--ignore-gpu-blocklist",
    ],
  });

if (import.meta.url === `file://${process.argv[1]}`) {
  const [, , out, size, ...shots] = process.argv;
  const web = await serve(),
    browser = await launch();
  const page = await browser.newPage();
  page.on(
    "console",
    (m) =>
      ["error", "warning"].includes(m.type()) &&
      !/GPU stall|GL Driver/.test(m.text()) &&
      console.log(m.text().slice(0, 1500)),
  );
  page.on("pageerror", (e) => console.log("page error:", e.message));
  await page.goto(`${web.url}/studio.html?hero=${process.env.HERO ?? "b"}`);
  await page.waitForFunction("window.ready", null, { timeout: 60000 });
  await page.evaluate((n) => (window.cols = n), process.env.COLS ?? 4);
  const pics = await page.evaluate(
    async ([size, shots]) => {
      const c = document.querySelector("canvas"),
        sheet = document.createElement("canvas"),
        cols = Math.min(+(window.cols ?? 4), shots.length);
      sheet.width = size * cols;
      sheet.height = size * Math.ceil(shots.length / cols);
      const x = sheet.getContext("2d");
      shots.forEach((s, i) => {
        const [view, clip, at, eyes, mouth, zoom, y] = s.split(":");
        window.studio(view, clip, +at, size, {
          eyes: eyes || undefined,
          mouth: mouth || undefined,
          zoom: zoom ? +zoom : undefined,
          y: y ? +y : undefined,
        });
        x.drawImage(
          c,
          (i % cols) * size,
          Math.floor(i / cols) * size,
          size,
          size,
        );
      });
      return sheet.toDataURL("image/png");
    },
    [+size, shots],
  );
  await writeFile(out, Buffer.from(pics.split(",")[1], "base64"));
  await browser.close();
  web.close();
}
