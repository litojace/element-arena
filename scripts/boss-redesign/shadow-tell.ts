// How plainly the real Inkpurr's shadow shows in lantern light: he on one side
// of a lantern, a copy across it, on a small phone. The same frame is drawn
// with his shadow and without it; what differs is what a player sees of it.
//   npx tsx scripts/boss-redesign/shadow-tell.ts <outDir> [form,…] [look,look] [667x375] [trait] [low]
// TURN=90 turns him (degrees: 0 the camera, 90 screen right, 180 away);
// SIDE=below shoots one side of the lantern.
import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "playwright";
import {
  createRoom,
  exposeBattleGame,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import { GLOOMSHADE } from "../../packages/shared/src/raid";
import { bossForm, type Spot } from "./boss-form";
import { HARNESS, withPage } from "./browser";

const [
  ,
  ,
  out,
  forms = "1,2,3",
  looks = ",a",
  size = "667x375",
  trait,
  level = "high",
] = process.argv;
const [width, height] = size.split("x").map(Number);
const { TURN, SIDE } = process.env;
/** Device pixels in each of the phone's. */
const SCALE = 2;
/** Where he stands from the lantern: the shadow falls the same way. */
const SIDES: Record<string, Spot> = {
  left: [-95, 0],
  right: [95, 0],
  above: [0, -90],
  below: [0, 95],
};
const LANTERN = GLOOMSHADE.lanterns[1];
/** A pixel has to change this much (of 255, by brightness) to be seen. */
const SEEN = 8;
mkdirSync(out, { recursive: true });

/** What his shadow adds to a picture: its size (the phone's px²) and how much darker it makes them. */
const difference = (page: Page, withIt: Buffer, without: Buffer) =>
  page.evaluate(
    async ({ pictures, SEEN, SCALE }) => {
      const [a, b] = await Promise.all(
        pictures.map(async (png) => {
          const picture = new Image();
          picture.src = `data:image/png;base64,${png}`;
          await picture.decode();
          const { width, height } = picture,
            ctx = new OffscreenCanvas(width, height).getContext("2d")!;
          ctx.drawImage(picture, 0, 0);
          return ctx.getImageData(0, 0, width, height).data;
        }),
      );
      let seen = 0,
        darker = 0;
      for (let i = 0; i < a.length; i += 4) {
        const drop =
          0.3 * (b[i] - a[i]) +
          0.59 * (b[i + 1] - a[i + 1]) +
          0.11 * (b[i + 2] - a[i + 2]);
        if (drop < SEEN) continue;
        seen++;
        darker += drop;
      }
      return {
        area: Math.round(seen / SCALE ** 2),
        darker: Math.round(darker / (seen || 1)),
      };
    },
    {
      pictures: [withIt, without].map((png) => png.toString("base64")),
      SEEN,
      SCALE,
    },
  );
/** Draws the held frame again (page/held-frame.ts), his shadow in it or not. */
const draw = (page: Page, shown: boolean) =>
  page.evaluate((shown) => (window as any).__draw(shown), shown);

async function look(form: string, look: string, side: string) {
  const [dx, dy] = SIDES[side],
    { x, y } = LANTERN,
    cast = {
      ...bossForm(`gloomshade@${form}`),
      trait,
      turn: TURN ? Number(TURN) : undefined,
      places: {
        boss: [x + dx, y + dy] as Spot,
        copies: [[x - dx, y - dy]] as Spot[],
      },
    },
    name = `${form}-${side}-${look || "today"}`;
  let found = { area: 0, darker: 0 };
  await withPage(
    { width, height, scale: SCALE, phone: true, base: HARNESS },
    async (page) => {
      await exposeBattleGame(page, "__game");
      await page.addInitScript(
        (low) => low && localStorage.setItem("ea-graphics", "low"),
        level === "low",
      );
      await page.clock.install();
      await openHub(page);
      await page.evaluate(
        async ({ root, look, cast }) => {
          const { showDesign } = await import(
            `/@fs${root}/scripts/boss-redesign/page/designs.ts`
          );
          showDesign(look);
          (window as any).__room("raid", { boss: cast.boss });
        },
        { root: process.cwd(), look, cast },
      );
      await openPlayPanel(page);
      await createRoom(page);
      await pushUntilBattle(page);
      await page.evaluate(
        async ({ root, cast }) => {
          const { stageRaid } = await import(
            `/@fs${root}/scripts/boss-redesign/page/raid.ts`
          );
          await stageRaid(cast);
        },
        { root: process.cwd(), cast },
      );
      await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 200);
      await page.evaluate(async (root) => {
        const { holdFrame } = await import(
          `/@fs${root}/scripts/boss-redesign/page/held-frame.ts`
        );
        (window as any).__draw = holdFrame((window as any).__game);
      }, process.cwd());
      if (!(await draw(page, false)))
        throw Error(`${name}: he casts no shadow there`);
      // What blinks on the HUD between the two pictures is not his shadow.
      await page.addStyleTag({
        content: "body * { visibility: hidden } canvas { visibility: visible }",
      });
      const without = await page.screenshot({ animations: "disabled" });
      writeFileSync(`${out}/${name}-without.png`, without);
      await draw(page, true);
      const withIt = await page.screenshot({ animations: "disabled" });
      writeFileSync(`${out}/${name}.png`, withIt);
      found = await difference(page, withIt, without);
    },
  );
  return { name, ...found };
}
for (const form of forms.split(","))
  for (const side of SIDE ? [SIDE] : Object.keys(SIDES))
    for (const { name, area, darker } of await Promise.all(
      looks.split(",").map((l) => look(form, l, side)),
    ))
      console.log(`${name}: ${area} px² seen, ${darker} darker`);
