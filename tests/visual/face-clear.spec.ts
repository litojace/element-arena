import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTERS } from "../../packages/shared/src/characters";
import { WORN_PIECES } from "../../scripts/skins/headwear-measure";
import { WORN_ON_THE_FACE } from "./face-worn";

/**
 * A 2.0 champion's costume leaves its face clear: no shoulder pad, collar
 * tip, strap or prop lies over the muzzle, the mouth or the eyes, in any
 * costume or stage, from the front or the side. The 2.0 heads hang lower than
 * the ones the costumes were first drawn for, so Nova Vanguard's pads lay on
 * Wombolder's muzzle and Pangrove's mouth (23 Dec 2026).
 *
 * Each picture is drawn with and without what the costume adds, and what
 * changed inside the bare face is counted. A piece made to be worn on the
 * face is named, with its reason, in face-worn.ts; a name nothing needs any
 * more fails too.
 * LOOKS=<key,...> (animation/rig-drawings.ts) narrows it while iterating;
 * FACE_MEASURE=1 prints every cover without judging.
 */
const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const only = process.env.LOOKS?.split(",");
const measure = !!process.env.FACE_MEASURE;
/** Square art units a piece may touch: about 0.4 of a pixel in battle. The
 * eyes count nearly to their rim, where a pin's bead or a star may lean on
 * them (5 at most); a horn on an eye's corner covered 5.8. */
const TOUCH = { muzzle: 3, eyes: 5 };

for (const id of Object.keys(CHARACTERS).sort())
  test(`${id} 2.0: no costume piece covers the face`, async ({ page }) => {
    // Up to 84 pictures twice, in two views.
    test.setTimeout(180_000);
    await page.route("**/face-clear-page", (r) =>
      r.fulfill({ contentType: "text/html", body: "<body></body>" }),
    );
    await page.goto("/face-clear-page");
    const covers: {
      key: string;
      view: string;
      muzzle: number;
      eyes: number;
    }[] = await page.evaluate(
      async ({ root, id, only, worn }) => {
        Object.assign(window, { __redesign: "polished" });
        await import("/redesign.ts" as string);
        const { rigLooks } = await import(
          `/@fs${root}/apps/client/src/animation/rig-drawings.ts`
        );
        const { faceCover } = await import("/face-cover.ts" as string);
        const out = [];
        for (const { key, look } of rigLooks().filter(
          (l: { id: string; key: string; look: unknown }) =>
            l.id === id && l.look && (!only || only.includes(l.key)),
        ))
          for (const view of ["down", "left"])
            out.push({ key, view, ...(await faceCover(id, view, look, worn)) });
        return out;
      },
      { root: ROOT, id, only, worn: WORN_PIECES },
    );
    const over = covers.filter(
      (c) => c.muzzle > TOUCH.muzzle || c.eyes > TOUCH.eyes,
    );
    if (measure) {
      for (const c of over) console.log("COVER", JSON.stringify(c));
      return;
    }
    const named = Object.keys(WORN_ON_THE_FACE).filter((n) =>
      n.startsWith(`${id}-`),
    );
    const nameOf = (key: string) => named.find((n) => key.includes(n));
    expect(
      over.filter((c) => !nameOf(c.key)),
      "square art units of the face covered",
    ).toEqual([]);
    if (!only)
      expect(
        named.filter((n) => !over.some((c) => nameOf(c.key) === n)),
        "named in face-worn.ts, but clear of the face now",
      ).toEqual([]);
  });
