// Paint the Plaza's pictures and save them (playwright.config.ts here says
// how to run it). The painting is the client's own code
// (plaza/paint/build.ts), run in the visual harness's page with the Plaza
// open, so it repaints exactly the sprites the Plaza bakes: the camera is
// walked over the whole map, by day and by night, first.
import { test } from "@playwright/test";
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { openPlaza } from "../../tests/visual/helpers";
import { PAINTED_DIR, PLAZA_DIR, inputsHash } from "./inputs.mjs";

test("paint the Plaza", async ({ page }) => {
  // Mark every canvas that ever has words drawn on it: a sprite with words
  // stays drawn, in the player's language (build.ts).
  await page.addInitScript(() => {
    const words = new WeakSet<HTMLCanvasElement>();
    (window as any).__plazaWords = words;
    const P = CanvasRenderingContext2D.prototype;
    for (const name of ["fillText", "strokeText"] as const) {
      const was = P[name];
      P[name] = function (this: CanvasRenderingContext2D, ...a: any[]) {
        words.add(this.canvas);
        return (was as any).apply(this, a);
      } as any;
    }
  });
  // The Plaza as drawn, not as last painted: its painted pictures never
  // load here, so every sprite is baked from its drawing.
  // (Only the pictures: Vite's `?url` imports of them are the game's code.)
  await page.route(/\/plaza\/painted\/.*\.webp/, (r) =>
    r.request().resourceType() === "image" ? r.abort() : r.continue(),
  );
  page.on("console", (m) => {
    if (m.text().startsWith("plaza-paint")) console.log(m.text());
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await openPlaza(page);
  // Walk the camera over the map (by day, then by night), so every sprite
  // the Plaza draws anywhere is baked once before it is repainted.
  for (const tod of [0.42, 0.02])
    for (let y = 0; y <= 1700; y += 340)
      for (let x = 0; x <= 2700; x += 540) {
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
  console.log("plaza-paint: camera walked, painting");
  const made = await page.evaluate(async (src) => {
    const { paintPlaza } = await import(
      /* @vite-ignore */ `/@fs${src}paint/build.ts`
    );
    return paintPlaza();
  }, PLAZA_DIR);
  rmSync(PAINTED_DIR, { recursive: true, force: true });
  mkdirSync(PAINTED_DIR, { recursive: true });
  let total = 0;
  for (const [name, base64] of Object.entries(
    made.files as Record<string, string>,
  )) {
    const bytes = Buffer.from(base64, "base64");
    total += bytes.length;
    writeFileSync(`${PAINTED_DIR}${name}`, bytes);
  }
  // One sprite a line: it is data, read by the game and the unit test.
  const { ground, cast, maps, sprites } = made.manifest as {
    ground: unknown;
    cast: unknown;
    maps: unknown;
    sprites: Record<string, unknown>;
  };
  const lines = Object.entries(sprites).map(
    ([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`,
  );
  writeFileSync(
    `${PAINTED_DIR}manifest.json`,
    `{\n  "ground": ${JSON.stringify(ground)},\n  "cast": ${JSON.stringify(cast)},\n  "maps": ${JSON.stringify(maps)},\n  "sprites": {\n` +
      lines.join(",\n") +
      "\n  }\n}\n",
  );
  writeFileSync(
    `${PAINTED_DIR}inputs.json`,
    JSON.stringify({ inputs: inputsHash() }, null, 2) + "\n",
  );
  console.log(
    `${readdirSync(PAINTED_DIR).length - 2} pictures, ${(total / 1024).toFixed(0)} KB; drawn as before: ${made.skipped.join(", ")}`,
  );
});
