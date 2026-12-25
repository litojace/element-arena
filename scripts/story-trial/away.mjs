/**
 * Trial only: the game closed or left in the middle of a stage, in each kind
 * of stage: a match, waves and a Keeper. For each: a phone call (the page
 * hidden 30 s), the app away longer than the server keeps the seat, the app
 * killed and opened again at once, and killed and opened after the seat is
 * gone. Then the stage is won, and must have paid once.
 *   OUT=<folder> OFFSET=40 node scripts/story-trial/away.mjs
 */
import * as T from "./play.mjs";
const { control, look, note, shot, start, sql, player, purse } = T;
/** What ends each kind of stage's trip up the trail (chapter 1). */
const STAGES = (process.env.STAGES ?? "c1-t1,c1-t3,c1-t8").split(",");
/** The server keeps a seat this long (RULES.reconnectMs). */
const SEAT_MS = 60_000;
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const click = (q) =>
  T.page.evaluate((q) => {
    const e = [...document.querySelectorAll(q)].find(
      (e) => e.getClientRects().length && !e.disabled,
    );
    e?.click();
    return !!e;
  }, q);
const check = async (what, good, more = {}) =>
  note(good ? "ok" : "FAULT", {
    check: what,
    ...more,
    picture: await shot(what),
  });
const win = () =>
  control("/orders", { mode: "win", stars: 7, speed: 3, drain: 0.3 });
/** Both sides stand their ground, so a fight is still on after a minute. */
const hold = () =>
  control("/orders", { mode: "win", stars: 7, speed: 0, drain: 0 });

async function until(wanted, ms = 240_000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    const s = await look();
    if (wanted(s)) return s;
    if (s.on === "title") await T.page.mouse.click(300, 200);
    else if (s.on === "lobby") await click("#lobby-play");
    else if (s.on === "modes") await click('.play-modes [data-play="story"]');
    else if (s.on === "comic")
      await click(s.replies ? ".sc-replies button" : ".sc-next");
    else if (s.on === "opening") await click(".story-opening button");
    else if (s.on === "briefing")
      await click(
        ".rc-card.is-briefing .btn-primary, .rc-card.is-briefing .is-primary, .rc-card.is-briefing button.primary",
      );
    else if (s.on === "battle") await click("#instructions-ready");
    else if (s.on === "results") await click("#story-continue, #story-leave");
    else if (s.on === "dialog") {
      if (
        !(await click("dialog[open] .ui-btn.is-primary, dialog[open] button"))
      )
        await T.page.keyboard.press("Escape");
    } else if (s.on === "world" || (s.on === "trail" && s.settled))
      await click(".wm-card .ui-btn.is-primary");
    await wait(600);
  }
  const s = await look();
  await check("stuck on the way", false, {
    s,
    rooms: await control("/rooms"),
  });
  throw new Error("stuck");
}
const stageOf = (s) => s.go?.find(([k]) => k === "data-wm-play")?.[1];
const rooms = () => control("/rooms");
const room = async () => {
  const [a, ...more] = await rooms();
  return a
    ? {
        phase: a.phase,
        time: Math.round(a.time),
        me: a.players[0]?.slice(1),
        foes: a.players.slice(1).map((p) => p[2]),
        wave: a.story?.wave?.at ?? a.story?.wave,
        others: more.length,
      }
    : null;
};
async function fighting() {
  await until((s) => s.on === "battle" && !s.ready);
  for (let i = 0; i < 90; i++) {
    const r = await room();
    if (r?.phase === "playing" && r.time >= 5) return r;
    await click("#instructions-ready");
    await wait(500);
  }
  await check("the fight never began", false, { room: await room() });
  throw new Error("no fight");
}
/** The page as a phone leaves it: hidden, then frozen; and back. */
async function hide(ms) {
  const cdp = await T.context.newCDPSession(T.page);
  const show = (hidden) =>
    T.page.evaluate((hidden) => {
      Object.defineProperty(document, "hidden", {
        configurable: true,
        get: () => hidden,
      });
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        get: () => (hidden ? "hidden" : "visible"),
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
  await show(true);
  await wait(1000);
  await cdp.send("Page.setWebLifecycleState", { state: "frozen" });
  const seen = [];
  for (const end = Date.now() + ms - 1000; Date.now() < end;) {
    await wait(Math.min(9_500, Math.max(1, end - Date.now())));
    seen.push(await room());
  }
  await cdp.send("Page.setWebLifecycleState", { state: "active" });
  await show(false);
  await cdp.detach();
  return seen;
}
const paidFor = async (stage) =>
  (await purse()).story.filter((c) => c.ref === `stage:${stage}`).length;

const WAYS = {
  "a call, 30 s": () => hide(30_000),
  "away past the seat": () => hide(SEAT_MS + 15_000),
  "killed, opened at once": () => start(),
  "killed, opened after the seat": async () => {
    await T.page.close();
    const seen = [];
    for (let i = 0; i < 8; i++) {
      await wait(9_500);
      seen.push(await room());
    }
    await start();
    return seen;
  },
};

await win();
await start();
await wait(8000);
await sql(
  "insert into arena_player_xp(player_id,xp) values($1,6000) on conflict (player_id) do update set xp=6000",
  [player.id],
);
await start();
for (const stage of STAGES) {
  await until((s) => s.on === "trail" && s.settled && stageOf(s) === stage);
  for (const [way, go] of Object.entries(WAYS)) {
    await hold();
    const before = await fighting();
    const purseThen = await purse();
    const away = await go();
    await wait(7000);
    const s = await look();
    const now = await room();
    const paid = (await purse()).coins - purseThen.coins;
    await check(`${stage} · ${way}`, paid === 0 && s.on !== "?", {
      before,
      away,
      now,
      on: s.on,
      toast: await T.page.evaluate(
        () => document.getElementById("toast")?.textContent,
      ),
      text: s.text ?? s.card,
    });
    if (s.on === "results") await click("#story-continue, #story-leave");
  }
  // The other side falls while the player is away: a room that waits for
  // them is still on, one that fights on without them is won, and paid once.
  await hold();
  await fighting();
  const was = await purse();
  const alone = hide(30_000);
  await wait(3000);
  await win();
  const away = await alone;
  await wait(6000);
  await check(`${stage} · the fight goes on without you`, true, {
    away,
    now: await room(),
    s: await look(),
    paid: await paidFor(stage),
    coins: (await purse()).coins - was.coins,
  });
  await until((s) => s.on === "results" || (s.on === "battle" && !s.ready));
  // The phone rings the moment the win is in: the results must still say saved.
  while ((await room())?.phase !== "finished") await wait(30);
  await hide(15_000);
  const s = await until((s) => s.on === "results" && s.saved, 20_000);
  await wait(2000);
  const after = await purse();
  await check(`${stage} · won after it all`, (await paidFor(stage)) === 1, {
    won: s.won,
    coins: after.coins - was.coins,
    text: s.text,
    rooms: (await rooms()).length,
  });
  await click("#story-continue, #story-leave");
}
await wait(SEAT_MS + 15_000);
note("END", { faults: T.faults, rooms: (await rooms()).length });
await T.browser.close();
