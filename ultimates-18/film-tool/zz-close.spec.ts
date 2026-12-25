/**
 * Records a dumped round (dump.ts) in the real client, frame by frame
 * (scripts/pvp-video/README.md).
 *
 *   ROUND=pvp-video/round.json VIEW=wide OUT=pvp-video \
 *     npx playwright test --config scripts/pvp-video/playwright.config.ts
 *
 * The page runs on Playwright's clock, as scripts/ult-video does: time stands
 * still between frames and moves 1/FPS a frame (the game loop, the client's
 * interpolation between snapshots, CSS animations), and each frame goes
 * straight to ffmpeg. The server's snapshots (30 a second) are fed as the
 * clock passes their time, so the client draws them as it would online.
 *
 * VIEW=wide: the whole court as a desktop shows it, no HUD (the website,
 * and the master for close-ups). VIEW=phone: an iPhone held sideways (its
 * safe areas, the touch layout and its follow camera) as a player sees a
 * match, the master for Reels: the HUD a viewer reads (names and health over
 * the fighters, the score and the clock, the match's cards) without the
 * controls a player's thumbs are on (FILM, below). CONTROLS=1 keeps them.
 * FPS (default 60), SCALE (device pixel ratio, default 2), FROM/TO (seconds
 * of the dump to record, default all), STILLS=1 to save a PNG every second,
 * INTRO, BEAT and HOLD (seconds: timeline.ts), PROMO_LANG, SEAT, OVERLAY, FULLPAGE,
 * VIEWPORT and SHOTS (below).
 */
import { expect, test, type Page } from "@playwright/test";
import { assertNoFontFallback } from "../../tests/visual/font-fallback";
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  createRoom,
  openHub,
  openPlayPanel,
  pushUntilBattle,
} from "../../tests/visual/helpers";
import { setInsets } from "../../tests/visual/ui-measure";
import { CLEAN } from "../site-clips/scenes";
import {
  asSeat,
  promoTimeline,
  swapIds,
  followSeat,
  watchPlan,
} from "./timeline";

const ROUND = resolve(process.env.ROUND ?? "pvp-video/round.json");
const OUT = resolve(process.env.OUT ?? "pvp-video");
const VIEW = process.env.VIEW ?? "wide";
const FPS = Number(process.env.FPS) || 60;
const SCALE = Number(process.env.SCALE) || 2;
const WARM = Number(process.env.WARM) || 0;
/** The second at which the move's name is up: its fonts are checked there. */
const NAMED = Number(process.env.NAMED) || 0;
/** The move's name and the plates are drawn in the game's own fonts, or this throws. */
async function fontsAreOurs(page: Page) {
  const words = await page.evaluate(() =>
    [...document.querySelectorAll(".ult-callout")].map((e) => e.textContent).join(" | "),
  );
  await assertNoFontFallback(page, "film");
  console.log(`fonts ours: ${words || "NO NAME ON SCREEN"}`);
  // Where its bar stands on the page: ultname.py checks no side is cut.
  const box = await page.evaluate(() => {
    // The words with their edge, the band behind them and the tag before it.
    const boxes = [...document.querySelectorAll(".ult-callout, .ult-callout *")].map((e) => e.getBoundingClientRect());
    const side = (pick: (b: DOMRect) => number, most: (...n: number[]) => number) => most(...boxes.map(pick));
    return boxes.length && [side((b) => b.left, Math.min), side((b) => b.top, Math.min), side((b) => b.right, Math.max), side((b) => b.bottom, Math.max)].join(" ");
  });
  console.log(`name box: ${words} @ ${box}`);
}
const phone = VIEW === "phone";
/**
 * The names over the fighters, by seat: a set from names.json picked by the
 * match's seed (owner, 13 Dec PT: bots named like real players), the same
 * set every time a match is filmed. NAMES=a,b,c,d sets them by hand.
 */
const NAME_POOL: string[] = JSON.parse(
  readFileSync(
    resolve(dirname(fileURLToPath(import.meta.url)), "names.json"),
    "utf8",
  ),
).pool;
function pickNames(meta: { seed?: number; match?: number }, n: number) {
  if (process.env.NAMES) return process.env.NAMES.split(",");
  // A small seeded shuffle (mulberry32) of the pool.
  let a = ((meta.seed ?? 1) * 1000 + (meta.match ?? 0)) >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pool = [...NAME_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}
/**
 * Wide: the court only, without the ping and the menu button over it, nor
 * the Reveal's keyboard keys and READY bar (controls, as FILM's below).
 */
const WIDE = `${
  // OVERLAY=1: keep the match's own cards (versus, countdown, rites, result).
  process.env.OVERLAY ? CLEAN.replace("#arena-overlay,", "") : CLEAN
} .ping-badge, #battle-menu, .brief-keys, .rv-foot { display: none !important; }`;

/**
 * The phone view's film stylesheet, injected by this recorder only (the
 * game is unchanged): the controls a player's thumbs and taps are on, which
 * a viewer has no use for. The touch controls (joystick, skill and ultimate
 * buttons, dash, jump, aim), the settings button and the ping, the
 * Reveal's READY button and its loading bar, the spectator's switcher when
 * "me" is knocked out, the result screen's buttons, coaching and rematch
 * note ("0/2 ready for a rematch": nobody is waiting), the chat
 * button, toasts.
 * What a viewer reads stays: the fighters' names and health, the score, the
 * clock and round, the match's cards (versus, countdown, the round taken
 * with its rite cards, VICTORY) and the result's table.
 */
const FILM = `
  #mobile-controls, #abilities, #battle-menu, .ping-badge, #toast,
  #spectate, .rv-foot, .result-actions, .result-coach, .result-chat,
  .mobile-howto, .brief-keys, #chat-button, #battle-chat, .enemy-bearing,
  #arena-overlay .sheet-note, #hud { display: none !important; }
`;
/** An iPhone Pro Max held sideways (points) and its safe areas. */
const PRO_MAX = { left: 62, right: 62, bottom: 21, top: 0 };
// IPAD=1 with VIEW=phone: an iPad held sideways (an 11-inch iPad Air,
// 1180 x 820), touch, its home bar's inset at the bottom (owner, 9 Dec:
// "thử đổi qua quay trên giao diện ipad").
const IPAD = !!process.env.IPAD;
// SE=1 with VIEW=phone: a 16:9 phone held sideways (an iPhone SE or 8,
// 667 x 375, no notch), the court's own shape, so the game fits all of it
// with nothing cut: a Pro Max (2.2:1) cuts the court's foot, an iPad (1.44:1)
// its sides (owner, 9 Dec: "bị cắt mất khi tướng chạy ra 2 bên").
const SE = !!process.env.SE;
const INSETS = IPAD
  ? { left: 0, right: 0, bottom: 20, top: 0 }
  : SE
    ? { left: 0, right: 0, bottom: 0, top: 0 }
    : PRO_MAX;

test("pvp round", async ({ browser }) => {
  test.setTimeout(4 * 3600_000);
  const dump = JSON.parse(readFileSync(ROUND, "utf8"));
  // PLAYER=<seat 0-3>: the phone view plays as that fighter. The wide view
  // plays as nobody: "me" is a fifth player standing far off the court, so
  // all four fighters look as anyone else's do (no "YOU", no own-colour
  // health) and the desktop camera keeps the whole court in view (a
  // knocked-out "me" would make it follow a survivor, zoomed in).
  // A free-for-all round (dump.round) or a whole duel (dump.match).
  const meta = dump.round ?? dump.match;
  const NAMES = pickNames(meta, 4);
  const player = Number(process.env.PLAYER ?? followSeat(dump));
  // SEAT=<0-3>: the wide view plays as that fighter instead of as nobody
  // (its rite cards between rounds, its own result at the end).
  const seat = process.env.SEAT;
  const spectate = phone && !!process.env.SPECTATE;
  const tick: number = dump.tick;
  // INTRO, BEAT and HOLD seconds (timeline.ts), the same for audio.spec.ts.
  const intro = Number(process.env.INTRO) || 0;
  const timeline = promoTimeline(dump, {
    intro,
    beat: Number(process.env.BEAT) || 0,
    hold: Number(process.env.HOLD) || 1.5,
  });
  const snaps: unknown[] = timeline.map((source: any) => {
    // Names by fighter, before any seat changes hands.
    const raw = {
      ...source,
      // The match's cards say "1V1 VS BOT" for a match against bots; a
      // Reel shows the mode only, "1V1 DUEL" (owner, 8 Dec), and nothing on
      // it says the fighters are people. BOT_LABEL=1 keeps the game's label.
      vsBot: process.env.BOT_LABEL ? source.vsBot : null,
      players: source.players.map((p: any, i: number) => ({
        ...p,
        name: NAMES[i],
      })),
    };
    if ((phone && !spectate) || seat)
      return asSeat(raw, phone ? player : Number(seat));
    const s = swapIds(raw, "me", "p1") as any;
    s.players.push({
      ...s.players[0],
      id: "me",
      name: "",
      // Standing, whatever the fighter copied for its shape is doing. A
      // spectator (SPECTATE=1) is knocked out instead, so the phone's own
      // camera follows the fighter it watches.
      hp: spectate ? 0 : 100,
      out: spectate,
      statuses: [],
      stats: {},
      rites: [],
      // Its copy's offer would show the break's "Choose an upgrade" card.
      riteOffer: undefined,
      x: -4000,
      y: -4000,
    });
    return s;
  });
  // SPECTATE=1: the phone view as nobody (no "YOU", no fighter's own
  // result), its camera on the fights (watchPlan, timeline.ts) rather than
  // on one fighter (owner, 8 Dec: the camera missed the others' fights, and
  // the filmed fighter always won).
  // WHOLE_COURT=1 with it: no camera at all, the whole court always, as the
  // phone shows it in a countdown (owner, 8 Dec: a camera can still cut both
  // sides of a fight out).
  const wholeCourt = spectate && !!process.env.WHOLE_COURT;
  const watchIds = !spectate
    ? null
    : wholeCourt
      ? snaps.map(() => "*")
      : watchPlan(snaps as any[], tick);
  const from = Number(process.env.FROM) || 0;
  const to = Number(process.env.TO) || snaps.length / tick;
  const context = await browser.newContext({
    // VIEWPORT=WxH: another window (a tall one lays the match's cards out
    // for a vertical video).
    viewport: process.env.VIEWPORT
      ? (([width, height]) => ({ width, height }))(
          process.env.VIEWPORT.split("x").map(Number),
        )
      : phone
        ? IPAD
          ? { width: 1180, height: 820 }
          : SE
            ? { width: 667, height: 375 }
            : { width: 956, height: 440 }
        : { width: 1600, height: 900 },
    deviceScaleFactor: SCALE,
    isMobile: phone,
    hasTouch: phone,
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => console.log(`[page error] ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" || m.type() === "warning")
      console.log(`[console ${m.type()}] ${m.text()}`);
  });
  await page.addInitScript(() => {
    try {
      localStorage.setItem("ea-graphics", "high");
    } catch {}
  });
  // PROMO_LANG=vi (es, zh-Hans, ja, ko): the game's words in that language.
  if (process.env.PROMO_LANG)
    await page.addInitScript((lang) => {
      try {
        localStorage.setItem("ea-locale", lang);
      } catch {}
    }, process.env.PROMO_LANG);
  // Playing a seat: its fighter is the server's, as recorded. The client
  // would otherwise draw "me" as it predicts from this browser's input (no
  // keys held, the aim on a mouse that never moves), so it would stand
  // facing that still pointer, its back to the fight, between snapshots.
  // Two recorder-only changes to main.ts as it is served (the game is
  // unchanged), switched on by flags set below.
  // - Playing a seat (__promoSeat): its fighter is the server's, as recorded.
  //   The client would otherwise draw "me" as it predicts from this
  //   browser's input (no keys held, the aim on a mouse that never moves),
  //   so it would stand facing that still pointer, its back to the fight,
  //   between snapshots.
  // - Wide (__promoWhole): the whole court, always. A desktop follows its
  //   player on a court (desktopFill) and whoever it watches once "me" is
  //   knocked out; the wide master keeps the court whole for the Reel's
  //   virtual camera to frame. The phone keeps the game's own follow camera
  //   (in a 2v2 it follows the living team-mate after a knockout).
  const marker = "if (!state || !local) return;";
  const watch = "const spectated = state && pvpSpectator.target(state, myId);";
  const fill = "const fill = desktopFill(";
  // A free-for-all's label counts its fighters ("Free-for-all · 4
  // players"); a Reel says the mode only (owner, 8 Dec: "ẩn 4 players").
  const count = 't("match.mode.ffaPlayers", { n: state.players.length })';
  // The game, for the camera's view each frame (below).
  const game =
    "gameInstance.events.once(Phaser.Core.Events.POST_RENDER, syncBattleLoop);";
  // A spectator's result in a duel or a 2v2 is no side's: the game would
  // head it from "me" ("GG. Good fight.", "Victory!"). The film heads it
  // with the winner, as the game's free-for-all does ("KAIRO TAKES THE
  // DUEL"), and hides the scoreline that puts "You" on its left.
  // Code, not a comment: the served main.ts has its comments stripped.
  const result = "const still = reducedMotion || lowGraphics();";
  // A knocked-out "me" in a 2v2 follows its living team-mate, zoomed in, and
  // calls its side "your team": a spectator (sharing the first fighter's
  // team as its copy) does neither.
  const partner = "me && (isTeams() || !!state?.raid) && me.hp <= 0";
  const yourTeam = "state.roundWinnerTeam === teamOf(me)";
  const hudOrder = "const hudOrder = isTeams()";
  const badgeLine = "const badge = !state.raid;";
  const neutral = `if (window.__promoSpectate && !isFfa()) { const w = state.players.filter((p) => p.id !== myId && (isTeams() ? p.team === state.winnerTeam : p.id === state.winner)).map((p) => escape(p.name)); heading = w.join(" & ") + (w.length > 1 ? " take the " : " takes the ") + (isTeams() ? "2v2" : "duel"); } ${result}`;
  // A whole-court spectator film (WHOLE_COURT=1) frames the court as a
  // computer does: all of it and the stands above, whatever the screen's
  // shape. A touch screen held sideways covers the screen instead
  // (arenaViewport), cutting the court's foot on a 16:9 phone (owner,
  // 9 Dec: "chỉ hụt mép đáy sân"). Recorder-only: the game is unchanged.
  const viewport = "const base = arenaViewport(width, height, landscape, top);";
  await page.route(
    /\/apps\/client\/src\/follow-camera\.ts(?:\?|$)/,
    async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      expect(body.split(viewport).length, "the camera's fit").toBe(2);
      await route.fulfill({
        response,
        body: body.replace(
          viewport,
          "const base = arenaViewport(width, height, landscape && !window.__promoContain, top);",
        ),
      });
    },
  );
  // Each patch to the served client, by the file that holds its code (the
  // battle moved out of main.ts into battle/, 11 Dec). Every anchor must be
  // there exactly once, or the recording stops: it never films a game it
  // failed to patch.
  const patches: Record<string, [string, string, string][]> = {
    "battle/arena-scene.ts": [
      [
        marker,
        "if (!state || !local || window.__promoSeat) return;",
        "sendInput's guard",
      ],
      [
        watch,
        "const spectated = state && !window.__promoWhole ? (window.__promoWatch ? (window.__promoWatch === '*' ? undefined : state.players.find((p) => p.id === window.__promoWatch)) : pvpSpectator.target(state, myId)) : undefined;",
        "the camera's watched fighter",
      ],
      [
        fill,
        "const fill = !window.__promoWhole && desktopFill(",
        "the desktop's court camera",
      ],
      [
        "const hitZoom =",
        "if (window.__frame) { const f = window.__frame, z = this.scale.width / f.w; view = { ...view, x: f.x, y: f.y, zoomX: z, zoomY: z }; } const hitZoom =",
        "the move's own frame",
      ],
      [
        partner,
        `!window.__promoSpectate && ${partner}`,
        "the 2v2 partner camera",
      ],
    ],
    "battle/match-overlays.ts": [
      [count, 't("hub.mode.ffa")', "the free-for-all's label"],
      [result, neutral, "the result's scoreline"],
      [
        yourTeam,
        `!window.__promoSpectate && ${yourTeam}`,
        "the round's 'your team'",
      ],
    ],
    // The spectator is a fifth, unseen player: kept off the score badge,
    // which would list it (an empty name and a 0) and put one fighter on
    // the left and three on the right.
    "battle/battle-hud.ts": [
      [hudOrder, "let hudOrder = isTeams()", "the score badge's fighters"],
      [
        badgeLine,
        `if (window.__promoSpectate) hudOrder = hudOrder.filter((p) => p.id !== myId); ${badgeLine}`,
        "the score badge's line",
      ],
    ],
    "battle/battle-renderer.ts": [
      [game, `window.__edgeGame = gameInstance; ${game}`, "the game's start"],
    ],
  };
  for (const [file, edits] of Object.entries(patches)) {
    const served = new RegExp(
      `/apps/client/src/${file.replace(/[./]/g, "\\$&")}(?:\\?|$)`,
    );
    await page.route(served, async (route) => {
      const response = await route.fetch();
      let body = await response.text();
      for (const [from, to, what] of edits) {
        expect(body.split(from).length, `${what} (${file})`).toBe(2);
        body = body.replace(from, to);
      }
      await route.fulfill({ response, body });
    });
  }
  if (phone || seat)
    await page.addInitScript(() => ((window as any).__promoSeat = true));
  if (spectate)
    await page.addInitScript(() => ((window as any).__promoSpectate = true));
  if (wholeCourt)
    await page.addInitScript(() => ((window as any).__promoContain = true));
  if (!phone)
    await page.addInitScript(() => ((window as any).__promoWhole = true));
  await page.clock.install();
  await openHub(page);
  if (phone) await setInsets(page, INSETS);
  // A raid's dump (scripts/game-sfx/scenes.ts) names its boss, a Spire
  // captain's its floor.
  await page.evaluate(
    (args) => (window as any).__room(...args),
    meta.mode === "spire"
      ? ["spire", { floor: meta.floor, stage: "playing", seats: 2 }]
      : meta.boss
        ? ["raid", { boss: meta.boss }]
        : ["pvp", { mode: meta.mode ?? "ffa", phase: "playing" }],
  );
  await openPlayPanel(page);
  await createRoom(page);
  await pushUntilBattle(page);
  // The Reveal and the result list every player, the spectator too (a
  // snapshot without "me" is not drawn): its card and rows stay hidden.
  if (spectate)
    await page.addStyleTag({
      content:
        ".rv-card.me, tr.me, li.me, .result-score { display: none !important; }",
    });
  // A spectator's Reel draws its own score header above the game, so the
  // game's score badge (names, scores, clock, round) is hidden over the court
  // (owner, 14 Dec: "Ẩn panel tỉ số trong trận luôn cho trống sân"). Its
  // note under it stays ("RING CLOSING · STAY INSIDE", overtime), and so do
  // the round's and the match's cards. Hidden, not removed, so the game's
  // layout is unchanged. HUD=1 keeps the badge.
  if (spectate && !process.env.HUD)
    await page.addStyleTag({
      content: `#hud .hud-side, #hud #timer, #hud #round-label { visibility: hidden !important; }
        #hud.hud::before { display: none !important; }
        #hud.hud { background: none !important; box-shadow: none !important; border: 0 !important; }`,
    });
  await page.addStyleTag({
    content: phone
      ? process.env.CONTROLS
        ? "#toast { display: none !important; }"
        : FILM
      : WIDE,
  });
  // In chunks: one message of a long free-for-all's snapshots (66 MB for
  // 138 s) closes the page.
  await page.evaluate((plan) => {
    (window as any).__promo = [];
    (window as any).__watch = plan;
  }, watchIds);
  // Each move's camera: points [seconds after the press, x, y, width] (court
  // px), eased from one to the next, so a move that grows is met by the frame.
  await page.evaluate((moves) => {
    const w = window as any;
    w.__aimCamera = (t: number) => {
      const move = moves.find((m: any) => t < m.to) ?? moves.at(-1),
        path = move.frame.path as number[][],
        at = t - move.pressed,
        next = path.findIndex((p) => p[0] > at),
        b = next < 0 ? path.at(-1)! : path[next],
        a = next < 1 ? b : path[next - 1],
        k = a === b ? 0 : (at - a[0]) / (b[0] - a[0]),
        e = k * k * (3 - 2 * k),
        mix = (i: number) => a[i] + (b[i] - a[i]) * e;
      w.__frame = { x: mix(1), y: mix(2), w: mix(3) };
    };
  }, dump.skills);
  for (let i = 0; i < snaps.length; i += 500)
    await page.evaluate(
      (part) => {
        (window as any).__promo.push(...part);
      },
      snaps.slice(i, i + 500),
    );
  const push = (i: number) =>
    page.evaluate((i) => {
      const w = window as any;
      w.__aimCamera(i / 30);
      w.__snap = w.__promo[Math.min(i, w.__promo.length - 1)];
      if (w.__watch)
        w.__promoWatch = w.__watch[Math.min(i, w.__watch.length - 1)];
      w.__push();
    }, i);
  // The fighters' art loads (real time, not recorded).
  for (let i = 0; i < 30; i++) {
    await push(Math.round(from * tick));
    await page.clock.runFor(1000 / tick);
  }
  await page.waitForTimeout(2000);
  // The court's art loads on its own time: on a cold server the first
  // seconds of a free-for-all were filmed on the harness's own court
  // (8 Dec). Wait (real time) until the match's court is the one shown.
  const court = (snaps[0] as any).arena as string;
  const shown = () =>
    page.evaluate(
      () =>
        (window as any).__edgeGame?.scene.getScene("arena")?.activeCourt ??
        null,
    );
  for (let waited = 0; (await shown()) !== court && waited < 40; waited++) {
    await push(Math.round(from * tick));
    await page.clock.runFor(1000 / tick);
    await page.waitForTimeout(500);
  }
  console.log(`court ${court}: shown ${await shown()}`);
  if (process.env.PROBE)
    console.log(
      "plates",
      await page.evaluate(() =>
        [...document.querySelectorAll(".battle-nameplate")].map(
          (e) =>
            `${(e as HTMLElement).dataset.fighter}:${e.textContent}:${(e as HTMLElement).hidden}`,
        ),
      ),
    );
  // Paused a moment ahead of the page's clock. Since the Lobby's dens paint
  // on their own (8 Dec), the clock's own time can run ahead of the page's
  // Date.now by more than a second ("Cannot fast-forward to the past"):
  // each try asks for a later moment.
  for (let tries = 0, ahead = 1000; ; tries++, ahead *= 3) {
    try {
      await page.clock.pauseAt((await page.evaluate(() => Date.now())) + ahead);
      break;
    } catch (e) {
      if (tries >= 5 || !String(e).includes("past")) throw e;
    }
  }
  await page.evaluate(() => {
    const w = window as any;
    w.__animClock = 0;
    w.__animStart = new WeakMap();
    w.__stepAnimations = (ms: number) => {
      w.__animClock += ms;
      for (const a of document.getAnimations()) {
        if (!w.__animStart.has(a)) {
          w.__animStart.set(
            a,
            w.__animClock - ms - (Number(a.currentTime) || 0),
          );
          a.pause();
        }
        a.currentTime = w.__animClock - w.__animStart.get(a);
      }
    };
  });

  // Wide: only the court's canvas, not the page's margins around it.
  // Wide: only the court's canvas, not the page's margins around it;
  // FULLPAGE=1 the whole page (the match's cards reach past the court).
  const canvas = await page.evaluate(() => {
    const r = document.querySelector("#game canvas")!.getBoundingClientRect();
    // Whole CSS pixels inside the canvas: even sizes for H.264.
    const x = Math.ceil(r.x),
      y = Math.ceil(r.y);
    return {
      x,
      y,
      width: Math.floor(r.right) - x,
      height: Math.floor(r.bottom) - y,
    };
  });
  const clip = phone || process.env.FULLPAGE ? undefined : canvas;
  console.log(`clip ${JSON.stringify(clip)}`);
  mkdirSync(OUT, { recursive: true });
  // SHOTS=t1,t2,…: no video, a picture of the whole page at each of those
  // seconds (played up to it from FROM), to see what the client shows.
  if (process.env.SHOTS) {
    let i = Math.round(from * tick);
    for (const at of process.env.SHOTS.split(",").map(Number)) {
      for (; i <= Math.round(at * tick); i++) {
        await push(i);
        await page.clock.runFor(1000 / tick);
        await page.evaluate(
          (ms) => (window as any).__stepAnimations(ms),
          1000 / tick,
        );
      }
      await page.screenshot({ path: join(OUT, `shot-${at}.png`) });
      if (process.env.FONTS) await fontsAreOurs(page);
      if (process.env.TREE)
        writeFileSync(
          join(OUT, `shot-${at}.txt`),
          await page.evaluate(() => {
            const lines: string[] = [];
            const walk = (e: Element, depth: number) => {
              const r = e.getBoundingClientRect();
              if (r.width && r.height && depth < 6)
                lines.push(
                  `${"  ".repeat(depth)}${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}.${[...e.classList].join(".")} [${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}]`,
                );
              if (depth < 6) [...e.children].forEach((c) => walk(c, depth + 1));
            };
            document
              .querySelectorAll(
                "#arena-overlay, .result-screen, [class*=result]",
              )
              .forEach((e) => walk(e, 0));
            return lines.join("\n");
          }),
        );
    }
    await context.close();
    return;
  }
  const name = `${VIEW}-${FPS}fps`;
  // CAMERA_ONLY=1: play it through again without a picture, writing only the
  // game camera's view each frame (name-camera.json), for a master recorded
  // before the camera was written down. The same timeline draws the same.
  const cameraOnly = !!process.env.CAMERA_ONLY;
  // What a cut needs to place the court in the video (direct.py, reel.py):
  // the court's canvas in CSS pixels, the scale, the frame's first second.
  if (!cameraOnly)
    writeFileSync(
      join(OUT, `${name}.json`),
      JSON.stringify({
        canvas,
        clip: clip ?? null,
        viewport: page.viewportSize(),
        scale: SCALE,
        fps: FPS,
        from,
        intro,
        view: VIEW,
        // The seat filmed as "me", and the phone's safe areas (CSS px).
        player: spectate
          ? null
          : phone
            ? player
            : seat === undefined
              ? null
              : Number(seat),
        insets: phone ? INSETS : null,
        // A spectator's master (no "YOU"), and one of the whole court with
        // no camera, which reel.py cuts its own windows from.
        spectate,
        whole: wholeCourt,
        // The names filmed over the fighters, by seat (reel.py writes them).
        names: NAMES,
      }),
    );
  const stills = join(OUT, `${name}-stills`);
  if (process.env.STILLS) mkdirSync(stills, { recursive: true });
  const ffmpeg = spawn(
    cameraOnly ? "true" : "ffmpeg",
    [
      "-y",
      "-loglevel",
      "error",
      "-f",
      "image2pipe",
      "-framerate",
      String(FPS),
      "-i",
      "-",
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "12",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      join(OUT, `${name}.mp4`),
    ],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const done = new Promise((r) => ffmpeg.on("exit", r));
  let pushed = -1;
  // The game camera's view each frame, in world units (x, y, width,
  // height): reel.py's crop inside the phone's screen follows the fight
  // with it (where each fighter is on the screen).
  const views: number[][] = [];
  const frames = Math.round((to - from) * FPS);
  const started = Date.now();
  for (let f = 0; f < frames; f++) {
    const i = Math.floor((from + f / FPS) * tick + 1e-6);
    if (i !== pushed) {
      await push(i);
      pushed = i;
    }
    await page.evaluate((t) => (window as any).__aimCamera(t), from + f / FPS);
    await page.clock.runFor(1000 / FPS);
    views.push(
      await page.evaluate((ms) => {
        const w = window as any;
        w.__stepAnimations(ms);
        const scene = w.__edgeGame?.scene.getScene("arena");
        const v = scene?.cameras.main.worldView;
        w.__courts = w.__courts ?? [];
        w.__courts.push(scene?.activeCourt ?? null);
        return v
          ? [v.x, v.y, v.width, v.height].map((n: number) => +n.toFixed(1))
          : [];
      }, 1000 / FPS),
    );
    // WARM: seconds played first, unfilmed: the client's clock needs them to
    // catch up with the match after the wait for the court's art.
    if (cameraOnly || f < Math.round(WARM * FPS)) continue;
    if (f === Math.round(NAMED * FPS)) await fontsAreOurs(page);
    const png = await page.screenshot({ animations: "allow", clip });
    if (!ffmpeg.stdin.write(png))
      await new Promise((r) => ffmpeg.stdin.once("drain", r));
    if (process.env.STILLS && f % FPS === 0)
      writeFileSync(
        join(stills, `${String(f / FPS).padStart(3, "0")}.png`),
        png,
      );
    if (f % (FPS * 2) === 0)
      console.log(
        `frame ${f}/${frames} (${((Date.now() - started) / 1000).toFixed(0)} s)`,
      );
  }
  ffmpeg.stdin.end();
  await done;
  writeFileSync(join(OUT, `${name}-camera.json`), JSON.stringify(views));
  // Every frame on the match's court, or say which were not.
  const courts: (string | null)[] = await page.evaluate(
    () => (window as any).__courts,
  );
  const wrong = courts.flatMap((c, f) => (c !== court ? [f] : []));
  if (wrong.length)
    console.log(
      `WRONG COURT in ${wrong.length} frames, ${wrong[0]}–${wrong[wrong.length - 1]} (shown ${courts[wrong[0]]}, the match's ${court})`,
    );
  await context.close();
});
