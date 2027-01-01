/** Champions walking about the Plaza, filmed from the game: README.md beside
 *  this file. */
import { test } from "@playwright/test";
import { openPlaza } from "../../tests/visual/helpers";
import { pauseClock } from "../../tests/visual/paused-clock";
import { film, FPS, list, NAME, phone, stepOf } from "./films";

const HEROES = list(
    process.env.HEROES ?? "voltkit,terradon,sunbara,shadopus,lumoth",
  ),
  SKINS = (process.env.SKINS ?? "").split(",");
/** The way they walk, each leg so many seconds. */
const WAY: [x: number, y: number, seconds: number][] = [
  [0, 0, 0.3],
  [1, 0, 1.1],
  [-1, 0, 1.1],
  [0, 1, 0.5],
  [0, -1, 0.5],
  [0, 0, 0.6],
];
const goes = (seconds: number) => {
  let from = 0;
  return WAY.find((leg) => (from += leg[2]) > seconds) ?? WAY.at(-1)!;
};

test("plaza walk", async ({ browser }) => {
  const context = await phone(browser),
    page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  await page.addInitScript(() => {
    let s = 0x5eed;
    Math.random = () =>
      (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  });
  await page.clock.install();
  await openPlaza(page);
  await page.evaluate(
    ({ heroes, skins }) => {
      const w = window as any,
        world = w.__plazaWorld,
        look = (i: number) =>
          skins[i] ? { skin: `${heroes[i]}-${skins[i]}`, stage: 3 } : null;
      world.updateProfile("local", { character: heroes[0], skin: look(0) });
      w.__walkers = heroes.map((_: string, i: number) =>
        i ? `walker${i}` : "local",
      );
      heroes.forEach((character: string, i: number) => {
        const name = character[0].toUpperCase() + character.slice(1);
        if (i)
          world.join(w.__walkers[i], `account-${i}`, {
            ...{ name, title: null, titleColor: null, level: 9 },
            ...{ character, skin: look(i) },
          });
        // In a row on the lawn in the track, you in its middle.
        const place = Math.ceil(i / 2) * (i % 2 ? -1 : 1),
          at = { x: 420 + place * 84, y: 915 + (i % 2) * 40, vx: 0, vy: 0 },
          v = world.visitors.get(w.__walkers[i]);
        Object.assign(v.body, at);
        Object.assign(v.shown, at);
        if (!i) w.__plaza.place(at);
      });
    },
    { heroes: HEROES, skins: SKINS },
  );
  // Their art paints in quiet moments; then only our steps move the clock.
  await page.waitForTimeout(9000);
  await pauseClock(page);
  const keys: Record<string, [number, number]> = {
    ArrowRight: [1, 0],
    ArrowLeft: [-1, 0],
    ArrowDown: [0, 1],
    ArrowUp: [0, -1],
  };
  const held = new Set<string>();
  await film(page, NAME, async (f) => {
    const [x, y] = goes(f / FPS);
    for (const [key, [kx, ky]] of Object.entries(keys)) {
      const wanted = (kx && Math.sign(x) === kx) || (ky && Math.sign(y) === ky);
      if (wanted && !held.has(key)) {
        held.add(key);
        await page.keyboard.down(key);
      } else if (!wanted && held.delete(key)) await page.keyboard.up(key);
    }
    await page.evaluate(
      ([x, y]) => {
        const w = window as any;
        for (const key of w.__walkers.slice(1)) w.__plazaWorld.input(key, x, y);
      },
      [x, y],
    );
    await page.clock.runFor(stepOf(f));
  });
  await context.close();
});
