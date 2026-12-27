import { expect, test } from "@playwright/test";
import { CHARACTERS } from "../../packages/shared/src/characters";

/**
 * A 2.0 champion is closed by its line all round: between the head and the
 * shoulders no color meets the background bare. In profile Voltkit's neck had
 * no line at the nape, over its kerchief (the owner, 25 Dec 2026). Its skins
 * wear the same neck; what they put over it (pearls, a comet's tail) has edges
 * of its own.
 */
/** From the chin to the shoulders, between the arms (finished art units). */
const NECK = { x: [66, 134], y: [116, 134] } as const;
/** Where two lines meet, a corner's few points are no gap. */
const CORNER = 3;

for (const id of Object.keys(CHARACTERS).sort())
  test(`${id} 2.0: a line closes its neck`, async ({ page }) => {
    await page.route("**/neck-line-page", (r) =>
      r.fulfill({ contentType: "text/html", body: "<body></body>" }),
    );
    await page.goto("/neck-line-page");
    const bare: { view: string; points: { x: number; y: number }[] }[] =
      await page.evaluate(
        async ({ id, neck }) => {
          Object.assign(window, { __redesign: "polished" });
          await import("/redesign.ts" as string);
          const { bareEdges } = await import("/outline-measure.ts" as string);
          const out = [];
          for (const view of ["down", "left", "up"])
            out.push({ view, points: await bareEdges(id, view, null, neck) });
          return out;
        },
        { id, neck: NECK },
      );
    expect(
      bare.filter(({ points }) => points.length > CORNER),
      "where a color meets the background bare",
    ).toEqual([]);
  });
