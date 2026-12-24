/**
 * Trial only: plays the whole story as a new player, on the real client and
 * server (serve.ts), from PLAY's Story tile to the finale's end. Each screen
 * is seen, noted and pictured; the fights are played by pilot.ts.
 *   OUT=<folder> LANG_=vi SIZE=667x375 GRAPHICS=medium node scripts/story-trial/play.mjs
 * What it saw is OUT/log.jsonl, a line each; its pictures OUT/NNNN-*.jpg.
 */
import { createRequire } from "node:module";
import {
  appendFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");

const {
  OUT,
  LANG_: lang = "vi",
  GRAPHICS = "medium",
  UNTIL = "",
  PAGE_MS = "3500",
} = process.env;
const OFFSET = Number(process.env.OFFSET ?? 0);
const [width, height] = (process.env.SIZE ?? "667x375").split("x").map(Number);
const stars = Number(process.env.STARS ?? 7);
mkdirSync(OUT, { recursive: true });
const note = (what, more = {}) => {
  const line = { at: new Date().toISOString().slice(11, 19), what, ...more };
  appendFileSync(`${OUT}/log.jsonl`, JSON.stringify(line) + "\n");
  console.log(line.at, what, JSON.stringify(more).slice(0, 300));
};
const control = (path, body = {}) =>
  fetch(`http://127.0.0.1:${3903 + OFFSET}${path}`, {
    method: "POST",
    body: JSON.stringify(body),
  }).then((r) => r.json());
const sql = (text, args = []) => control("/sql", { text, args });

/** OUT/state.json carries the player and the comics read, so a stopped run goes on (RESUME=1). */
const STATE = `${OUT}/state.json`;
const kept =
  process.env.RESUME && existsSync(STATE)
    ? JSON.parse(readFileSync(STATE, "utf8"))
    : null;
const player = kept?.player ?? (await control("/player", { name: "Tester" }));
const read = new Set(kept?.read ?? []);
const save = async () => {
  const seen = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("ea-story-comics-read") ?? "[]"),
  );
  for (const id of seen) read.add(id);
  writeFileSync(STATE, JSON.stringify({ player, read: [...read] }));
};
note("player", { id: player.id, goesOn: !!kept });
const executablePath =
  process.env.PW_CHROMIUM ??
  "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome";
const seed = { ...player, lang, GRAPHICS, read: [...read] };
function seedStorage({ session, id, lang, GRAPHICS, read }) {
  if (!localStorage.getItem("ea-story-comics-read"))
    localStorage.setItem("ea-story-comics-read", JSON.stringify(read));
  localStorage.setItem("parena-remember", "yes");
  if (!localStorage.getItem("parena-auth"))
    localStorage.setItem("parena-auth", JSON.stringify(session));
  localStorage.setItem("ea-locale", lang);
  localStorage.setItem(`arena-tour:${id}`, "done");
  localStorage.setItem("ea-graphics", GRAPHICS);
  localStorage.setItem("ea-hub-scene", "lobby");
}
/** RAW=1: for memory readings, one page for the whole run (raw-page.mjs). */
const raw = process.env.RAW
  ? await (
      await import("./raw-page.mjs")
    ).rawBrowser({
      executablePath,
      width,
      height,
      scale: 3,
      initScript: `(${seedStorage})(${JSON.stringify(seed)})`,
    })
  : null;
const browser = raw ?? (await chromium.launch({ executablePath }));
const context = raw
  ? { newPage: async () => raw.page }
  : await browser.newContext({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    });
if (!raw) await context.addInitScript(seedStorage, seed);
/** Notes the memory in use, on the raw page only. */
const memory = async (at) =>
  raw && note("MEMORY", { where: at, ...(await raw.memory()) });
let page;
const faults = [];
function watch(p) {
  p.on("pageerror", (e) => {
    faults.push(String(e));
    note("PAGE ERROR", { error: String(e.stack ?? e).slice(0, 600) });
  });
  p.on("console", (m) => {
    if (m.type() === "error" && !/ERR_|status of 403|WebSocket/.test(m.text()))
      note("console error", { text: m.text().slice(0, 500) });
  });
  p.on("response", (r) => {
    if (r.status() >= 400)
      note("bad answer", {
        url: r
          .url()
          .replace(/^.*?\d\//, "/")
          .slice(0, 160),
        status: r.status(),
      });
  });
  p.on("crash", () => note("PAGE CRASHED"));
}
let shots = kept
  ? readdirSync(OUT).filter((f) => f.endsWith(".jpg")).length
  : 0;
const shot = async (name) => {
  const file = `${String(++shots).padStart(4, "0")}-${name}.jpg`.replace(
    /[^\w.-]/g,
    "_",
  );
  await page
    .screenshot({ path: `${OUT}/${file}`, quality: 80, type: "jpeg" })
    .catch((e) => note("no picture", { e: String(e).slice(0, 100) }));
  return file;
};
async function start() {
  await page?.close();
  page = await context.newPage();
  watch(page);
  await page.goto(`http://127.0.0.1:${4291 + OFFSET}/`);
}
const progress = async () =>
  (await sql("select public.arena_story_progress_of($1) v", [player.id]))[0].v;
const purse = async () => ({
  coins: (
    await sql(
      "select coalesce(sum(amount),0)::int v from arena_coin_ledger where player_id=$1",
      [player.id],
    )
  )[0].v,
  story: await sql(
    "select ref, paid from arena_story_claims where player_id=$1 order by ref",
    [player.id],
  ),
});

/** What is on screen, topmost first. */
const look = () =>
  page.evaluate(() => {
    const seen = (q) => {
      const e = [...document.querySelectorAll(q)].find(
        (e) =>
          e.getClientRects().length &&
          getComputedStyle(e).visibility !== "hidden",
      );
      return e;
    };
    const comic = seen(".story-comic:not(.is-closing)");
    if (comic)
      return {
        on: "comic",
        id: comic.dataset.comic,
        page: comic.dataset.page,
        shown: comic.dataset.shown,
        replies: !!seen(".sc-replies:not([hidden]) button"),
      };
    if (seen(".story-opening"))
      return {
        on: "opening",
        text: seen(".story-opening").innerText.replace(/\s+/g, " "),
      };
    const sheet = seen(".story-sheet");
    if (sheet)
      return {
        on: "results",
        text: sheet.innerText.replace(/\s+/g, " "),
        saved: !!seen(".story-save.is-saved"),
        won: sheet.classList.contains("is-victory"),
      };
    const brief = seen(".rc-card.is-briefing");
    if (brief)
      return {
        on: "briefing",
        text: brief.innerText.replace(/\s+/g, " ").slice(0, 400),
      };
    const ready = seen("#instructions-ready");
    const map = seen(".wm-screen");
    if (map) {
      const go = seen(".wm-card .ui-btn.is-primary");
      const stops = [...document.querySelectorAll("[data-wm-stop]")];
      return {
        on: seen(".wt-view") ? "trail" : "world",
        settled: !!seen(".wt-view[data-settled]"),
        chapter: seen(".wt-view")?.dataset.trailChapter,
        card: seen(".wm-card")?.innerText.replace(/\s+/g, " ").slice(0, 400),
        go:
          go &&
          [...go.attributes]
            .filter((a) => a.name.startsWith("data-"))
            .map((a) => [a.name, a.value]),
        stops: stops.length,
      };
    }
    if (seen(".play-modes")) return { on: "modes" };
    const dialog = [
      ...document.querySelectorAll("dialog[open], [role=dialog]"),
    ].find((e) => e.getClientRects().length && !e.matches(".chat-drawer"));
    if (dialog)
      return {
        on: "dialog",
        id: dialog.id || dialog.className,
        text: dialog.innerText.replace(/\s+/g, " ").slice(0, 200),
      };
    if (document.body.classList.contains("gate-active")) return { on: "title" };
    if (seen("#battle") && document.body.className.includes("battle"))
      return {
        on: "battle",
        ready: !!ready,
        body: document.body.className,
        text: document.body.innerText.replace(/\s+/g, " ").slice(0, 200),
      };
    if (seen("#lobby-play")) return { on: "lobby" };
    return {
      on: "?",
      body: document.body.className,
      text: document.body.innerText.replace(/\s+/g, " ").slice(0, 200),
    };
  });
export {
  browser,
  context,
  control,
  faults,
  look,
  memory,
  note,
  page,
  player,
  progress,
  purse,
  read,
  save,
  shot,
  sql,
  start,
  stars,
  UNTIL,
  PAGE_MS,
};
