import { expect, test } from "@playwright/test";
import { redesignOf } from "../../apps/client/src/champion-redesign/registry";
import { FIGHTER_IDS } from "../../packages/shared/src/index";
import { showAskedCast, VISUAL_CAST } from "./cast";

/** DEMO ONLY: a run draws the cast it asks for, everywhere (cast.ts). */
const ROOT = new URL("../..", import.meta.url).pathname.replace(/\/$/, "");

test("drawings made in Node are of the cast the run asks for", () => {
  for (const id of FIGHTER_IDS)
    expect(Boolean(redesignOf(id)), id).toBe(Boolean(VISUAL_CAST));
});

test("a page that forgets the cast fails, one that asks for it draws it", async ({
  page,
}) => {
  await page.route("**/visual-cast-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/visual-cast-page");
  const draw = () =>
    page.evaluate(async (root) => {
      const { creatureSvg } = await import(
        `/@fs${root}/apps/client/src/creature-design.ts`
      );
      return creatureSvg("voltkit", "down") as string;
    }, ROOT);
  if (VISUAL_CAST)
    await expect(draw()).rejects.toThrow(/draws today's voltkit/);
  else expect(await draw()).toContain("<svg");
  await showAskedCast(page);
  expect(await draw()).toContain("<svg");
});
