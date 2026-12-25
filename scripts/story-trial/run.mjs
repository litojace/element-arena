/** Trial only: the playthrough's loop (play.mjs has its hands and eyes). */
import * as T from "./play.mjs";
const {
  control,
  look,
  note,
  shot,
  start,
  stars,
  sql,
  player,
  progress,
  purse,
} = T;
const wait = (ms) => T.page.waitForTimeout(ms);
const PAGE_MS = Number(T.PAGE_MS);
const click = (q) =>
  T.page.evaluate((q) => {
    const e = [...document.querySelectorAll(q)].find(
      (e) => e.getClientRects().length && !e.disabled,
    );
    e?.click();
    return !!e;
  }, q);
await control("/orders", {
  mode: "win",
  stars,
  speed: Number(process.env.SPEED ?? 1),
  drain: Number(process.env.DRAIN ?? 0.15),
});

await start();
await wait(8000);
if (!process.env.RESUME) {
  await sql(
    "insert into arena_player_xp(player_id,xp) values($1,1500) on conflict (player_id) do update set xp=1500",
    [player.id],
  );
  await start();
  await wait(8000);
}
let last = "";
let since = Date.now();
let stage = null;
let before = await purse();
const pages = new Set();
const done = { comics: new Set(), stages: [] };
const LIMIT = 240_000;
for (;;) {
  const s = await look();
  const key = JSON.stringify([
    s.on,
    s.id,
    s.page,
    s.shown,
    s.text?.slice(0, 60),
    s.card?.slice(0, 80),
    s.settled,
  ]);
  if (key !== last) {
    last = key;
    since = Date.now();
  }
  if (Date.now() - since > (s.on === "battle" ? 420_000 : LIMIT)) {
    note("STUCK", { ...s, picture: await shot("stuck") });
    if (s.on === "battle") note("rooms", { rooms: await control("/rooms") });
    process.exitCode = 1;
    break;
  }
  if (s.on === "title") {
    await T.page.mouse.click(300, 200);
    await wait(1500);
    continue;
  }
  if (s.on === "lobby") {
    if (!pages.has("lobby")) {
      pages.add("lobby");
      await wait(6000);
      await T.memory("Lobby");
    }
    await click("#lobby-play");
    await wait(1200);
    continue;
  }
  if (s.on === "modes") {
    if (!pages.has("modes")) {
      pages.add("modes");
      note("PLAY", { picture: await shot("play-modes") });
    }
    if (!(await click('.play-modes [data-play="story"]'))) {
      note("STUCK", { why: "no Story tile", picture: await shot("no-tile") });
      break;
    }
    await wait(2500);
    continue;
  }
  if (s.on === "briefing") {
    const id = `brief-${stage}`;
    if (!pages.has(id)) {
      pages.add(id);
      note("briefing", { stage, text: s.text, picture: await shot(id) });
    }
    await click(
      ".rc-card.is-briefing .btn-primary, .rc-card.is-briefing .is-primary, .rc-card.is-briefing button.primary",
    );
    await wait(700);
    continue;
  }
  if (s.on === "dialog") {
    note("dialog", {
      id: s.id,
      text: s.text,
      picture: await shot(`dialog-${s.id}`),
    });
    if (
      !(await click(
        "dialog[open] .ui-btn.is-primary, dialog[open] button.primary, [role=dialog] .ui-btn.is-primary, dialog[open] [data-close], [role=dialog] [data-close], dialog[open] button",
      ))
    )
      await T.page.keyboard.press("Escape");
    await wait(1200);
    continue;
  }
  if (s.on === "comic") {
    const id = `${s.id}/${s.page}/${s.shown}`;
    if (!done.comics.has(s.id)) {
      done.comics.add(s.id);
      T.read.add(s.id);
      note("comic", { id: s.id });
    }
    if (!pages.has(id)) {
      pages.add(id);
      await wait(PAGE_MS);
      note("page", { id, picture: await shot(`comic-${id}`) });
    }
    if (s.replies) await click(".sc-replies button");
    else await click(".sc-next");
    await wait(350);
    continue;
  }
  if (s.on === "opening") {
    note("opening", { text: s.text, picture: await shot("opening") });
    await click(".story-opening button");
    await wait(500);
    continue;
  }
  if (s.on === "battle") {
    if (
      s.ready !== undefined &&
      (await click(
        "#instructions-ready, .instructions-ready, [data-instructions-ready]",
      ))
    ) {
      note("ready", { stage });
      await wait(800);
      continue;
    }
    const id = `battle-${stage}-${done.stages.length}`;
    if (!pages.has(id)) {
      pages.add(id);
      await wait(600);
      note("room", { stage, text: s.text, picture: await shot(id) });
    } else if (!pages.has(`${id}-mid`) && Date.now() - since > 9000) {
      pages.add(`${id}-mid`);
      await shot(`${id}-mid`);
    }
    await wait(700);
    continue;
  }
  if (s.on === "results") {
    if (!s.saved && s.won) {
      await wait(700);
      if (Date.now() - since < 20_000) continue;
    }
    await wait(1800);
    const now = await purse();
    const paid = now.story.filter(
      (c) => !before.story.some((b) => b.ref === c.ref),
    );
    note("results", {
      stage,
      won: s.won,
      saved: s.saved,
      coins: now.coins - before.coins,
      paid: paid.map((c) => c.paid),
      text: s.text,
      picture: await shot(`results-${stage}`),
    });
    before = now;
    done.stages.push(stage);
    await click("#story-continue, #story-leave");
    await wait(2500);
    continue;
  }
  if (s.on === "world" || s.on === "trail") {
    await T.save();
    if (s.on === "trail" && !s.settled) {
      await wait(500);
      continue;
    }
    await wait(1100);
    if ((await look()).on !== s.on) continue;
    // EACH=1: the memory after every comic and stage, not only every chapter.
    const did = `${done.comics.size} comics, ${done.stages.length} stages`;
    if (process.env.EACH && !pages.has(did)) {
      pages.add(did);
      await T.memory(did);
    }
    const seen = `${s.on}-${s.chapter}-${s.card?.slice(0, 60)}`;
    if (!pages.has(seen)) {
      pages.add(seen);
      note(s.on, {
        chapter: s.chapter,
        card: s.card,
        go: s.go,
        picture: await shot(`${s.on}-${s.chapter ?? ""}`),
      });
    }
    const go = s.go?.find(([k]) =>
      /^data-wm-(go|play|read|trail|encore)$/.test(k),
    );
    const reread =
      go?.[0] === "data-wm-read" && T.read.has(go[1]) && s.on === "trail";
    if (go && go[0] !== "data-wm-encore" && !reread) {
      if (go[0] === "data-wm-play" || go[0] === "data-wm-go") stage = go[1];
      await click(".wm-card .ui-btn.is-primary");
      await wait(1500);
      continue;
    }
    // Nothing more to do in this chapter: back to the world, where the next one waits.
    const p = await progress();
    note("chapter done", {
      chapter: s.chapter,
      stages: p.stages.length,
      claims: p.claims?.length,
      card: s.card,
      picture: await shot(`done-${s.chapter}`),
    });
    if (s.on === "trail") {
      await click("[data-wm-back]");
      await wait(2500);
      await T.memory(`after ${s.chapter}`);
      if (T.UNTIL === s.chapter) {
        await click("[data-wm-leave]");
        await wait(6000);
        await T.memory("back out of the story");
        note("END", { picture: await shot("end") });
        break;
      }
      continue;
    }
    if (s.on === "world") {
      // The card says nothing more to do here: a player has to spot the next open region.
      const next = await T.page.evaluate(() => {
        const open = [
          ...document.querySelectorAll(".wm-region:not(.is-locked)"),
        ];
        const picked = open.findIndex((e) => e.classList.contains("is-picked"));
        open[picked + 1]?.click();
        return open[picked + 1]?.dataset.wmRegion;
      });
      if (!next) {
        note("END", { stages: p.stages.length });
        break;
      }
      await wait(800);
      continue;
    }
  }
  note("unknown", { ...s, picture: await shot("unknown") });
  await wait(2000);
}
note("sum", {
  comics: done.comics.size,
  stages: done.stages.length,
  faults: T.faults.length,
  server: await control("/said"),
});
await T.browser.close();
