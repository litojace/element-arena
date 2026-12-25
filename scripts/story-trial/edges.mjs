/**
 * Trial only: what a player does off the straight path, in chapter 1. Losing
 * and trying again, leaving a comic halfway, closing the game between stages
 * and in one, winning twice, an Encore. A line a check, "ok" or "FAULT".
 *   OUT=<folder> OFFSET=10 node scripts/story-trial/edges.mjs
 */
import * as T from "./play.mjs";
const { control, look, note, shot, start, sql, player, purse, progress } = T;
const wait = (ms) => T.page.waitForTimeout(ms);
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
const orders = (mode) =>
  control("/orders", { mode, stars: 7, speed: 1, drain: 0.15 });

/** Go on with whatever isn't `wanted` as a player would, until it shows. */
async function until(wanted, ms = 180_000) {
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
        !(await click(
          "dialog[open] .ui-btn.is-primary, [role=dialog] .ui-btn.is-primary, dialog[open] [data-close], [role=dialog] [data-close], dialog[open] button",
        ))
      )
        await T.page.keyboard.press("Escape");
    } else if (s.on === "world" || (s.on === "trail" && s.settled))
      await click(".wm-card .ui-btn.is-primary");
    await wait(700);
  }
  const s = await look();
  await check("stuck on the way", false, { s });
  throw new Error("stuck");
}
const claims = async () => (await purse()).story.map((c) => c.ref).join(" ");
const stop = (s) => s.go?.[0]?.[1];

await orders("lose");
await start();
await wait(8000);
await sql(
  "insert into arena_player_xp(player_id,xp) values($1,1500) on conflict (player_id) do update set xp=1500",
  [player.id],
);
await start();

// 1. Leave the first comic halfway by closing the game: it opens again, from its start.
let s = await until((s) => s.on === "comic" && s.page === "wake");
await start();
s = await until((s) => s.on === "comic");
await check("a comic left halfway opens again", s.id === "ch1.opening", { s });
s = await until((s) => s.on === "comic" && s.page === "why");
// ...and by the phone's back button, which must leave the game's own screen, not the game.
await T.page.keyboard.press("Escape");
await wait(1500);
await check(
  "Escape in a comic goes on to the trail",
  (await look()).on === "trail",
  { s: await look() },
);

// 2. Lose: no star, no coin, the same stage again, by both buttons.
let before = await purse();
s = await until((s) => s.on === "results");
await wait(2000);
let after = await purse();
await check(
  "a lost stage says so and pays nothing",
  !s.won && after.coins === before.coins && !after.story.length,
  { s, paid: after.story },
);
await orders("win");
await click("#story-again");
await wait(1500);
s = await until((s) => s.on === "battle" || s.on === "briefing");
await check("Try again starts the stage", s.on === "battle", { s });
s = await until((s) => s.on === "results" && s.saved);
await check(
  "won on the second try, paid once",
  s.won && (await claims()) === "stage:c1-t1",
  { s, claims: await claims() },
);

// 3. Close the game on the results: the next start goes on after the win.
await start();
s = await until((s) => s.on === "comic" || (s.on === "trail" && s.settled));
await check(
  "closed on the results, the story goes on after it",
  s.id === "ch1.planA" || stop(s) !== "c1-t1",
  { s },
);

// 4. Close the game in the middle of a fight.
await orders("off");
await until((s) => s.on === "trail" && s.settled && stop(s) === "c1-t2");
s = await until((s) => s.on === "battle" && !s.ready);
await wait(6000);
await start();
await wait(9000);
await check("closed in a fight: what the game opens on", true, {
  s: await look(),
  rooms: await control("/rooms"),
});
await orders("win");
s = await until((s) => s.on === "results" && s.saved);
await check(
  "the stage left in a fight can still be won",
  s.won && /stage:c1-t2/.test(await claims()),
  { s, claims: await claims() },
);

// 5. The same stage won again pays nothing.
before = await purse();
await click("#story-again");
await wait(3000);
s = await until((s) => s.on === "results");
await wait(2500);
after = await purse();
await check(
  "won again, paid nothing more",
  after.coins === before.coins && after.story.length === before.story.length,
  { coins: after.coins - before.coins, s: await look() },
);

// 6. An Encore of the first stage.
await click("#story-continue, #story-leave");
await until((s) => s.on === "trail" && s.settled);
await click('[data-wm-stop="c1-t1"]');
await wait(1200);
await check(
  "the Encore is offered on a three-star stage",
  !!(await T.page.$('[data-wm-encore="c1-t1"]')),
  { s: await look() },
);
before = await purse();
await click('[data-wm-encore="c1-t1"]');
await wait(2500);
s = await until((s) => s.on === "results" && s.saved);
after = await purse();
await check("an Encore won and saved", s.won, {
  s,
  coins: after.coins - before.coins,
  claims: await claims(),
});
await click("#story-again");
await wait(3000);
before = after;
s = await until((s) => s.on === "results");
await wait(2500);
after = await purse();
await check(
  "an Encore won again pays nothing more",
  after.coins === before.coins,
  { coins: after.coins - before.coins },
);
await click("#story-continue, #story-leave");

// 7. A phone without storage of its own: another device goes on where the account is.
await until((s) => s.on === "trail" && s.settled);
await T.page.evaluate(() => localStorage.removeItem("ea-story-comics-read"));
await start();
s = await until((s) => s.on === "comic" || (s.on === "trail" && s.settled));
await check(
  "on another device the story goes on, old comics unopened",
  s.id !== "ch1.opening",
  { s },
);
note("END", {
  faults: T.faults,
  stages: (await progress()).stages,
  said: await control("/said"),
});
await T.browser.close();
