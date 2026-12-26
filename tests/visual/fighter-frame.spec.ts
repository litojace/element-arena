import { expect, test } from "@playwright/test";
import { showAskedCast } from "./cast";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * A whole fighter's still picture is never cut by its frame (owner, 15 Dec:
 * "tại sao lại có những cái limit khung hình như vày vậy. bỏ đi"). The frame
 * pictures of whole fighters are drawn in (skin thumbnails, from the front)
 * is measured, not set by hand (animation/fighter-frame.ts: the rig's measured boxes
 * and every ground shadow). Here every champion's every look, at every
 * stage, is drawn whole in each view into a far wider box: every pixel it
 * paints must lie inside the frame for that view.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));

test("every look's still lies inside the measured fighter frame", async ({
  page,
}) => {
  // 594 looks × 4 views: about 25 s in the cloud container.
  test.setTimeout(180_000);
  await page.route("**/fighter-frame-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/fighter-frame-page");
  await showAskedCast(page);
  // esbuild's keepNames helper, which page.evaluate's code may call.
  await page.evaluate("window.__name = (f) => f");
  const cut: string[] = await page.evaluate(
    async ({ root }) => {
      const { creatureSvg } = await import(
        `/@fs${root}/apps/client/src/creature-design.ts`
      );
      const { rigLooks, RIG_DIRS } = await import(
        `/@fs${root}/apps/client/src/animation/rig-drawings.ts`
      );
      const { fighterFrame } = await import(
        `/@fs${root}/apps/client/src/animation/fighter-frame.ts`
      );
      const { extentOf, MEASURE_VIEWBOX } = await import(
        `/@fs${root}/scripts/rig-bounds/extent.ts`
      );
      const out: string[] = [];
      for (const dir of RIG_DIRS) {
        const [fx, fy, fw, fh] = fighterFrame([dir]);
        for (const { key, id, look } of rigLooks()) {
          const svg = creatureSvg(
            id,
            dir,
            undefined,
            MEASURE_VIEWBOX,
            "normal",
            look,
          );
          const e = await extentOf(svg, 0);
          if (!e) continue;
          const past = [fx - e[0], fy - e[1], e[2] - fx - fw, e[3] - fy - fh];
          if (past.some((p) => p > 0))
            out.push(
              `${key} ${dir}: past by ${past.map((p) => Math.max(0, p)).join("/")} (left/top/right/bottom)`,
            );
        }
      }
      return out;
    },
    { root: ROOT },
  );
  if (cut.length) console.log(cut.join("\n"));
  expect(cut, "stills cut by the fighter frame").toEqual([]);
});
