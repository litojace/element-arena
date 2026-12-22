// How long a pet skin's picture takes to paint (svg → image → canvas), as
// pets/pet-paint.ts paints it, in Chromium with the CPU slowed (CPU=4 by
// default, a stand-in for an older phone). Median of RUNS paints per skin
// and view, at the finest paint (6.4 px a unit, the Lobby's and Shop's).
//
//   npx tsx scripts/pets/paint-time.ts <skin ids, comma-separated>
import { chromium } from "playwright";
import { PET_SKIN_BY_ID } from "../../packages/shared/src/pets";
import { petSvg, type PetView } from "../../apps/client/src/pets/pet-art";

const ids = (process.argv[2] ?? "").split(",").filter(Boolean);
const RUNS = Number(process.env.RUNS ?? 15);
const CPU = Number(process.env.CPU ?? 4);
const RES = Number(process.env.RES ?? 6.4);
const VIEWS: PetView[] = ["front", "side", "back"];

const browser = await chromium.launch({
  executablePath:
    process.env.PW_CHROMIUM ??
    "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome",
});
const page = await browser.newPage();
await page.setContent("<!doctype html><body></body>");
const cdp = await page.context().newCDPSession(page);
await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU });
for (const id of ids) {
  const skin = PET_SKIN_BY_ID[id];
  if (!skin) throw new Error(`paint-time: no pet skin "${id}"`);
  const svgs = VIEWS.map((view) => petSvg(skin, { scope: "t", view }));
  const ms = await page.evaluate(
    async ({ svgs, runs, px }) => {
      const out: number[] = [];
      for (const svg of svgs)
        for (let i = 0; i < runs; i++) {
          const t0 = performance.now();
          const url = URL.createObjectURL(
            new Blob(
              [svg.replace("<svg ", `<svg width="${px}" height="${px}" `)],
              { type: "image/svg+xml" },
            ),
          );
          const img = new Image();
          img.src = url;
          await img.decode();
          const c = document.createElement("canvas");
          c.width = c.height = px;
          c.getContext("2d")!.drawImage(img, 0, 0, px, px);
          c.getContext("2d")!.getImageData(0, 0, 1, 1);
          out.push(performance.now() - t0);
          URL.revokeObjectURL(url);
        }
      out.sort((a, b) => a - b);
      return out[Math.floor(out.length / 2)];
    },
    { svgs, runs: RUNS, px: Math.round(100 * RES) },
  );
  console.log(`${id.padEnd(28)} ${ms.toFixed(1)} ms (median, CPU ×${CPU})`);
}
await browser.close();
