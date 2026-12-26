import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTERS } from "../../packages/shared/src/characters";

/**
 * A 2.0 champion's whole picture stays inside its own frame
 * (CREATURE_VIEWBOX), in every costume, stage and view. On the game's pages
 * most pictures show what lies past the frame too (fighter-art.ts), but one
 * made into an image is cut there: Cindrake's flame and Astrabun's ears lost
 * their tips that way (issue #320, 23 Dec 2026). A drawing that fails here
 * is drawn smaller; the frame stays, as every screen sizes a champion by it.
 *
 * Every picture is drawn again with room around its frame, and nothing may
 * lie in that room, the ground shadow included. Only a glow's edge fainter
 * than FAINT may.
 * LOOKS=<key,...> (animation/rig-drawings.ts) narrows it while iterating.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const only = process.env.LOOKS?.split(",");
/** The most opaque a pixel past the frame may be: about 9%. */
const FAINT = 24;

for (const id of Object.keys(CHARACTERS).sort())
  test(`${id} 2.0: nothing is drawn past its picture's frame`, async ({
    page,
  }) => {
    // Up to 84 pictures twice over the frame's size, in three views.
    test.setTimeout(180_000);
    await page.route("**/picture-frame-page", (r) =>
      r.fulfill({ contentType: "text/html", body: "<body></body>" }),
    );
    await page.goto("/picture-frame-page");
    const cut: string[] = await page.evaluate(
      async ({ root, id, only, faint }) => {
        Object.assign(window, { __redesign: "polished" });
        await import("/redesign.ts" as string);
        const { rigLooks } = await import(
          `/@fs${root}/apps/client/src/animation/rig-drawings.ts`
        );
        const { picturePastFrame } = await import(
          "/picture-past-frame.ts" as string
        );
        const out: string[] = [];
        for (const { key, look } of rigLooks().filter(
          (l: { id: string; key: string }) =>
            l.id === id && (!only || only.includes(l.key)),
        ))
          for (const view of ["down", "left", "up"])
            for (const [side, by] of Object.entries(
              await picturePastFrame(id, view, look, faint),
            ))
              if ((by as number) > 0) out.push(`${key} ${view} ${side}: ${by}`);
        return out;
      },
      { root: ROOT, id, only, faint: FAINT },
    );
    expect(cut, "past the frame, in art units").toEqual([]);
  });
