// Every champion twice for Reel A "Glow-up": today's drawing (origin/main's
// selection.svg) and the 2.0 one (this branch's, from export-cast-2-0.ts),
// both painted the same size and cut to what is drawn, into
// instagram-clips/glowup/<id>-{today,new}.png.
//   npx tsx scripts/instagram/glowup-art-2-0.ts
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";
import { CHARACTERS } from "../../packages/shared/src/index";

const OUT = "instagram-clips/glowup";
const SIZE = 900;
const svgPath = (id: string) =>
  `apps/client/public/assets/fighters/${id}/selection.svg`;

mkdirSync(`${OUT}/raw`, { recursive: true });
const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE } });
for (const id of Object.keys(CHARACTERS)) {
  const looks = {
    today: execFileSync("git", ["show", `origin/main:${svgPath(id)}`], {
      encoding: "utf8",
    }),
    new: readFileSync(svgPath(id), "utf8"),
  };
  for (const [look, svg] of Object.entries(looks)) {
    const src = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
    await page.setContent(
      `<style>html,body{margin:0;background:transparent}img{width:${SIZE}px;height:${SIZE}px;object-fit:contain;display:block}</style><img src="${src}">`,
    );
    await page.waitForFunction(() => document.images[0]?.complete);
    const raw = `${OUT}/raw/${id}-${look}.png`;
    writeFileSync(raw, await page.screenshot({ omitBackground: true }));
    // Cut to what is drawn, so the reel can stand every figure on one line.
    execFileSync("python3", [
      "-c",
      `import sys
from PIL import Image
im = Image.open(sys.argv[1]); b = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
im.crop(b).save(sys.argv[2])`,
      raw,
      `${OUT}/${id}-${look}.png`,
    ]);
  }
  console.log(id);
}
await browser.close();
