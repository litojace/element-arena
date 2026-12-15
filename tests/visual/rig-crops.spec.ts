import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Every rig texture holds all that its layer draws (owner, 15 Dec:
 * Halcyra's Goldmend wing stopped on a straight line: "chi tiết của tướng
 * vẫn bị cắt lẹm"). A part's texture is its layer drawn into the crop box
 * the rig gives it (animation/assets.ts partLayout); a box set narrower than
 * the art cuts it. Here each layer of every Mythical (Void Knight and
 * Goldmend) and Legendary skin, at every stage and view, is drawn into a far wider box and
 * measured: nothing it draws may lie past its crop. SKINS=<id,...> narrows
 * it while iterating.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

test("rig crops hold every pixel a Mythical or Legendary skin draws", async ({
  page,
}) => {
  test.setTimeout(900_000);
  await page.route("**/rig-crops-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/rig-crops-page");
  await page.evaluate("window.__name = (f) => f");
  const only = process.env.SKINS?.split(",");
  const cut: string[] = await page.evaluate(
    async ({ root, only }) => {
      const cd = await import(`/@fs${root}/apps/client/src/creature-design.ts`);
      const { partLayout, partsFor } = await import(
        `/@fs${root}/apps/client/src/animation/assets.ts`
      );
      const { SKIN_ART } = await import(
        `/@fs${root}/apps/client/src/skins/skin-art.ts`
      );
      const { CHAMPION_SKIN_BY_ID } = await import(
        `/@fs${root}/packages/shared/src/shop.ts`
      );
      const skins = Object.entries(SKIN_ART as Record<string, any>)
        .filter(
          ([s, a]) =>
            (a.mythic ||
              a.goldmend ||
              CHAMPION_SKIN_BY_ID[s]?.rarity === "legendary") &&
            (!only || only.includes(s)),
        )
        .map(([s]) => s);
      // The wide box every layer is measured in (art units), 1 px a unit.
      const [VX, VY, VW, VH] = [-200, -200, 600, 600];
      const extent = async (svg: string) => {
        const img = new Image();
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
        await img.decode();
        const c = new OffscreenCanvas(VW, VH);
        const g = c.getContext("2d")!;
        g.drawImage(img, 0, 0, VW, VH);
        const d = g.getImageData(0, 0, VW, VH).data;
        let x0 = VW,
          y0 = VH,
          x1 = -1,
          y1 = -1;
        for (let y = 0; y < VH; y++)
          for (let x = 0; x < VW; x++)
            if (d[(y * VW + x) * 4 + 3] > 24) {
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
        return x1 < 0 ? null : [x0 + VX, y0 + VY, x1 + 1 + VX, y1 + 1 + VY];
      };
      const out: string[] = [];
      for (const skin of skins) {
        const id = skin.split("-")[0];
        for (const stage of [1, 2, 3])
          for (const dir of ["down", "left", "right", "up"]) {
            const look = { skin, stage };
            const draw = cd.creatureSvgRenderer(id, dir, "normal", look);
            for (const part of partsFor(id)) {
              const e = await extent(draw(part, `${VX} ${VY} ${VW} ${VH}`));
              if (!e) continue;
              const [bx, by, bw, bh] = partLayout(id, part, dir, look).box;
              // A unit's slack for anti-aliasing at the measuring size.
              const past = [
                bx - e[0],
                by - e[1],
                e[2] - (bx + bw),
                e[3] - (by + bh),
              ];
              if (past.some((p) => p > 1))
                out.push(
                  `${skin} s${stage} ${dir} ${part}: past by ${past.map((p) => Math.max(0, Math.round(p))).join("/")} (left/top/right/bottom)`,
                );
            }
          }
      }
      return out;
    },
    { root: ROOT, only },
  );
  if (cut.length) console.log(cut.join("\n"));
  expect(cut, "layers cut by their rig crop").toEqual([]);
});
