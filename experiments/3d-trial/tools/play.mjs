// Plays the trial by hand and keeps pictures of it.
// HERO=a or HERO=b for an earlier version; VIEW=usual for the game's higher camera.
//   node tools/play.mjs <out folder> <width>x<height>[@ratio] <scene> ...
// A scene is name=script, a script a chain of steps:
//   wait:0.5  walk:x,y,seconds  use:dart  turn:dx,dy  zoom:k  at:x,z  face:degrees  level:Low  look (no HUD)
import { mkdir, writeFile } from "node:fs/promises";
import { launch, serve } from "./stills.mjs";

const [, , out, shape, ...scenes] = process.argv;
const [, width, height, ratio = 1] = shape.match(/(\d+)x(\d+)(?:@([\d.]+))?/).map(Number);
await mkdir(out, { recursive: true });
const web = await serve(),
  browser = await launch();
const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: ratio || 1, hasTouch: width < 1000 });
const page = await context.newPage();
page.on("console", (m) => ["error", "warning"].includes(m.type()) && !/GPU stall|GL Driver|AudioContext/.test(m.text()) && console.log(m.text().slice(0, 1800)));
page.on("pageerror", (e) => console.log("page error:", e.message));
for (const s of scenes) {
  const [name, script] = s.split("=");
  await page.goto(`${web.url}/index.html?by-hand&hero=${process.env.HERO ?? "anime"}&view=${process.env.VIEW ?? "low"}`);
  await page.waitForFunction("window.trial?.ready", null, { timeout: 90000 });
  const load = await page.evaluate((script) => {
    const { game, step, push, quality, draw } = window.trial;
    const run = (s) => { for (let t = 0; t < s - 1e-6; t += 1 / 60) step(1 / 60); };
    for (const part of script.split("+")) {
      const [what, rest = ""] = part.split(":"),
        n = rest.split(",").map(Number);
      if (what === "wait") run(n[0]);
      if (what === "walk") { push.x = n[0]; push.y = n[1]; run(n[2]); push.x = push.y = 0; }
      if (what === "use") { if (!game.use(rest)) throw new Error(`${rest} was refused`); step(1 / 60); }
      if (what === "chat") for (let i = 0; i < n[0]; i++) game.chat.ask();
      if (what === "turn") game.view.turn(n[0], n[1]);
      if (what === "zoom") game.view.zoom(n[0]);
      if (what === "at") { game.hero.at.set(n[0], 0, n[1]); game.view.snap(game.hero.at); }
      if (what === "face") game.hero.facing = (n[0] * Math.PI) / 180;
      if (what === "level") { quality.auto = false; quality.set(rest); }
      if (what === "look") document.querySelector("#hud").style.display = "none";
    }
    const veil = document.querySelector("#loading");
    if (veil) veil.style.display = "none";
    draw();
    return game.load;
  }, script);
  await page.waitForTimeout(350); // his bubble fades in by the clock
  await writeFile(`${out}/${name}.png`, await page.screenshot());
  console.log(name, JSON.stringify(load));
}
await browser.close();
web.close();
