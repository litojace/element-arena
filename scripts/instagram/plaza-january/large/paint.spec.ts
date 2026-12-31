/**
 * Paints the films' part of the Plaza with more pixels, by the game's own
 * painters (as scripts/plaza-paint does for the game): the game's pictures
 * are made for a phone and go soft this close. Run it again after the
 * Plaza's art changes. Writes LARGE (region.ts).
 */
import { test } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PLAZA_DIR } from "../../../plaza-paint/inputs.mjs";
import { steerCamera, type Patches } from "../../../app-store/preview/battles";
import { openPlaza } from "../../../../tests/visual/helpers";
import { SHARP } from "../patches";
import { GROUND, INDEX, LARGE, REGION } from "./region";

/** Textures as fine as the picture, and only where it looks. */
const FINE: Patches = {
  "courts/kit.ts": [
    [
      "export function texture(c, x0, y0, w, h, cell, color) {",
      `export function texture(c, x0, y0, w, h, cell, color) {
  const v = globalThis.__paintView;
  if (!v) return wholeTexture(c, x0, y0, w, h, cell, color);
  const l = Math.max(x0, v.x0), t = Math.max(y0, v.y0), r = Math.min(x0 + w, v.x1), b = Math.min(y0 + h, v.y1);
  if (r > l && b > t) wholeTexture(c, l, t, r - l, b - t, cell > 2 ? 2 : 1 / v.scale, color);
}
function wholeTexture(c, x0, y0, w, h, cell, color) {`,
      "a texture's brush",
    ],
  ],
};
const HERE = fileURLToPath(new URL(".", import.meta.url));

test("paint the films' part of the Plaza large", async ({ page }) => {
  test.setTimeout(3_600_000);
  await page.addInitScript(() => {
    // Sprites with words stay drawn (plaza/paint/build.ts).
    const words = new WeakSet<HTMLCanvasElement>();
    (window as any).__plazaWords = words;
    const P = CanvasRenderingContext2D.prototype as any;
    for (const name of ["fillText", "strokeText"]) {
      const was = P[name];
      P[name] = function (this: CanvasRenderingContext2D, ...a: unknown[]) {
        words.add(this.canvas);
        return was.apply(this, a);
      };
    }
  });
  // As drawn, not as last painted: the painted pictures never load here.
  await page.route(/\/plaza\/painted\/.*\.webp/, (r) =>
    r.request().resourceType() === "image" ? r.abort() : r.continue(),
  );
  page.on("console", (m) => {
    if (m.text().startsWith("plaza-paint")) console.log(m.text());
  });
  await steerCamera(page, SHARP, FINE);
  await page.setViewportSize({ width: 1440, height: 900 });
  await openPlaza(page);
  // Look over the films' part by day and by night: what is drawn is baked.
  for (const tod of [0.42, 0.9])
    for (let y = 100; y <= 900; y += 400)
      for (let x = 800; x <= 1600; x += 400) {
        await page.evaluate(
          ([x, y, tod]) => {
            const w = window as any;
            w.__plazaPosition(x, y);
            w.__plaza.place({ x, y, vx: 0, vy: 0 });
            w.__plaza.setTod(tod);
          },
          [x, y, tod],
        );
        await page.waitForTimeout(700);
      }
  mkdirSync(LARGE, { recursive: true });
  const ground = await page.evaluate(
    async ([src, v]) => (await import(src as string)).paintGround(v),
    [`/@fs${HERE}paint-ground.ts`, REGION] as const,
  );
  writeFileSync(`${LARGE}/${GROUND}`, Buffer.from(ground, "base64"));
  console.log("plaza-paint: the ground, large");
  const made = await page.evaluate(
    async (src) => (await import(src)).paintPlaza(),
    `/@fs${PLAZA_DIR}paint/build.ts`,
  );
  const index: Record<string, string> = {};
  for (const [key, s] of Object.entries(
    made.manifest.sprites as Record<string, { file: string }>,
  )) {
    index[key] = s.file;
    writeFileSync(
      `${LARGE}/${s.file}`,
      Buffer.from(made.files[s.file], "base64"),
    );
  }
  writeFileSync(`${LARGE}/${INDEX}`, JSON.stringify(index, null, 1) + "\n");
  console.log(`${Object.keys(index).length} sprites`);
});
