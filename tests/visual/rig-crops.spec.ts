import { expect, test } from "@playwright/test";
import { showAskedCast } from "./cast";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTERS } from "../../packages/shared/src/characters";

/**
 * Every rig texture holds all that its layer draws (owner, 15 Dec:
 * Halcyra's Goldmend wing stopped on a straight line, "chi tiết của tướng
 * vẫn bị cắt lẹm"; then "tại sao lại có những cái limit khung hình như vày
 * vậy. bỏ đi"). A part's texture is its drawing cut to the crop box the rig
 * gives it (animation/assets.ts partLayout), which is measured from the
 * drawings (rig-bounds.ts, docs/rig-bounds.md). Here each champion's own
 * look and every Legendary, Mythical and Goldmend skin, at every stage and
 * view, has each part, expression and light layer (glow included) drawn
 * into a far wider box and measured: no pixel may lie past its crop.
 * tests/unit/rig-bounds-fresh.test.ts checks that the measurement is of the
 * drawings as they are now. SKINS=<id,...> narrows it while iterating.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const only = process.env.SKINS?.split(",");

for (const id of Object.keys(CHARACTERS).sort())
  test(`${id}: rig crops hold every pixel its looks draw`, async ({ page }) => {
    // Up to 17 looks × 4 views × 16 parts; about 20 s in the cloud
    // container, so twice CI's slowest.
    test.setTimeout(180_000);
    await page.route("**/rig-crops-page", (r) =>
      r.fulfill({ contentType: "text/html", body: "<body></body>" }),
    );
    await page.goto("/rig-crops-page");
    await showAskedCast(page);
    // esbuild's keepNames helper, which page.evaluate's code may call.
    await page.evaluate("window.__name = (f) => f");
    const cut: string[] = await page.evaluate(
      async ({ root, id, only }) => {
        const { rigLooks, lookDrawings } = await import(
          `/@fs${root}/apps/client/src/animation/rig-drawings.ts`
        );
        const { partLayout } = await import(
          `/@fs${root}/apps/client/src/animation/assets.ts`
        );
        const { extentOf, union, MEASURE_VIEWBOX } = await import(
          `/@fs${root}/scripts/rig-bounds/extent.ts`
        );
        const { SKIN_ART } = await import(
          `/@fs${root}/apps/client/src/skins/skin-art.ts`
        );
        const { CHAMPION_SKIN_BY_ID } = await import(
          `/@fs${root}/packages/shared/src/shop.ts`
        );
        const guarded = (skin: string) =>
          (!only || only.includes(skin)) &&
          (SKIN_ART[skin].mythic ||
            SKIN_ART[skin].goldmend ||
            CHAMPION_SKIN_BY_ID[skin]?.rarity === "legendary");
        const looks = rigLooks().filter(
          (l: any) => l.id === id && (l.look ? guarded(l.look.skin) : !only),
        );
        const out: string[] = [];
        for (const rig of looks)
          for (const { dir, part, draw } of lookDrawings(rig)) {
            let e: number[] | null = null;
            // Every pixel, however faint: a glow's edge is cut too.
            for (const d of draw)
              e = union(e, await extentOf(d(MEASURE_VIEWBOX), 0));
            if (!e) continue;
            const [bx, by, bw, bh] = partLayout(id, part, dir, rig.look).box;
            const past = [bx - e[0], by - e[1], e[2] - bx - bw, e[3] - by - bh];
            if (past.some((p) => p > 0))
              out.push(
                `${rig.key} ${dir} ${part}: past by ${past.map((p) => Math.max(0, p)).join("/")} (left/top/right/bottom)`,
              );
          }
        return out;
      },
      { root: ROOT, id, only },
    );
    if (cut.length) console.log(cut.join("\n"));
    expect(cut, "layers cut by their rig crop").toEqual([]);
  });
