// HERO=a or HERO=b for an earlier version, VIEW=usual for the game's higher camera.
// Films a short fight, one drawn frame at a time, so it runs at full speed whatever this machine can do.
//   node tools/clip.mjs <out folder> <part> <parts>    (each part draws its own stretch; then ffmpeg joins them)
import { mkdir, writeFile } from "node:fs/promises";
import { launch, serve } from "./stills.mjs";

const [, , out, part, parts] = process.argv;
const FPS = 30,
  LONG = 13.6;
/** [second, what happens]: go x,y (the stick), use, turn dx,dy, zoom k, face degrees. */
const STORY = [
  [0, "zoom", 0.5], [0, "turn", 0.35, -0.3], [0, "face", 20],
  [1.3, "zoom", 1.85], [1.3, "turn", -0.35, 0.3],
  [1.9, "go", 0.75, 0.35], [2.5, "go", 0.2, -0.9], [3.0, "go", 0, 0],
  [3.1, "use", "dart"], [3.55, "use", "dart"], [4.0, "use", "dart"],
  [4.5, "go", -0.9, 0.35], [5.1, "go", -0.5, 0.7], [5.5, "go", 0, 0], [5.6, "use", "lance"],
  [6.5, "turn", 0.35, -0.12], [6.7, "use", "storm"],
  [8.6, "use", "dart"], [9.05, "use", "dart"], [9.5, "use", "dart"], [9.95, "use", "dart"], [10.65, "use", "lance"], [11.5, "zoom", 0.62],
];

await mkdir(out, { recursive: true });
const web = await serve(),
  browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1.5, hasTouch: true })).newPage();
page.on("pageerror", (e) => console.log("page error:", e.message));
// The same dice in every part, so their stretches meet.
await page.addInitScript(() => {
  let s = 7;
  window.reseed = () => (s = 7);
  Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
});
await page.goto(`${web.url}/index.html?by-hand&hero=${process.env.HERO ?? "anime"}&view=${process.env.VIEW ?? "low"}`);
await page.waitForFunction("window.trial?.ready", null, { timeout: 90000 });
await page.evaluate(() => {
  window.reseed();
  for (const veil of document.querySelectorAll("#loading")) veil.style.display = "none";
  document.querySelector("#hint").style.display = "none";
});
const frames = Math.round(LONG * FPS),
  first = Math.floor((frames * part) / parts),
  end = Math.floor((frames * (+part + 1)) / parts);
for (let f = 0; f < end; f++) {
  await page.evaluate(
    ([story, f, fps, draw]) => {
      const { game, step, push } = window.trial;
      for (let k = 0; k < 60 / fps; k++) {
        const now = (f * (60 / fps) + k) / 60;
        for (const [at, what, a, b] of story) {
          if (Math.round(at * 60) !== Math.round(now * 60)) continue;
          if (what === "go") [push.x, push.y] = [a, b];
          if (what === "use") game.use(a);
          if (what === "turn") game.view.turn(a, b);
          if (what === "zoom") game.view.zoom(a);
          if (what === "face") game.hero.facing = (a * Math.PI) / 180;
        }
        if (now === 0) game.view.snap(game.hero.at);
        step(1 / 60);
      }
      if (draw) window.trial.draw();
    },
    [STORY, f, FPS, f >= first],
  );
  if (f >= first) await writeFile(`${out}/${String(f).padStart(4, "0")}.jpg`, await page.screenshot({ type: "jpeg", quality: 93 }));
}
await browser.close();
web.close();
