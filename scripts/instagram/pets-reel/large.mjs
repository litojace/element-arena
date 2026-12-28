// Paint the Plaza large for this film (vite.config.ts, paintLarge): the
// ground under each gag, the sprites and the water's pieces, by the game's own
// painters, into instagram-clips/pets-large/ (never committed). Run it before
// render.mjs, and again after the Plaza's art changes.
//
//   node scripts/instagram/pets-reel/large.mjs [part of a name]
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer } from "vite";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const OUT = join(HERE, "../../../instagram-clips/pets-large");
const vite = await createServer({
  configFile: join(HERE, "vite.config.ts"),
  server: { port: Number(process.env.PORT ?? 4191), ws: false },
});
await vite.listen();
mkdirSync(OUT, { recursive: true });
const browsers = [];
async function open() {
  const browser = await chromium.launch({
    executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium",
  });
  browsers.push(browser);
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.error(`page: ${e.message}`));
  page.on("console", (m) => {
    if (m.text().startsWith("large:")) console.log(m.text());
  });
  await page.goto(vite.resolvedUrls.local[0] + "large.html");
  return (name, arg) =>
    page.evaluate(
      async ([name, arg]) => (await import("/large.ts"))[name](arg),
      [name, arg],
    );
}
try {
  const first = await open();
  const names = (await first("names")).filter((n) =>
    n.includes(process.argv[2] ?? ""),
  );
  let next = 0;
  await Promise.all(
    [first, open(), open()].map(async (page) => {
      const call = await page;
      for (let i = next++; i < names.length; i = next++) {
        const began = Date.now();
        for (const [file, data] of Object.entries(
          await call("paint", names[i]),
        ))
          writeFileSync(join(OUT, file), Buffer.from(data, "base64"));
        console.log(
          `${names[i]} ${((Date.now() - began) / 1000).toFixed(1)} s`,
        );
      }
    }),
  );
} finally {
  await Promise.all(browsers.map((b) => b.close()));
  await vite.close();
}
