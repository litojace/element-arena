import type { BrowserContext } from "@playwright/test";

/** A blank page of the visual harness that can import the client's code. */
export async function blankPage(context: BrowserContext) {
  const page = await context.newPage();
  await page.route("**/mark-spots-page", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/mark-spots-page");
  // esbuild's keepNames helper, which page.evaluate's code may call.
  await page.evaluate("window.__name = (f) => f");
  return page;
}
