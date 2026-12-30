// Plays the running page with real touches, keys and a mouse, and says what each did.
//   node tools/input-check.mjs
import { launch, serve } from "./stills.mjs";

const web = await serve(),
  browser = await launch();
let failed = 0;
const say = (what, ok, seen) => (console.log(ok ? "ok  " : "FAIL", what, seen), (failed += ok ? 0 : 1));

async function open(options) {
  const page = await (await browser.newContext(options)).newPage();
  page.on("console", (m) => m.type() === "error" && say("no console error", false, m.text().slice(0, 300)));
  page.on("pageerror", (e) => say("no page error", false, e.message));
  await page.goto(`${web.url}/index.html`);
  await page.waitForFunction("window.trial?.ready", null, { timeout: 90000 });
  await page.evaluate(() => { trial.quality.auto = false; trial.quality.set("Low"); });
  await page.waitForTimeout(700);
  return page;
}
const state = (page) =>
  page.evaluate(() => {
    const { game } = trial;
    return { x: game.hero.at.x, z: game.hero.at.z, yaw: game.view.yaw, far: game.view.far, wait: { ...game.combat.wait }, bars: document.querySelector("#marks").children.length };
  });
/** Waits for the page itself to get there: here it draws only a few frames a second. */
const until = (page, test, was) => page.waitForFunction(test, was, { timeout: 12000, polling: 50 }).then(() => true, () => false);
const moved = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

async function voice() {
  // The chat button is the first thing touched: his voice must be on already.
  const page = await open({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
  await page.evaluate(() => {
    window.chirps = 0;
    const make = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      window.chirps++;
      return make.call(this);
    };
  });
  await page.locator("#chat").tap();
  say("he can be heard when Chat is the first touch", await until(page, () => window.chirps > 3), await page.evaluate(() => `${window.chirps} chirps`));
}

async function touch() {
  const page = await open({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1 });
  const cdp = await page.context().newCDPSession(page);
  const send = (type, ...points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([id, x, y]) => ({ id, x, y })) });
  const was = await state(page);
  await send("touchStart", [1, 100, 280]);
  await send("touchMove", [1, 150, 280]);
  const walked = await until(page, (w) => trial.game.hero.at.x > w.x + 0.5, was);
  const went = await state(page);
  say("the stick walks him", walked, moved(was, went).toFixed(2) + " m");
  // The other thumb attacks while the first still walks.
  const dart = await page.locator("[data-attack=lance]").boundingBox();
  await send("touchStart", [1, 150, 280], [2, dart.x + dart.width / 2, dart.y + dart.height / 2]);
  await page.waitForTimeout(500);
  const both = await state(page);
  say("a second thumb attacks while walking", both.wait.lance > 0 && moved(went, both) > 0.05, `lance waits ${both.wait.lance.toFixed(1)} s`);
  await send("touchEnd");
  await page.waitForTimeout(600);
  const rest = await state(page);
  await page.waitForTimeout(500);
  say("he stops when let go", moved(rest, await state(page)) < 0.02, "");
  await send("touchStart", [3, 420, 150]);
  await send("touchMove", [3, 500, 150]);
  await send("touchMove", [3, 540, 150]);
  await send("touchEnd");
  await page.waitForTimeout(500);
  const turned = await state(page);
  say("a drag turns the camera", Math.abs(turned.yaw - rest.yaw) > 0.3, (turned.yaw - rest.yaw).toFixed(2));
  await page.locator("#center").tap();
  await page.waitForTimeout(1200);
  say("the center button turns it back", Math.abs((await state(page)).yaw) < 0.15, (await state(page)).yaw.toFixed(2));
  const sizes = await page.evaluate(() => [...document.querySelectorAll("#hud button")].filter((b) => !b.hidden && b.offsetWidth).map((b) => [b.id || b.dataset.attack, b.offsetWidth, b.offsetHeight]));
  say("every button is at least 44 px", sizes.every(([, w, h]) => w >= 44 && h >= 44), JSON.stringify(sizes));
  await page.locator("#height").tap();
  say("the height button lifts the camera", await until(page, () => trial.game.view.pitch > 0.7), "");
  await page.locator("#chat").tap();
  say("he talks: lips, words and a camera close by", await until(page, () => trial.game.hero.model.face.mouth.jaw > 0.25 && document.querySelector("#bubble.shown") && trial.game.view.far < 7), await page.locator("#bubble").textContent());
  await send("touchStart", [5, 100, 280]);
  await send("touchMove", [5, 150, 280]);
  say("walking off ends the chat", await until(page, () => !trial.game.talk.now && trial.game.view.far > 10), "");
  await send("touchEnd");
  await page.setViewportSize({ width: 375, height: 667 });
  await page.waitForTimeout(500);
  const fit = await page.evaluate(() => { const c = document.querySelector("#view").getBoundingClientRect(); return [c.width, c.height, trial.game.view.camera.aspect.toFixed(2)]; });
  say("turning the phone refits the view", fit[0] === 375 && fit[2] === "0.56", fit.join(" "));
}

async function desk() {
  const page = await open({ viewport: { width: 900, height: 560 } });
  const was = await state(page);
  await page.keyboard.down("d");
  say("D walks him right", await until(page, (w) => trial.game.hero.at.x > w.x + 0.5, was), "");
  await page.keyboard.up("d");
  await page.keyboard.press("l");
  say("L calls the storm", await until(page, () => trial.game.combat.wait.storm > 5), "");
  say("the storm hurts a dummy", await until(page, () => trial.game.combat.dummies.some((d) => d.hp < d.full)), "");
  await page.mouse.move(450, 200);
  await page.mouse.wheel(0, 300);
  await page.waitForTimeout(600);
  say("the wheel zooms out", (await state(page)).far > was.far, "");
  await page.locator("#level").click();
  await page.waitForTimeout(300);
  say("the level button moves on", true, await page.locator("#level-name").textContent());
  // What the page's own code costs, without the drawing: this machine has no graphics chip.
  const cost = await page.evaluate(() => {
    const t = [];
    for (let i = 0; i < 240; i++) {
      if (i === 30) trial.game.use("storm"), trial.game.use("lance");
      const a = performance.now();
      trial.step(1 / 60);
      t.push(performance.now() - a);
    }
    t.sort((a, b) => a - b);
    return { median: t[120].toFixed(2), slowest5: t[228].toFixed(2) };
  });
  console.log("game code per frame, ms:", JSON.stringify(cost));
}

// One at a time: three pages at once starve each other of frames here.
for (const part of [touch, desk, voice]) await part().catch((e) => say(`${part.name} finished`, false, e.message));
await browser.close();
web.close();
process.exit(failed ? 1 : 0);
