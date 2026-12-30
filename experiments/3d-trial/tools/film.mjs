// The story both the picture and the sound of the clip are made from, played by hand so that every run is the same.
import { launch, serve } from "./stills.mjs";

export const LONG = 21.6;
/** [second, what happens]: go x,y (the stick), use, turn dx,dy, zoom k, chat. */
const STORY = [
  [0.2, "chat"], [5.1, "chat"],
  [10.3, "go", 0.75, 0.35], [10.9, "go", 0.2, -0.9], [11.4, "go", 0, 0],
  [11.6, "use", "dart"], [12.05, "use", "dart"], [12.5, "use", "dart"],
  [13.0, "go", -0.9, 0.35], [13.6, "go", -0.5, 0.7], [14.0, "go", 0, 0], [14.1, "use", "lance"],
  [15.0, "turn", 0.35, -0.12], [15.2, "use", "storm"],
  [17.1, "use", "dart"], [17.55, "use", "dart"], [18.0, "use", "dart"], [18.45, "use", "dart"], [19.15, "use", "lance"], [20.0, "zoom", 0.62],
];

/** The page with nothing on it but him, waiting to be stepped. */
export async function openFilm(before = () => {}) {
  const web = await serve(),
    browser = await launch();
  const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1.5, hasTouch: true })).newPage();
  page.on("pageerror", (e) => console.log("page error:", e.message));
  // The same dice in every run, so the stretches of a clip meet.
  await page.addInitScript(() => {
    let s = 7;
    window.reseed = () => (s = 7);
    Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  });
  await page.addInitScript(before, LONG);
  await page.goto(`${web.url}/index.html?by-hand&hero=${process.env.HERO ?? "anime"}&view=${process.env.VIEW ?? "low"}`);
  await page.waitForFunction("window.trial?.ready", null, { timeout: 90000 });
  await page.evaluate(() => {
    window.reseed();
    for (const veil of document.querySelectorAll("#loading")) veil.style.display = "none";
    document.querySelector("#hint").style.display = "none";
  });
  return { page, close: async () => (await browser.close(), web.close()) };
}

/** Plays the story from one second to another. */
export const play = (page, from, to) =>
  page.evaluate(
    ([story, first, end]) => {
      const { game, step, push } = window.trial;
      for (let tick = first; tick < end; tick++) {
        window.filmTime = tick / 60;
        for (const [at, what, a, b] of story) {
          if (Math.round(at * 60) !== tick) continue;
          if (what === "go") [push.x, push.y] = [a, b];
          if (what === "use") game.use(a);
          if (what === "turn") game.view.turn(a, b);
          if (what === "zoom") game.view.zoom(a);
          if (what === "chat") game.chat.ask();
        }
        if (tick === 0) game.view.snap(game.hero.at);
        step(1 / 60);
      }
    },
    [STORY, Math.round(from * 60), Math.round(to * 60)],
  );
