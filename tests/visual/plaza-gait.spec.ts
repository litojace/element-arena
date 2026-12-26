import { expect, test, type Page, type TestInfo } from "@playwright/test";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { openPlaza } from "./helpers";

// Plaza champions walk and breathe on their own parts (plaza-gait.ts, drawn
// by plaza-rig.ts) in all three views, like they do in the Lobby and in
// battle, instead of one picture that bobs (owner, 7 Dec 2026). At rest the
// parts put together must be that view's sprite; only you and the nearest
// few use the rig.
const PHONE = { width: 844, height: 390 };
/** As plaza-emote-moves.spec.ts: at most this share of painted blocks may
 *  differ at rest (anti-aliasing where parts meet; a misplaced part moves
 *  many). */
const REST_LIMIT = 0.04;
/** Side on and from behind more parts overlap (the far arm and leg, both
 *  ears behind the head), so more of their edges meet: measured up to 0.033
 *  locally (Astrabun from behind, 7 Dec), more on CI's renderer, every part
 *  in place by eye. */
const TURNED_LIMIT = 0.05;
const VIEWS = ["down", "left", "up"] as const;
const CHAMPIONS = [
  "voltkit",
  "cindrake",
  "tidefin",
  "auralynx",
  "lumoth",
  "mystowl",
  "terradon",
  "duskveil",
  "coilemur",
  "pyranda",
  "glacelle",
  "halcyra",
  "sunbara",
  "astrabun",
  "wombolder",
  "shadopus",
  "pangrove",
  "mossloth",
];
/** Skins with a hat, a cape, a held prop or wings, for the side and back. */
const SKINS: [string, string][] = [
  ["voltkit", "voltkit-stormcrown"],
  ["astrabun", "astrabun-space-cadet"],
  ["lumoth", "lumoth-starweaver"],
  ["tidefin", "tidefin-sky-pirates"],
];

async function keep(info: TestInfo, name: string, url: string) {
  const body = Buffer.from(url.split(",")[1], "base64");
  await info.attach(name, { body, contentType: "image/png" });
  const dir = process.env.VISUAL_SHOTS;
  if (dir) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, `${name}.png`), body);
  }
}
type Cmp = { url: string; off: number; painted: number };
async function restCompare(
  page: Page,
  id: string,
  view: string,
  skin: { skin: string } | null = null,
) {
  let cmp: Cmp | null = null;
  await expect
    .poll(
      async () =>
        (cmp = await page.evaluate(
          ([id, view, skin]) =>
            (window as any).__plaza.rigVsSprite(id, 3, 0, view, skin),
          [id, view, skin] as const,
        )) !== null,
      { timeout: 30_000 },
    )
    .toBe(true);
  return cmp! as Cmp;
}

test("in every view, the rig at rest is the sprite (every champion, and skins)", async ({
  page,
}, info) => {
  test.setTimeout(400_000);
  await page.setViewportSize(PHONE);
  const errors = await openPlaza(page);
  const off: string[] = [];
  const looks: [string, { skin: string } | null][] = [
    ...CHAMPIONS.map((id) => [id, null] as [string, null]),
    ...SKINS.map(([id, skin]) => [id, { skin }] as [string, { skin: string }]),
  ];
  for (const [id, skin] of looks)
    for (const view of VIEWS) {
      const cmp = await restCompare(page, id, view, skin);
      const share = cmp.off / cmp.painted;
      const name = `rest-${skin?.skin ?? id}-${view}`;
      const limit = view === "down" ? REST_LIMIT : TURNED_LIMIT;
      if (process.env.VISUAL_SHOTS || share >= limit)
        await keep(info, name, cmp.url);
      if (share >= limit) off.push(`${name} ${share.toFixed(3)}`);
      if (process.env.GAIT_MEASURE)
        console.log(`REST ${name} ${share.toFixed(3)}`);
    }
  expect(off).toEqual([]);
  expect(errors).toEqual([]);
});

test("you walk and breathe on your rig in each view; far bodies stay sprites", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize(PHONE);
  const errors = await openPlaza(page);
  const state = () =>
    page.evaluate(() => {
      const p = (window as any).__plaza;
      return {
        view: p.P.view as string,
        gaited: p.gaited(p.P) as boolean,
        walking: (p.P.wWalk ?? 0) > 0.5,
      };
    });
  // Standing: breathing on the rig once the front's parts are painted.
  await expect
    .poll(async () => (await state()).gaited, { timeout: 20_000 })
    .toBe(true);
  for (const [key, view] of [
    ["ArrowUp", "up"],
    ["ArrowLeft", "left"],
    ["ArrowDown", "down"],
  ] as const) {
    await page.keyboard.down(key);
    await expect
      .poll(
        async () => {
          const s = await state();
          return s.view === view && s.walking && s.gaited;
        },
        { timeout: 20_000 },
      )
      .toBe(true);
    await page.keyboard.up(key);
  }
  // Nobody outside the nearest few draws on a rig.
  const far = await page.evaluate(() => {
    const p = (window as any).__plaza;
    const set = p.gaitSet();
    return [...p.others.values()].filter((b: any) => !set.has(b) && p.gaited(b))
      .length;
  });
  expect(far).toBe(0);
  expect(errors).toEqual([]);
});

test("frames: walking and standing in each view (for review)", async ({
  page,
}, info) => {
  test.skip(!process.env.VISUAL_SHOTS, "pictures for review only");
  test.setTimeout(300_000);
  await page.setViewportSize(PHONE);
  await openPlaza(page);
  const walkT = [0, 0.065, 0.13, 0.195, 0.26, 0.325, 0.39, 0.455];
  const idleT = [0, 0.33, 0.66, 1, 1.33, 1.66, 2, 2.33];
  for (const [id, skin] of SKINS)
    for (const view of VIEWS)
      for (const [kind, times, walk] of [
        ["walk", walkT, 1],
        ["idle", idleT, 0],
      ] as const) {
        let url: string | null = null;
        await expect
          .poll(
            async () =>
              (url = await page.evaluate(
                ([id, view, times, walk, skin]) =>
                  (window as any).__plaza.gaitStrip(id, view, times, {
                    walk,
                    k: 2,
                    skin: { skin },
                    face: view === "left" ? 1 : -1,
                  }),
                [id, view, times, walk, skin] as const,
              )) !== null,
            { timeout: 30_000 },
          )
          .toBe(true);
        await keep(info, `gait-${skin}-${view}-${kind}`, url!);
      }
});
