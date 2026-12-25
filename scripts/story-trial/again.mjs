/**
 * Trial only: the memory after each of a list of stops played or read again,
 * by a player who has them already (RESUME=1 with run.mjs's OUT).
 *
 *   RAW=1 COUNT=1 RESUME=1 OUT=<folder> STOPS=c1-t1,c1-t1,ch1.opening node scripts/story-trial/again.mjs
 */
import * as T from "./play.mjs";
const wait = (ms) => T.page.waitForTimeout(ms);
const click = (q) =>
  T.page.evaluate((q) => {
    const e = [...document.querySelectorAll(q)].find(
      (e) => e.getClientRects().length && !e.disabled,
    );
    e?.click();
    return !!e;
  }, q);
/** One step of a player's towards the map, whatever is on screen. */
async function step(s) {
  if (s.on === "title") await T.page.mouse.click(300, 200);
  else if (s.on === "lobby") await click("#lobby-play");
  else if (s.on === "modes") await click('.play-modes [data-play="story"]');
  else if (s.on === "comic")
    await click(s.replies ? ".sc-replies button" : ".sc-next");
  else if (s.on === "opening") await click(".story-opening button");
  else if (s.on === "briefing") await click(".rc-card.is-briefing .is-primary");
  else if (s.on === "battle") await click("#instructions-ready");
  else if (s.on === "results") await click("#story-continue, #story-leave");
  else if (s.on === "dialog") await T.page.keyboard.press("Escape");
  await wait(700);
}
async function until(wanted, ms = 420_000) {
  for (const end = Date.now() + ms; Date.now() < end;) {
    const s = await T.look();
    if (wanted(s)) return s;
    await step(s);
  }
  T.note("STUCK", { ...(await T.look()), picture: await T.shot("stuck") });
  throw new Error("stuck");
}
const onMap = (s) => s.on === "world" || (s.on === "trail" && s.settled);

await T.control("/orders", { mode: "win", stars: 7, speed: 1, drain: 0.4 });
await T.start();
await wait(8000);
await until((s) => s.on === "lobby");
await T.memory("Lobby");
for (const [i, stop] of process.env.STOPS.split(",").entries()) {
  const region = /^c(?:h)?(\d)/.exec(stop)[1];
  const s = await until(onMap);
  if (s.on === "trail" && s.chapter !== `c${region}`) {
    await click("[data-wm-back]");
    await wait(1500);
  }
  if ((await T.look()).on === "world") {
    await click(`[data-wm-region="${region}"]:not(.is-picked)`);
    await wait(600);
    await click("[data-wm-trail]");
    await until((s) => s.on === "trail" && s.settled);
  }
  await T.page.evaluate(
    (id) => document.querySelector(`.wt-view [data-wm-stop="${id}"]`).click(),
    stop,
  );
  await wait(900);
  if (!(await click(`[data-wm-play="${stop}"], [data-wm-read="${stop}"]`)))
    T.note("no button", { stop, picture: await T.shot("no-button") });
  await until((s) => !onMap(s));
  await until(onMap);
  await wait(1500);
  await T.memory(`${i + 1}. after ${stop}`);
}
T.note("END");
await T.browser.close();
