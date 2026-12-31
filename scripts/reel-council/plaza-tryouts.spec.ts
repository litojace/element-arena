import { test, type Browser, type Page } from "@playwright/test";
import { openPlaza } from "../../tests/visual/helpers";

/**
 * The turns of "Name in lights" and "Party of one"
 * (docs/reel-council/plaza-lobby-2026-12-31.md): real client, real PlazaWorld,
 * the other players moved from the harness. Stills only, not the films.
 */
const OUT = "test-results/reel-council-shots";
const HUD =
  ".pz-hud, #hub-scenes, #account-profile, #account-coins, .header-menu, .chat-button, #toast { visibility: hidden !important; }";
/** With this many others in, the townsfolk leave (one for each player). */
const FULL_CAST = 9;
const DAY = 0.42;
const NIGHT = 0.9;

interface Actor {
  name: string;
  character: string;
  x: number;
  y: number;
}
const keyOf = (name: string) => `actor-${name}`;

/** Opens the Plaza as `me`, with `others` joined in the order given. */
async function stage(
  browser: Browser,
  me: Actor,
  others: Actor[],
  timeOfDay: number,
) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1.5,
  });
  const page = await context.newPage();
  await page.addInitScript(({ name, character }) => {
    const w = window as any;
    w.__accountPatch = { displayName: name };
    w.__savedFighter = character;
  }, me);
  await openPlaza(page);
  const extras = Array.from({ length: FULL_CAST - others.length }, (_, i) => ({
    name: `Away${i}`,
    character: "voltkit",
    x: 2600 - i * 30,
    y: 120,
  }));
  await page.evaluate(
    ({ me, cast, timeOfDay }) => {
      const w = window as any;
      w.__plaza.setTod(timeOfDay);
      w.__plazaPosition(me.x, me.y);
      for (const { key, name, character, x, y } of cast) {
        w.__plazaWorld.join(key, `acct-${key}`, {
          name,
          title: null,
          titleColor: null,
          level: 12,
          character,
          skin: null,
        });
        Object.assign(w.__plazaWorld.bodyOf(key), { x, y });
      }
    },
    {
      me,
      cast: [...others, ...extras].map((a) => ({ ...a, key: keyOf(a.name) })),
      timeOfDay,
    },
  );
  await page.waitForTimeout(5000); // the art of everyone in view loads
  return page;
}
const walk = (page: Page, name: string, dx: number, dy: number) =>
  page.evaluate(
    ([key, dx, dy]) => (window as any).__plazaWorld.input(key, dx, dy),
    [keyOf(name), dx, dy] as const,
  );
const emote = (page: Page, name: string, kind: string) =>
  page.evaluate(
    ([key, kind]) => (window as any).__plazaWorld.emote(key, kind, Date.now()),
    [keyOf(name), kind] as const,
  );
const place = (page: Page, { name, x, y }: Omit<Actor, "character">) =>
  page.evaluate(
    ([key, x, y]) =>
      Object.assign((window as any).__plazaWorld.bodyOf(key), { x, y }),
    [keyOf(name), x, y] as const,
  );
const shot = (page: Page, name: string) =>
  page.screenshot({ path: `${OUT}/${name}.png` });

test("name in lights: the wall flips when the star steps off", async ({
  browser,
}) => {
  const page = await stage(
    browser,
    { name: "cam", character: "sunbara", x: 1600, y: 560 },
    [
      { name: "zappykit", character: "voltkit", x: 1320, y: 420 },
      { name: "slowpoke", character: "mossloth", x: 1390, y: 420 },
    ],
    NIGHT,
  );
  await page.addStyleTag({ content: HUD });
  await shot(page, "name-in-lights-1");
  await walk(page, "zappykit", 0, 1);
  await page.waitForTimeout(1300);
  await walk(page, "zappykit", 0, 0);
  await emote(page, "slowpoke", "GG");
  await page.waitForTimeout(600);
  await shot(page, "name-in-lights-2");
});

test("party of one: the photo alone, then with three friends", async ({
  browser,
}) => {
  const page = await stage(
    browser,
    { name: "boo_radley", character: "duskveil", x: 1010, y: 540 },
    [
      { name: "slowpoke", character: "mossloth", x: 700, y: 900 },
      { name: "bigbun", character: "astrabun", x: 760, y: 900 },
      { name: "zappykit", character: "voltkit", x: 820, y: 900 },
    ],
    DAY,
  );
  await page.locator("#pz-interact").click();
  await page.waitForTimeout(900);
  await shot(page, "party-of-one-1");
  await page
    .locator("button", { hasText: /^\s*close/i })
    .last()
    .click();
  await place(page, { name: "slowpoke", x: 930, y: 545 });
  await place(page, { name: "bigbun", x: 1060, y: 575 });
  await place(page, { name: "zappykit", x: 1090, y: 535 });
  await page.waitForTimeout(1200);
  await page.locator("#pz-interact").click();
  await page.waitForTimeout(900);
  await shot(page, "party-of-one-2");
});
