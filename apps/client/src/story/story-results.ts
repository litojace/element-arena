/**
 * A story stage's results, its own sheet in place of a match's or a
 * raid's (owner, 20 Dec 2026): the stage, how it went, its three star
 * goals (each met one lit, NEW on those this fight added), the time, what
 * the first clear paid, whether the stars are saved, and two buttons
 * (resultActions): after a win, Continue (gold) and Play again; after a
 * loss, Play again (gold) and Leave (red). Continue and Leave go back to the
 * world map when the stage was started there (world/map-return.ts), else to
 * the Lobby. Play again asks the story for the stage: the server refuses a
 * story room's rematch.
 *
 * Drawn by the match's overlay (battle/match-overlays.ts) and the raid's
 * (raid-ui.ts, the Keeper) once a story room is finished
 * (`state.story`, room-plan.ts StorySnapshot). What the server saved
 * comes in its own message (`story-result`, story-finish.ts): kept here by
 * room (noteStoryResult) until the next room's.
 */
import { noteWon } from "./notes/prize";
import type { Fighter, Snapshot } from "../../../../packages/shared/src/index";
import type { RaidState } from "../../../../packages/shared/src/raid";
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import { escortLostLine } from "../../../../packages/shared/src/story/escort";
import { storyLineKey } from "../../../../packages/shared/src/story/lines";
import {
  storyResultMessageSchema,
  type StoryResultMessage,
} from "../../../../packages/shared/src/story/result";
import type { StoryPayout } from "../../../../packages/shared/src/story/rewards";
import {
  floorGameOf,
  type StoryStageKind,
} from "../../../../packages/shared/src/story/types";
import {
  ALL_STARS,
  CLEAR_STAR,
  starCount,
} from "../../../../packages/shared/src/story/star-goals";
import type { StoryChapter } from "../../../../packages/shared/src/story/types";
import { itemPicture } from "../shop-ui";
import { chestArt, type ChestState } from "./chest/chest-art";
import { animateChestReveal, chestRevealStart } from "./chest/chest-reveal";
import { t } from "../i18n";
import { iconLabel } from "../menu-icons";
import { hasMapOrigin, returnToStoryMap } from "./world/map-return";
import { setOverlayMarks, setOverlayMarkup } from "../overlay";
import { reducedMotion } from "../reduced-motion";
import { confettiMarkup, syncRewardMotion } from "../result-rewards";
import { teamOf } from "../room/teams";
import { titleColorOf } from "../title-colors";
import { titleTag } from "../title-tag";
import { esc, price, shardPrice, tag } from "../ui/components";
import { lowGraphics } from "../graphics-quality";
import { noteStageWon } from "./finished-chapters";
import { keeperHolding } from "./keeper-phase";
import type { CueId } from "../sfx-recipes";
import { friendUpsMarkup } from "./friend-ups";
import { goalText } from "./story-goal-words";
import {
  animateStarReveal,
  playStarChimes,
  starRevealPlan,
} from "./star-reveal";
import { storyLine } from "./story-lines";
import { stageKicker } from "./stage-label";

/* ------------------------------------------------------------ the result */

let latest: { code: string; result: StoryResultMessage } | undefined;

/**
 * The server's `story-result`, checked at the edge and kept for the room
 * it came in (`code`); false when it isn't one.
 */
export function noteStoryResult(code: string | undefined, data: unknown) {
  const parsed = storyResultMessageSchema.safeParse(data);
  if (!parsed.success || !code) {
    console.warn("story-result: not a story result", {
      room: code,
      issues: parsed.error?.issues.map((i) => i.path.join(".")),
    });
    return false;
  }
  latest = { code, result: parsed.data };
  if (parsed.data.recorded) noteStageWon(parsed.data.stageId);
  for (const check of [...saveWaiters]) check();
  return true;
}

/** How long Continue waits for the save before opening the map anyway. */
export const SAVE_WAIT_MS = 6000;
const saveWaiters = new Set<() => void>();
const saveEnded = (code: string) =>
  latest?.code === code && latest.result.status !== "saving";

/**
 * Resolves once room `code`'s result is past "saving" (saved, unavailable
 * or lost): true, or false after `timeoutMs` without it. The map reads
 * the player's stars from the server, so it opens after the save.
 */
export function whenStorySaveEnds(
  code: string,
  timeoutMs = SAVE_WAIT_MS,
): Promise<boolean> {
  if (saveEnded(code)) return Promise.resolve(true);
  return new Promise((resolve) => {
    const done = (ended: boolean) => {
      clearTimeout(timer);
      saveWaiters.delete(check);
      resolve(ended);
    };
    const check = () => {
      if (saveEnded(code)) done(true);
    };
    const timer = setTimeout(() => done(false), timeoutMs);
    saveWaiters.add(check);
  });
}

/** This room's saved result, once the server has sent it. */
export function storyResultOf(state: Snapshot) {
  return latest &&
    latest.code === state.code &&
    latest.result.stageId === state.story?.stageId &&
    latest.result.encore === state.story.encore
    ? latest.result
    : undefined;
}

/** For tests: forget the kept result. */
export const forgetStoryResult = () => (latest = undefined);

/* ------------------------------------------------------------ the words */

/** m:ss. */
const clock = (seconds: number) => {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/**
 * The stars to show: what you hold now (the database's answer), else what
 * this fight earned; a win always earns the first star, even before the
 * server says.
 */
export function heldStars(
  won: boolean,
  result: StoryResultMessage | undefined,
) {
  return result?.recorded?.stars ?? result?.stars ?? (won ? CLEAR_STAR : 0);
}

/** Whether you won: your side's, your own, or the raid's result. */
export function storyWon(state: Snapshot, me: Fighter) {
  if (state.raid) return state.raid.result === "victory";
  if (state.mode === "teams") return state.winnerTeam === teamOf(me);
  return state.winner === me.id;
}

/* ------------------------------------------------------------ the sheet */

/**
 * A star: its body, and a glint (a small light spot, upper left). Alone it
 * is an empty slot (a dim outline); a star won lays WON_STAR, gold with its
 * glint, over its slot, so the slot shows until the star comes in
 * (story-results.css, star-reveal.ts).
 */
const STAR =
  '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path class="story-star-body" d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.4l-5.8 3 1.1-6.4-4.7-4.6 6.5-.9Z"/><ellipse class="story-star-glint" cx="10" cy="9.4" rx="1.7" ry="0.95" transform="rotate(-32 10 9.4)"/></svg>';
const WON_STAR = STAR.replace("<svg ", '<svg class="story-star-won" ');

/**
 * What one payout gave: its amounts, each title on a line of its own, then
 * its items' pictures together (story-results.css).
 */
function payParts(p: StoryPayout) {
  return [
    p.coins ? price(p.coins) : "",
    p.shards ? shardPrice(p.shards) : "",
    p.xp
      ? `<span class="story-xp">${esc(t("story.result.xp", { n: p.xp.toLocaleString("en-US") }))}</span>`
      : "",
    ...p.titles.map(
      (name) =>
        `<span class="story-pay-title">${titleTag(name, titleColorOf(name))}</span>`,
    ),
    p.items.length
      ? `<span class="story-pay-items">${p.items.map((id) => itemPicture(id, "story-paid")).join("")}</span>`
      : "",
  ].filter(Boolean);
}

/** A chest's stars, from its payout's ref (rewards.ts chestRef). */
const chestStars = (ref: string) => Number(ref.split(":")[2]);

/**
 * What this win paid: the first clear, then each star chest it opened on
 * its own card (its moment: chest-reveal.ts), the chest drawn ready and
 * open, one over the other; then `friends`, the friendships it raised.
 */
function payMarkup(
  paid: readonly StoryPayout[],
  friends: string,
  chapter?: StoryChapter,
) {
  const first = paid.filter((p) => p.ref.startsWith("stage:"));
  const firstParts = [
    ...first.flatMap(payParts),
    ...first.map((p) => noteWon(p.ref.slice("stage:".length))),
  ].filter(Boolean);
  const head = firstParts.length
    ? `<section class="story-pay"><h3 class="story-pay-head">${esc(t("story.result.firstClear"))}</h3><p class="story-pay-row">${firstParts.join("")}</p></section>`
    : "";
  const chests = paid
    .filter((p) => p.ref.startsWith("chest:"))
    .map((p) => {
      const stars = chestStars(p.ref);
      const art = (state: ChestState) =>
        chapter ? chestArt({ chapter, stars, state, place: "result" }) : "";
      return `<section class="story-pay is-chest"><span class="story-chest">${art("ready")}${art("open")}</span><h3 class="story-pay-head">${esc(t("storymap.chest.opening", { n: stars }))}</h3><p class="story-pay-row">${payParts(p).join("")}</p></section>`;
    })
    .join("");
  const all = head + chests + friends;
  return all ? `<div class="story-pays">${all}</div>` : "";
}

/**
 * The sheet's two buttons, the one to press first in gold. A win goes on
 * along the trail, so nothing on it is a way out (red) and Play again is
 * the quiet one; a loss is tried again, or left.
 */
function resultActions(won: boolean) {
  const again = (look: string) =>
    `<button class="${look} result-again" id="story-again">${iconLabel("again", t("story.result.again"))}</button>`;
  const onward = `<button class="primary btn-primary" id="story-continue">${iconLabel("trail", t("storymap.continue"))}</button>`;
  const leave = `<button class="secondary btn-secondary leave-button" id="story-leave">${iconLabel("leave", t("story.result.leave"))}</button>`;
  const buttons = won
    ? onward + again("secondary btn-secondary")
    : again("primary btn-primary") + leave;
  return `<div class="result-actions">${buttons}</div>`;
}

/**
 * The line a stage ends on in place of "Stage clear!": a Keeper's phase's
 * ("Cragmuff sits down."), a floor game's ("Tussle: a draw."). Only a known
 * story line (our own words): the title is markup.
 */
function ownEndLine(raid: RaidState | undefined, kind?: StoryStageKind) {
  const said = raid?.message ?? "";
  const ends = keeperHolding(raid) || (kind && floorGameOf(kind));
  return ends && storyLineKey(said) ? storyLine(said) : "";
}

/** The sheet's markup (pure: the same facts give the same markup). */
export function storyResultsMarkup(
  state: Snapshot,
  me: Fighter,
  result: StoryResultMessage | undefined,
  still: boolean,
) {
  const story = state.story!;
  const found = storyStage(story.stageId);
  const won = result ? result.status !== "lost" : storyWon(state, me);
  const raid = state.raid;
  const heading =
    (won && ownEndLine(raid, found?.stage.kind)) ||
    esc(t(won ? "story.result.cleared" : "story.result.lost"));
  const kicker = stageKicker(story.stageId, story.encore);
  const held = heldStars(won, result);
  const added = result?.recorded?.added ?? 0;
  const lit = (i: number) => ((held >> i) & 1) === 1;
  // Each star won comes in on its own beat, with its ring, and lights its
  // goal (star-reveal.ts); all three, the row's glow. data-rw keeps a beat
  // that has run from running again when the sheet is drawn again
  // (syncRewardMotion); a star lit later (once saved) comes in then.
  const stars = `<p class="story-stars" role="img" aria-label="${esc(t("story.result.stars", { n: starCount(held) }))}">${
    held === ALL_STARS
      ? '<b class="story-stars-glow" aria-hidden="true" data-rw="story-all"></b>'
      : ""
  }${[0, 1, 2]
    .map((i) =>
      lit(i)
        ? `<i class="is-lit${(added >> i) & 1 ? " is-new" : ""}" data-star="${i}" data-rw="story-star-${i}">${STAR}${WON_STAR}<b class="story-star-ring" aria-hidden="true"></b></i>`
        : `<i>${STAR}</i>`,
    )
    .join("")}</p>`;
  const goals = found
    ? `<ul class="story-goals">${found.stage.goals
        .map(
          (goal, i) =>
            `<li class="${lit(i) ? "is-met" : ""}"${lit(i) ? ` data-goal="${i}" data-rw="story-goal-${i}"` : ""}>${lit(i) ? '<b class="story-goal-glow" aria-hidden="true"></b>' : ""}<i class="story-goal-star" aria-hidden="true">${STAR}${lit(i) ? WON_STAR : ""}</i><span class="story-goal-words">${esc(goalText(goal, found.stage))}</span>${(added >> i) & 1 ? tag(t("story.result.new"), "new") : ""}</li>`,
        )
        .join("")}</ul>`
    : "";
  const seconds = result?.seconds ?? (raid ? raid.elapsed : state.time);
  const time = `<p class="story-time">${esc(t("story.result.time", { time: clock(seconds) }))}</p>`;
  // After a loss, a note, or what a friend said as the stage was lost.
  const lostTo = escortLostLine(raid?.message);
  const note = won
    ? ""
    : `<p class="story-note">${esc(lostTo ? storyLine(lostTo) : t("story.result.lostNote"))}</p>`;
  // Whether the stars are kept: bare words, a tick or a sign before them
  // in the state's colour (story-results.css). They say when leaving is
  // safe, so they stand under the goals: beside them, a chest's card pushed
  // them under the sheet's end on a small phone (24 Dec 2026).
  const save = !won
    ? ""
    : result?.status === "saved"
      ? `<p class="story-save is-saved" role="status">${esc(t("story.result.saved"))}</p>`
      : result?.status === "unavailable"
        ? `<p class="story-save is-error" role="status">${esc(t("story.result.unavailable"))}</p>`
        : `<p class="story-save" role="status">${esc(t("story.result.saving"))}</p>`;
  const paid = result?.recorded?.paid ?? [];
  const friends = friendUpsMarkup(paid);
  const pay = payMarkup(paid, friends, found?.chapter);
  return `<div class="overlay-card action-overlay match-sheet story-sheet is-dark ${won ? "is-victory" : "is-defeat"}">${won && !still ? confettiMarkup() : ""}<span class="eyebrow">${esc(kicker)}</span><h2>${heading}</h2><div class="panel-scroll" tabindex="0" role="region" aria-label="${esc(t("story.result.stars", { n: starCount(held) }))}"><div class="story-body"><div class="story-cols${friends ? " has-friends" : ""}"><div class="story-col">${stars}${goals}${save}</div><div class="story-col">${time}${pay}${note}</div></div></div></div><div class="panel-actions">${resultActions(won)}</div></div>`;
}

/** What the sheet's buttons do, handed over once by main.ts. */
export interface StoryResultsDeps {
  /**
   * Out of the room (room/leave.ts; false: to the Lobby, not the Raids
   * screen). True once out.
   */
  leave: (returnToHub?: boolean) => Promise<boolean>;
  /** Ask for a stage again (story-start.ts). */
  askStage: (stageId: string, encore: boolean) => Promise<unknown>;
  /** Play a sound effect (audio.ts cue): a star's ting. */
  chime: (id: CueId) => void;
}
let deps: StoryResultsDeps | undefined;
export function bindStoryResults(given: StoryResultsDeps) {
  deps = given;
}

let starting = false;
/** Play again: out of this room, then the same stage (and Encore) again. */
async function playAgain(stageId: string, encore: boolean) {
  if (starting || !deps) return;
  starting = true;
  try {
    await deps.leave(false);
    await deps.askStage(stageId, encore);
  } finally {
    starting = false;
  }
}

let leaving = false;
/**
 * Continue, or a loss's Leave: out of this room, then back on the map it
 * was started from. A win waits on its sheet ("Saving your stars…") for the
 * save first, so the map shows the stage's new stars and picks the next
 * stop.
 */
async function backToMap(code: string, stageId: string, won: boolean) {
  if (leaving || !deps) return;
  leaving = true;
  try {
    if (won && hasMapOrigin() && !(await whenStorySaveEnds(code)))
      console.warn("story: the save didn't end before the map opened", {
        room: code,
        stage: stageId,
        waitedMs: SAVE_WAIT_MS,
      });
    if (await deps.leave(false)) returnToStoryMap(stageId);
  } finally {
    leaving = false;
  }
}

/** Draw a finished story room's sheet on the battle overlay. */
export function renderStoryResults(
  overlay: HTMLElement,
  state: Snapshot,
  me: Fighter,
) {
  const story = state.story!;
  setOverlayMarks(overlay, { "is-sheet": true });
  overlay.style.pointerEvents = "auto";
  const still = reducedMotion() || lowGraphics();
  const key = `story:${state.code}:${story.stageId}`;
  const result = storyResultOf(state);
  const redrawn = setOverlayMarkup(
    overlay,
    storyResultsMarkup(state, me, result, still),
    key,
    key,
  );
  // The stars come in on their beats (Reduce motion: at once, a graphics
  // level doesn't change it); drawn again, every part carries on where it
  // was, and each ting plays once.
  const won = result ? result.status !== "lost" : storyWon(state, me);
  const plan = starRevealPlan(heldStars(won, result), reducedMotion());
  if (redrawn) {
    animateStarReveal(overlay, plan);
    if (!still) animateChestReveal(overlay, chestRevealStart(plan));
    syncRewardMotion(overlay, key);
  }
  if (deps)
    playStarChimes(
      key,
      plan,
      deps.chime,
      () => !!overlay.querySelector(".story-sheet"),
    );
  const again = overlay.querySelector<HTMLButtonElement>("#story-again");
  if (again) again.onclick = () => void playAgain(story.stageId, story.encore);
  const out = overlay.querySelector<HTMLButtonElement>(
    "#story-continue, #story-leave",
  );
  if (out) out.onclick = () => void backToMap(state.code, story.stageId, won);
}
