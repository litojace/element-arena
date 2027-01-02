import {
  curtainHeld,
  curtainProgress,
  curtainStep,
  holdStartupCurtain,
  releaseStartupCurtain,
  serverReady,
  setCurtainArt,
  setCurtainRunner,
} from "./server-connection";
import {
  artForThisStart,
  prepareNextArt,
  type LoadingArt,
} from "./loading-art";
import { fetchSkillTiles } from "./skill-tiles";
import { lowGraphics } from "./graphics-quality";
import { lastHomeFighter } from "./home-screen";
import { wornSkin, wornSkinsKnown } from "./fighter-selection";
import { lastWornSkins } from "./profile-copy";
import { stillCosmeticsReady } from "./art/still-cosmetics";
import { pictureReady } from "./art/picture-ready";
import { tintPage } from "./app/page-tint";
import { t, type MessageKey } from "./i18n";
import { betweenMatches } from "./app/between-matches";
import { firstBattleBar, goesOn } from "./curtain/first-battle-bar";
import type { FirstBattleStage } from "./training/first-battle";

/**
 * Where startup has got to, as main.ts sees it:
 * - "account": the saved session is being checked;
 * - "profile": signed in, the profile (skins, fighter, avatar) is loading;
 * - "connecting": the profile is here, the hub connection isn't yet;
 * - "gate": a front-door screen that needs the player (sign up, log in,
 *   try again, another device);
 * - "provisional": the hub is drawn from this device's copy of the profile
 *   (profile-copy.ts) while the fresh one loads;
 * - "scene": the first real screen is drawn underneath (hub, room, battle);
 * - a new player's first battle (training/first-battle.ts) opens under this
 *   one loading: its "room" is asked for, its arena loads ({ arena }, 0 to
 *   1), and it is "ready" to play.
 */
export type StartupStage =
  | "account"
  | "profile"
  | "connecting"
  | "gate"
  | "provisional"
  | "scene"
  | FirstBattleStage;

/**
 * Once the server has answered, the longest the curtain waits for the rest.
 * Past it the game shows whatever it has (its own "Connecting…" panel, say):
 * a loading screen must never trap a player.
 */
export const CURTAIN_CAP_MS = 12_000;
/**
 * How long a hub drawn from the saved copy waits for the fresh profile
 * before the curtain lifts anyway. On a quick connection the fresh copy is
 * in by then (nothing can change on screen); on a slow one the saved copy
 * shows, and only what changed on another device updates after.
 */
export const COPY_GRACE_MS = 800;
/** The longest the drawn scene may take to finish its artwork. */
export const SCENE_SETTLE_MS = 2_500;
/**
 * Once the scene is complete, the longest the curtain waits for the Lobby's
 * panels to be ready (their data and code, accounts.ts warmLobby; owner,
 * 28 Nov: a tap on any tile opens it at once). On a quick connection they
 * are in before the scene is; past this a slow or failed answer lifts the
 * curtain anyway, and that panel fills in when it opens, as before.
 */
export const LOBBY_WAIT_MS = 1_500;
/** After the curtain lifts (its fade is over by then), the skill tiles start
 *  to come. Soon: a few at a time, they take longer on a slow connection. */
const TILES_AFTER_MS = 1_000;
/** And the next start's painting, which nobody waits for. */
const NEXT_ART_AFTER_MS = 3_000;

/**
 * Once the scene is complete, the longest the curtain waits for the
 * Lobby's song to be decoded (owner, 9 Dec: the music there at once). It
 * starts decoding at launch, so it is usually in long before.
 */
export const MUSIC_WAIT_MS = 6_000;
/** Whether the Lobby's song is decoded (or not coming), from audio.ts. */
let musicReady: (() => boolean) | undefined;
/** The curtain over the Lobby also waits for its song (MUSIC_WAIT_MS). */
export function curtainWaitsForMusic(ready: () => boolean) {
  musicReady = ready;
}

/**
 * Once the scene is complete, the longest the curtain waits for a new
 * player's account to say whether their first battle is the training
 * (training/first-battle.ts). It was asked when the Lobby was first drawn,
 * so the answer is usually in before the scene is complete.
 */
export const FIRST_BATTLE_WAIT_MS = 1_500;
let firstBattleAsked: (() => boolean) | undefined;
/** The curtain over a new player's Lobby also waits for that answer. */
export function curtainWaitsForFirstBattle(asked: () => boolean) {
  firstBattleAsked = asked;
}
/** What the Lobby's panels still wait for (the latest sign-in's). */
let lobbyJob: { done: boolean } | undefined;
/**
 * A sign-in is getting the Lobby's panels ready: the curtain also waits for
 * `job` (capped by LOBBY_WAIT_MS, and by CURTAIN_CAP_MS as ever). A later
 * sign-in's job replaces this one.
 */
export function curtainWaitsFor(job: Promise<unknown>) {
  const entry = { done: false };
  lobbyJob = entry;
  const end = () => {
    entry.done = true;
  };
  void job.then(end, end);
}

const STEPS: Record<
  "account" | "profile" | "connecting",
  [number, MessageKey]
> = {
  // No floor: until the server answers, its own estimate paces the bar.
  account: [0, "front.curtain.account"],
  profile: [0.5, "front.curtain.profile"],
  connecting: [0.72, "front.curtain.plaza"],
};

/** The bar goes on this far while the profile is asked for. */
const PROFILE_TO = 0.7;

/** The startup curtain has been started (later ones are covers again). */
let startedOnce = false;
/**
 * This start's painting, if it has one: read as the page starts and kept for
 * every later cover. By then the key holds the next start's (a new player
 * went in from the dawn sky under a painting: 2 Jan 2027).
 */
let painting: LoadingArt | undefined;

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * The scene underneath is complete: fonts, the pictures it shows decoded
 * (pictureReady: no half-drawn pop-in) and the Lobby fighter's live rig
 * posed (shop-preview.ts marks it .is-ready), or at Low what its still
 * wears painted (art/still-cosmetics.ts), then two frames so it is on
 * screen. All capped: missing art leaves its still fallback, as in play.
 */
export async function sceneSettled(limit = SCENE_SETTLE_MS) {
  const end = performance.now() + limit;
  const until = (job: Promise<unknown>) =>
    Promise.race([job, sleep(Math.max(0, end - performance.now()))]);
  // Started now, waited for below: it needs neither the fonts nor the
  // pictures, and they are mostly waiting.
  void stillCosmeticsReady();
  await until(document.fonts?.ready ?? Promise.resolve());
  // One layout read, once, at startup (never during a battle).
  const shown = Array.from(
    document.querySelectorAll<HTMLImageElement>("img"),
  ).filter(
    (img) =>
      !img.closest("#server-startup, #app-boot") &&
      img.loading !== "lazy" &&
      !!img.currentSrc &&
      img.getClientRects().length > 0,
  );
  await until(Promise.allSettled(shown.map(pictureReady)));
  while (performance.now() < end) {
    const rig = document.querySelector("#lobby-fighter-art");
    if (!rig || rig.classList.contains("is-ready") || lowGraphics()) break;
    await sleep(60);
  }
  await until(stillCosmeticsReady());
  await until(
    new Promise((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(resolve)),
    ),
  );
}

/**
 * Cover the game from its first frame until its first screen is complete,
 * the way big mobile games hold their splash until the account, the
 * player's look and the home screen's art are in. `stage` is asked every
 * 100 ms while the curtain is up. `again`: the game is already running (a
 * log-in from the front door, another account, the hub's connection back
 * after a drop), and the same curtain covers the way back in.
 */
export function startStartupCurtain(
  stage: () => StartupStage,
  settle: () => Promise<void> = () => sceneSettled(),
  again = false,
) {
  // Later covers (a log-in, another account, a dropped hub connection) use
  // the same curtain, fading in over what was showing.
  // Not before the startup one (the first screens are drawn before it is
  // started), and never twice at once.
  if (again && (!startedOnce || curtainHeld())) return;
  if (!startedOnce) painting = artForThisStart();
  startedOnce = true;
  holdStartupCurtain(undefined, again);
  // The painting the last start chose and downloaded (none on a first start:
  // the dawn sky). The curtain waits for nothing but the game: it opens
  // as soon as the first screen is complete (the owner, 20 Nov: no "Tap to
  // enter", no reading time). No gameplay tips on it since 27 Nov (the
  // owner: they and the status line covered the painting).
  // (Since 22 Nov a launch lifts it onto the title screen, title-screen.ts,
  // whose Start is the one tap; the curtain itself still never waits.)
  setCurtainArt(painting ?? null);
  // The runner on the bar: the fighter this device showed last, in the skin
  // it last wore here until the profile says what it wears now.
  const lastWorn = lastWornSkins();
  const runner = () => {
    const id = lastHomeFighter();
    const skin = wornSkinsKnown() ? wornSkin(id) : lastWorn[id];
    setCurtainRunner(id, skin ?? null);
  };
  runner();
  /** When the scene was first drawn, and what its settling was for. */
  let sceneSince: number | undefined;
  let settledFor: StartupStage | undefined;
  let settling: StartupStage | undefined;
  let readySince: number | undefined;
  let profileSince: number | undefined;
  /** Where the bar was as the first battle began to open, and when it was
   *  last moved on. */
  let firstBattle: { from: number; at: number } | undefined;
  /** When the scene was first complete (LOBBY_WAIT_MS counts from it). */
  let settledAt: number | undefined;
  /** Everything is in: lift the curtain. */
  const finish = (now = false) => {
    clearInterval(poll);
    // (Lifted at once: onto the front door, under the same sky.)
    tintPage(now ? "sky" : "game");
    releaseStartupCurtain(now);
    // The game is up: fetch the skill tiles, a few at a time as it idles, and
    // in a quiet moment choose the next start's painting, once, so it is here
    // before that curtain needs it. (Never during a match: a new player's
    // first one follows this curtain.)
    setTimeout(fetchSkillTiles, TILES_AFTER_MS);
    if (again) return;
    setTimeout(async () => {
      await betweenMatches();
      prepareNextArt(painting?.id);
    }, NEXT_ART_AFTER_MS);
  };
  /** The first battle is this far: the bar goes on, and keeps going. */
  const firstBattleStep = (arena: number) => {
    const now = performance.now(),
      value = curtainProgress();
    firstBattle ??= { from: value, at: now };
    const ms = now - firstBattle.at,
      next = firstBattleBar(value, ms, arena, firstBattle.from);
    firstBattle.at = now;
    curtainStep(next, t("front.curtain.fighter"), true);
  };
  const tick = () => {
    if (!curtainHeld()) return clearInterval(poll);
    runner();
    if (serverReady()) readySince ??= performance.now();
    else readySince = undefined;
    const now = stage();
    // The first battle's arena: its own wait ends by itself (arena-wait.ts).
    if (typeof now === "object") {
      return firstBattleStep(now.arena);
    }
    if (
      readySince !== undefined &&
      performance.now() - readySince > CURTAIN_CAP_MS
    )
      return finish();
    // A front-door screen waits for the player: lift without the reading
    // pause (the status needn't be read to sign in).
    if (now === "gate") return finish(true);
    if (now === "ready") return finish();
    // (Asked for while the connection opens, or not known yet.)
    const first = firstBattleAsked?.();
    if (now === "room" || (now === "connecting" && first))
      return firstBattleStep(0);
    if (now === "scene" || now === "provisional") {
      sceneSince ??= performance.now();
      // (The bar keeps room for the first battle, if that comes next.)
      if (first) firstBattleStep(0);
      else curtainStep(0.88, t("front.curtain.fighter"));
      // Settle the scene, and again once if the fresh profile redrew it
      // (another fighter or skin from another device).
      if (!settling && settledFor !== now && settledFor !== "scene") {
        settling = now;
        const done = () => {
          settledFor = settling;
          settling = undefined;
        };
        void settle().then(done, done);
      }
      if (settling || !settledFor) return;
      settledAt ??= performance.now();
      if (first && performance.now() - settledAt < FIRST_BATTLE_WAIT_MS) return;
      // The Lobby's panels, a moment more (not under a battle: a room
      // rejoined at startup has no Lobby to tap).
      if (
        lobbyJob &&
        !lobbyJob.done &&
        !document.body.classList.contains("battle-active") &&
        performance.now() - settledAt < LOBBY_WAIT_MS
      ) {
        curtainStep(0.94, t("front.curtain.lobby"));
        return;
      }
      // The Lobby's song, decoded, so the Lobby opens to its music.
      if (
        musicReady &&
        !musicReady() &&
        !document.body.classList.contains("battle-active") &&
        performance.now() - settledAt < MUSIC_WAIT_MS
      ) {
        curtainStep(0.96, t("front.curtain.lobby"));
        return;
      }
      if (now === "scene" || performance.now() - sceneSince > COPY_GRACE_MS)
        finish();
      return;
    }
    const [at, message] = STEPS[now];
    if (now !== "profile") return curtainStep(at, t(message));
    // (A new account is made meanwhile: the bar goes on.)
    profileSince ??= performance.now();
    const waited = performance.now() - profileSince;
    curtainStep(goesOn(at, PROFILE_TO, waited), t(message), true);
  };
  const poll = setInterval(tick, 100);
  tick();
}
