import { mkdirSync } from "node:fs";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { CHARACTERS } from "@arena/shared";
import type {
  Comic,
  ComicActor,
} from "../../apps/client/src/story/comic/comic-types";
import { openComic, openOver, showWholePage, stepOnce } from "./comic-reading";
import type { guestViews } from "./harness/comic-cast-shadows";

/**
 * Everybody a comic can show, on plain ground, from the front, the side and
 * the back: the shadow is at least as wide as the body near the ground, its
 * shell or its belly (owner, 22 Dec: the turtle's was much too small for
 * it). On the floor, and up on a thing wide enough to take all of it.
 * CAST_SHEET=<folder> keeps a picture of each.
 */
const PHONE = { width: 667, height: 375, phone: true };
/** Who stands in the line-up, and the ways round it does. */
type Posing = ReturnType<typeof guestViews>[number];
const CHAMPIONS: Posing[] = Object.keys(CHARACTERS).map((id) => ({
  id,
  views: ["down", "left", "up"],
}));
const PLACES = { floor: undefined, up: "a wide thing" };
const SHEET = process.env.CAST_SHEET;

/** The burst's flying clods, in front of everybody. */
const CLODS = ".story-comic .sc-layer.is-near { visibility: hidden }";

/** `who`, a page each, from every side it has. */
const lineUp = (who: readonly Posing[], on: string | undefined): Comic =>
  ({
    id: "test.cast",
    // (Its panels are painted in its element: with none, the black page shows.)
    element: "earth",
    pages: who.map(({ id, views }) => ({
      id,
      panels: [
        {
          backdrop: "burst",
          width: 1,
          actors: views.map((facing, i): ComicActor => ({
            who: id as ComicActor["who"],
            pose: "idle",
            facing,
            on,
            spot: { x: 18 + 32 * i, bottom: 14, height: 48 },
          })),
          bubbles: [],
        },
      ],
    })),
  }) as unknown as Comic;

const guests = (page: Page) =>
  page.evaluate(async () => {
    const path = "/comic-cast-shadows.ts";
    const harness = (await import(
      path
    )) as typeof import("./harness/comic-cast-shadows");
    return harness.guestViews();
  });

/** The page's figures, how wide each is near the ground and its shadow. */
async function widths(page: Page) {
  const panel = page.locator(".sc-page.is-current .sc-panel");
  const hide = async (what: string) => {
    const style = await page.addStyleTag({
      content: `.story-comic ${what} { visibility: hidden !important }`,
    });
    return () => style.evaluate((e) => (e as Element).remove());
  };
  const showCast = await hide(":is(.sc-actor, .sc-live)");
  const shaded = (await panel.screenshot()).toString("base64");
  const showShades = await hide(".sc-shade");
  const bare = (await panel.screenshot()).toString("base64");
  await showShades();
  await showCast();
  return page.evaluate(
    async ([shaded, bare]) => {
      const path = "/comic-cast-shadows.ts";
      const { castWidths, LEAST } = (await import(
        path
      )) as typeof import("./harness/comic-cast-shadows");
      const seen = await castWidths(shaded, bare);
      return seen.map((f) => ({ ...f, least: f.body * LEAST }));
    },
    [shaded, bare],
  );
}

/** Read the open line-up through: whose shadow is too narrow, and how. */
async function tooNarrow(page: Page, who: readonly Posing[], place: string) {
  const out: string[] = [];
  for (const { id, views } of who) {
    await showWholePage(page);
    // (One that can't paint takes everybody with it, and nobody is too narrow.)
    await expect(
      page.locator(".sc-page.is-current .sc-actor"),
      `${id}, painted`,
    ).toHaveCount(views.length);
    if (SHEET)
      await page
        .locator(".sc-page.is-current .sc-panel")
        .screenshot({ path: `${SHEET}/${place}-${id}.png` });
    for (const [i, { body, shadow, least }] of (await widths(page)).entries()) {
      const seen = `${id} ${views[i]}: ${shadow.toFixed()} px under ${body.toFixed()} px`;
      if (SHEET) console.log(place, seen);
      if (shadow < least) out.push(seen);
    }
    await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
  }
  return out;
}

for (const [place, on] of Object.entries(PLACES))
  test(`everybody's shadow is as wide as the body near the ground, ${on ? `up on ${on}` : "on the floor"}`, async ({
    browser,
  }) => {
    test.setTimeout(400_000);
    if (SHEET) mkdirSync(SHEET, { recursive: true });
    const { page, context } = await openComic(
      browser,
      lineUp(CHAMPIONS, on),
      "en",
      PHONE,
      { before: () => localStorage.setItem("ea-reduce-motion", "on") },
    );
    await page.addStyleTag({ content: CLODS });
    const narrow = await tooNarrow(page, CHAMPIONS, place);
    const others = await guests(page);
    await openOver(page, lineUp(others, on));
    narrow.push(...(await tooNarrow(page, others, place)));
    expect(narrow).toEqual([]);
    await context.close();
  });

/** Every champion, a page each, in the poses its sparks fly in. */
const SPARKING: Pick<ComicActor, "pose" | "facing">[] = [
  { pose: "idle", facing: "down" },
  { pose: "idle", facing: "left" },
  { pose: "sit", facing: "left" },
  { pose: "hurt", facing: "left" },
];
const sparking = (): Comic => {
  const comic = lineUp(CHAMPIONS, undefined);
  for (const page of comic.pages)
    page.panels[0].actors = SPARKING.map((pose, i) => ({
      ...page.panels[0].actors[0],
      ...pose,
      spot: { x: 14 + 24 * i, bottom: 14, height: 48 },
    }));
  return comic;
};

/** Where every champion's shadows lie with luck `before` pins: each one's
 *  place and size come from its measured body (figure-shade.ts). */
async function shadowsWith(browser: Browser, before: () => void) {
  const { page, context } = await openComic(browser, sparking(), "en", PHONE, {
    before,
  });
  const out: string[] = [];
  for (const { id } of CHAMPIONS) {
    await showWholePage(page);
    const shades = page.locator(".sc-page.is-current .sc-shade");
    await expect(shades, `${id}, painted`).toHaveCount(SPARKING.length);
    // (Not how high it floats just then: its scale and opacity.)
    const styles = await shades.evaluateAll((all) =>
      (all as HTMLElement[]).map(({ style }) =>
        [
          "left",
          "bottom",
          "height",
          "--aside",
          "--down",
          "aspect-ratio",
          "--feet",
        ]
          .map((name) => `${name} ${style.getPropertyValue(name)}`)
          .join("; "),
      ),
    );
    out.push(
      ...styles.map((s, i) => {
        const { pose, facing } = SPARKING[i];
        return `${id}, ${pose} ${facing}: ${s}`;
      }),
    );
    await stepOnce(page, () => page.locator(".story-comic .sc-next").click());
  }
  await context.close();
  return out;
}

// Voltkit, 23 Dec: a random spark that touched its tail counted as its body,
// and it stood small and 3 to 5 px off its shadow until the comic closed.
test("a champion is as big and stands as firm whatever sparks fly off it", async ({
  browser,
}) => {
  test.setTimeout(400_000);
  const none = await shadowsWith(browser, () => {
    const luck = [0.9, 0.5, 0.99];
    let i = 0;
    Math.random = () => luck[i++ % luck.length];
  });
  const many = await shadowsWith(browser, () => {
    const luck = [0.01, 0.9, 0.5];
    let i = 0;
    Math.random = () => luck[i++ % luck.length];
  });
  expect(many).toEqual(none);
});
