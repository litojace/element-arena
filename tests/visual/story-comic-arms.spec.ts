import { expect, test } from "@playwright/test";

/**
 * An arm a story comic holds out keeps its length (owner's anatomy rules,
 * 27 Dec: "an arm keeps its length in every pose and view"): joint to
 * fingertip, at most this many times its champion's longest arm at rest, from
 * any side. Every comic, and "you" as every champion. What is out of reach,
 * the body goes to: move the figure's spot, not this number.
 */
const LONGEST = 1.1;
/** The game's own approved drawing of a raised arm is a little longer. */
const DRAWN_LONGER: Record<string, number> = { sunbara: 1.13 };
/** Wings, which open as they are held out. */
const WINGS = new Set(["duskveil", "halcyra", "mystowl"]);

test("no comic stretches an arm it holds out", async ({ page }, info) => {
  await page.route("**/held-out", (r) =>
    r.fulfill({ contentType: "text/html", body: "<body></body>" }),
  );
  await page.goto("/held-out");
  const arms = await page.evaluate(async () => {
    const path = "/held-out-arms.ts";
    const { heldOutArms } = (await import(
      /* @vite-ignore */ path
    )) as typeof import("./harness/held-out-arms");
    return heldOutArms();
  });
  await info.attach("arms held out", {
    body: JSON.stringify(arms),
    contentType: "application/json",
  });
  // (Comics do hold arms out, and the measure sees them.)
  expect(arms.length).toBeGreaterThan(0);
  for (const { who, page: at, facing, long, rest } of arms) {
    if (WINGS.has(who)) continue;
    const where = `${who} ${facing}, ${at}: ${long.toFixed(1)} of ${rest.toFixed(1)}`;
    expect(rest, `${where}: an arm at rest`).toBeGreaterThan(0);
    expect(long, `${where}: an arm held out`).toBeGreaterThan(0);
    expect(long / rest, where).toBeLessThanOrEqual(
      DRAWN_LONGER[who] ?? LONGEST,
    );
  }
});
