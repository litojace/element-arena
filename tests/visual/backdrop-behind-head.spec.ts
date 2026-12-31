import { expect, test } from "@playwright/test";
import { showVersionOne } from "./cast";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * A round backdrop set behind a champion's head (a full moon) shows whole
 * enough to read in profile: the head and everything on it (its ears
 * included) hide at most a third of it (lead, 14 Dec: Astrabun's moon in Wa
 * no Kokoro and Hồn Việt was 88% and 70% hidden in profile and read as
 * missing). Backdrops are placed by skins/head-fit.ts `backdropBehindHead`,
 * which marks them `data-backdrop="x y r"`. Measured in pixels: each head
 * layer drawn on its own against the marked disc.
 *
 * Both moons belong to version 1's drawings: on the 2.0 bodies the tailored
 * costumes took their place (skins/tailored/preview.ts), so this asks for
 * version 1's champions.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

test("backdrops behind the head show at least two thirds in profile", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.route("**/backdrop-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/backdrop-page");
  await showVersionOne(page);
  // tsx names inner functions with a helper the page lacks.
  await page.evaluate("window.__name = (f) => f");
  const found: { key: string; hidden: number }[] = await page.evaluate(
    async (root) => {
      const cd = await import(`/@fs${root}/apps/client/src/creature-design.ts`);
      const { SKIN_ART } = await import(
        `/@fs${root}/apps/client/src/skins/skin-art.ts`
      );
      const HEAD = ["head", "earFar", "ears", "eyes", "flame", "hat"];
      const VIEW = "-30 -40 260 240";
      const W = 520,
        H = 480;
      const mask = async (svg: string) => {
        const img = new Image();
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        await img.decode();
        const c = new OffscreenCanvas(W, H);
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0, W, H);
        const d = g.getImageData(0, 0, W, H).data;
        const a = new Uint8Array(W * H);
        for (let i = 0; i < W * H; i++) a[i] = d[i * 4 + 3] > 128 ? 1 : 0;
        return a;
      };
      const out: { key: string; hidden: number }[] = [];
      for (const skin of Object.keys(SKIN_ART)) {
        const id = skin.split("-")[0];
        for (const dir of ["left", "right"]) {
          const look = { skin, stage: 1 };
          const { layers } = cd.creatureLayers(id, dir, "normal", look);
          const at = /data-backdrop="([^"]+)"/
            .exec(Object.values(layers).join(""))?.[1]
            .split(" ")
            .map(Number);
          if (!at) continue;
          const render = cd.creatureSvgRenderer(id, dir, "normal", look);
          const disc = await mask(
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${VIEW}"><circle cx="${at[0]}" cy="${at[1]}" r="${at[2]}"/></svg>`,
          );
          const heads = await Promise.all(
            HEAD.map((p) => mask(render(p, VIEW))),
          );
          let all = 0,
            hidden = 0;
          for (let i = 0; i < W * H; i++)
            if (disc[i]) {
              all++;
              if (heads.some((h) => h[i])) hidden++;
            }
          out.push({ key: `${skin} ${dir}`, hidden: hidden / all });
        }
      }
      return out;
    },
    ROOT,
  );
  // The moons this was made for are found, so the test can't pass empty.
  const keys = found.map((f) => f.key);
  for (const key of [
    "astrabun-wa-no-kokoro left",
    "astrabun-wa-no-kokoro right",
    "astrabun-hon-viet left",
    "astrabun-hon-viet right",
  ])
    expect(keys).toContain(key);
  const bad = found
    .filter((f) => f.hidden > 1 / 3)
    .map((f) => `${f.key}: ${Math.round(f.hidden * 100)}% hidden`);
  expect(bad).toEqual([]);
});
