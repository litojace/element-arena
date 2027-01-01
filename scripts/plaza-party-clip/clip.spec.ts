// Films it (README.md). Each page's clock and the server's move together, a
// frame at a time, so the film shows what phones would at 30 frames a second
// whatever this machine's speed.
//   CLIP_OUT=<folder>   where the frames and each page's sounds go
//   CLIP_SECONDS=<n>    stop early, to look at the start
import { expect, test, type Browser, type Page } from "@playwright/test";
import { type ChildProcess, spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { playedTune, type Played } from "../../tests/helpers/note-tunes";
import { CAST, type Player } from "./cast";
import { FPS, frameAt } from "./film-clock";

const OUT = process.env.CLIP_OUT ?? "test-results/plaza-party-clip/film",
  SECONDS = Number(process.env.CLIP_SECONDS) || Infinity;
/** Where each goes to play or listen. */
const SPOTS: Record<string, { x: number; y: number }> = {
  Juno: { x: 1290, y: 1035 },
  Miko: { x: 1415, y: 1040 },
  Taro: { x: 1545, y: 985 },
};

/** The clip's server in its own process (server.ts). */
async function startServer() {
  const child: ChildProcess = spawn(
    process.execPath,
    ["--import", "tsx", "scripts/plaza-party-clip/server.ts"],
    { stdio: ["pipe", "pipe", "inherit"], env: process.env },
  );
  const lines: ((value: any) => void)[] = [];
  createInterface({ input: child.stdout! }).on("line", (line) =>
    lines.shift()?.(JSON.parse(line)),
  );
  const next = () => new Promise<any>((r) => lines.push(r));
  await next();
  return {
    ask: (command: "live" | "pause" | "step") => {
      const answer = next();
      child.stdin!.write(`${command}\n`);
      return answer;
    },
    stop: () => child.kill(),
  };
}

async function open(browser: Browser, me: Player) {
  const page = await (
    await browser.newContext({
      viewport: { width: 667, height: 375 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    })
  ).newPage();
  page.on("pageerror", (e) => console.log(`${me.name}: ${e}`));
  await page.clock.install();
  await page.addInitScript((me) => {
    (window as any).__me = me;
    const told = { premiere: true, quip: true };
    for (const [key, value] of Object.entries({
      "ea-locale": "vi",
      "arena-featured-fighter": me.character,
      "ea-graphics": "high",
      "ea-hub-scene": "lobby",
      "ea-plaza-help": "1",
      "ea-plaza-gift-hint": "1",
      [`arena-tour:${me.id}`]: "done",
      [`arena-story-told:${me.id}`]: JSON.stringify(told),
    }))
      localStorage.setItem(key, value);
  }, me);
  await page.goto("/");
  await page.waitForFunction(() => (window as any).__sock?.connected, null, {
    timeout: 120_000,
  });
  await page.locator("#lobby-play").waitFor({ timeout: 120_000 });
  await page.locator("#server-startup").waitFor({
    state: "detached",
    timeout: 120_000,
  });
  return page;
}
const emit = (page: Page, event: string, data: unknown) =>
  page.evaluate(
    ([event, data]) =>
      new Promise((done) =>
        (window as any).__sock.emit(event, data, (r: unknown) => done(r)),
      ),
    [event, data] as const,
  );
/** A tap the page's stopped clock doesn't hold up. */
const tap = (page: Page, selector: string) =>
  page.evaluate(
    (s) => document.querySelector<HTMLElement>(s)!.click(),
    selector,
  );
const press = (page: Page, note: string) =>
  page.evaluate(
    (note) =>
      document
        .querySelector(`[data-note="${note}"]`)!
        .dispatchEvent(
          new PointerEvent("pointerdown", { bubbles: true, cancelable: true }),
        ),
    note,
  );

let stopServer: (() => unknown) | undefined;
test.afterAll(() => stopServer?.());
test("the party's clip", async ({ browser }) => {
  const server = await startServer();
  stopServer = server.stop;
  await server.ask("live");
  const pages = {} as Record<Player["name"], Page>;
  await Promise.all(
    CAST.map(async (me) => void (pages[me.name] = await open(browser, me))),
  );
  const { Juno, Miko, Taro } = pages,
    everyone = CAST.map((p) => [p.name, pages[p.name]] as const);

  // Miko joins Juno's party; the stranger is at the Plaza already.
  const invited = await emit(Juno, "party-invite", {
    playerId: CAST[1].id,
    character: CAST[0].character,
  });
  expect(invited).toMatchObject({ ok: true });
  await Miko.locator("[data-invite-join]").click({ timeout: 30_000 });
  await expect(Juno.locator("#lobby-party-bar")).toBeVisible();
  await tap(Taro, '#hub-scenes [data-hub-scene="plaza"]');
  await Taro.waitForFunction(() => (window as any).__plaza, null, {
    timeout: 60_000,
  });
  await Juno.waitForTimeout(6000);

  await server.ask("pause");
  for (const [, page] of everyone)
    await page.clock.pauseAt(await page.evaluate(() => Date.now() + 50));
  const began = await Promise.all(
    everyone.map(([, page]) => page.evaluate(() => performance.now())),
  );

  /** What happens when, in film seconds. */
  const acts: { at: number; do: () => Promise<unknown> }[] = [],
    marks: Record<string, number> = {};
  let now = 0;
  const at = (after: number, act: () => Promise<unknown>) =>
    acts.push({ at: (now += after), do: act });
  const mark = (name: string) => void (marks[name] = now);
  const plays = (page: Page, notes: Played[], from = now) => {
    for (const n of notes)
      acts.push({ at: from + n.at / 1000, do: () => press(page, n.note) });
    return from + notes.at(-1)!.at / 1000;
  };
  const both = (selector: string) => () =>
    Promise.all([tap(Juno, selector), tap(Miko, selector)]);
  const clock = (page: Page) =>
    page.evaluate(() => (window as any).__plaza?.setTod(0.42));
  at(0, () => clock(Taro));
  at(1.5, both('#hub-scenes [data-hub-scene="plaza"]'));
  mark("walk");
  at(0.6, () => Promise.all([clock(Juno), clock(Miko)]));
  // (Time to arrive and walk to the fountain: `steer`, below.)
  at(5.4, both("#pz-interact"));
  mark("party");
  const line = { stepMs: 300 };
  now += 1.6;
  const first = now;
  plays(
    Juno,
    playedTune({ ...line, steps: "d d s s l l s - f f m m r r d -" }),
  );
  plays(
    Miko,
    playedTune({ ...line, steps: "m - m - f - m - l - s - t - m -" }),
  );
  now = first + 4.8;
  mark("party-seen");
  plays(
    Juno,
    playedTune({ ...line, steps: "d d s s l l s - f f m m r r d -" }),
  );
  plays(
    Miko,
    playedTune({ ...line, steps: "m - m - f - m - l - s - t - m -" }),
  );
  now += 5.4;
  at(0, () => tap(Juno, '[data-ui-hearers="plaza"]'));
  mark("plaza");
  now += 1;
  now = plays(Juno, playedTune({ stepMs: 420, steps: "d m s m d" }));
  at(1.6, () => tap(Juno, '[data-ui-hearers="party"]'));
  mark("scale");
  now += 1;
  const up = now;
  plays(Juno, playedTune({ stepMs: 200, steps: "d - m - s - t -" }));
  plays(Miko, playedTune({ stepMs: 200, steps: "- r - f - l - D" }));
  now = up + 8;
  mark("scale-seen");
  // The show is over: the keys go, and the Plaza's song comes back.
  at(7.5, both(".pz-notes-close"));
  mark("song-back");
  now += 5;
  mark("silenced");
  at(0.3, () => tap(Taro, "#home-settings"));
  at(1.3, () => tap(Taro, "#settings-others-notes"));
  at(1.2, () => tap(Taro, "#close-dialog"));
  at(0, () => tap(Juno, "#pz-interact"));
  at(0.5, () => tap(Juno, '[data-ui-hearers="plaza"]'));
  now = plays(Juno, playedTune({ stepMs: 420, steps: "- d m s m d" }));
  now += 1.5;
  mark("end");
  acts.sort((a, b) => a.at - b.at);

  /** Walks each to their spot with the keys a player would hold. */
  const held = new Map<Page, Set<string>>();
  const steer = async (page: Page, to: { x: number; y: number }) => {
    const want = new Set<string>(),
      here = await page.evaluate(() => {
        const scene = (window as any).__plaza;
        return document.querySelector(".plaza-layer") && scene
          ? { x: scene.C.x, y: scene.C.y }
          : null;
      });
    if (here) {
      if (Math.abs(to.x - here.x) > 9) want.add(to.x > here.x ? "d" : "a");
      if (Math.abs(to.y - here.y) > 9) want.add(to.y > here.y ? "s" : "w");
    }
    const had = held.get(page) ?? new Set<string>();
    for (const k of had) if (!want.has(k)) await page.keyboard.up(k);
    for (const k of want) if (!had.has(k)) await page.keyboard.down(k);
    held.set(page, want);
  };
  const frames = Math.round(Math.min(SECONDS, marks.end!) * FPS);
  let next = 0;
  for (const [name] of everyone)
    mkdirSync(`${OUT}/${name}`, { recursive: true });
  for (let frame = 0; frame < frames; frame++) {
    while (acts[next] && acts[next]!.at <= frame / FPS + 1e-6)
      await acts[next++]!.do();
    await server.ask("step");
    // (The server's word reaches each page before its next frame.)
    await new Promise((r) => setTimeout(r, 12));
    await Promise.all(
      everyone.map(async ([name, page]) => {
        if (frame / FPS < marks.party! - 0.2) await steer(page, SPOTS[name]!);
        await page.clock.runFor(frameAt(frame + 1) - frameAt(frame));
        writeFileSync(
          `${OUT}/${name}/${String(frame).padStart(4, "0")}.jpg`,
          await page.screenshot({
            animations: "allow",
            type: "jpeg",
            quality: 90,
          }),
        );
      }),
    );
    if (frame % 60 === 0) console.log(`frame ${frame} of ${frames}`);
  }
  const sounds = await Promise.all(
    everyone.map(async ([name, page], i) => [
      name,
      (await page.evaluate(() => (window as any).__sounds)).map((s: any) => ({
        ...s,
        at: (s.at - began[i]!) / 1000,
      })),
    ]),
  );
  writeFileSync(
    `${OUT}/sounds.json`,
    JSON.stringify({ frames, marks, sounds: Object.fromEntries(sounds) }),
  );
});
