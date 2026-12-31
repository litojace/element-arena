import type { Page } from "@playwright/test";

/**
 * Another drawing of Cinder Snap in place of the game's own: `a` serves
 * cinder-snap-a.ts wherever the page asks for cinder-snap.ts. Before the page
 * opens.
 */
export async function drawCinderSnapAs(page: Page, drawing: string) {
  if (drawing === "today") return;
  await page.route(/\/cindrake\/cinder-snap\.ts(\?|$)/, async (route) => {
    const response = await route.fetch({
      url: route
        .request()
        .url()
        .replace("cinder-snap.ts", `cinder-snap-${drawing}.ts`),
    });
    if (!(response.headers()["content-type"] ?? "").includes("javascript"))
      throw new Error(
        `drawCinderSnapAs: no drawing "${drawing}" (cinder-snap-${drawing}.ts)`,
      );
    await route.fulfill({ response });
  });
}
