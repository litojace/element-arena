/**
 * A story stage's results, its own sheet in place of a match's or a
 * raid's (owner, 20 Dec 2026): the stage, how it went, its three star
 * goals (each met one lit, NEW on those this fight added), the time, what
 * the first clear paid, whether the stars are saved, and two buttons:
 * Play again (gold, the stage again from the story: the server refuses a
 * story room's rematch) and Leave (red: back to the world map when the
 * stage was started there, world/map-return.ts; else to the Lobby).
 *
 * Drawn by the match's overlay (battle/match-overlays.ts) and the raid's
 * (raid-ui.ts, the Keeper) once a story room is finished
 * (`state.story`, room-plan.ts StorySnapshot). What the server saved
 * comes in its own message (`story-result`, story-finish.ts): kept here by
 * room (noteStoryResult) until the next room's.
 */
import type { Fighter, Snapshot } from "../../../../packages/shared/src/index";
import { storyStage } from "../../../../packages/shared/src/story/catalog";
import { storyLineKey } from "../../../../packages/shared/src/story/lines";
import type { StoryResultMessage } from "../../../../packages/shared/src/story/result";
import type { StoryPayout } from "../../../../packages/shared/src/story/rewards";
import {
  ALL_STARS,
  starCount,
} from "../../../../packages/shared/src/story/star-goals";
import { cosmeticPicture } from "../cosmetic-picture";
import { chestArt } from "./chest-art";
import { animateChestReveal, chestRevealStart } from "./chest-reveal";
import { t } from "../i18n";
import { iconLabel } from "../menu-icons";
import { setOverlayMarks, setOverlayMarkup } from "../overlay";
import { reducedMotion } from "../reduced-motion";
import { confettiMarkup, syncRewardMotion } from "../result-rewards";
import { titleColorOf } from "../title-colors";
import { titleTag } from "../title-tag";
import { esc, price, shardPrice, tag } from "../ui/components";
import { lowGraphics } from "../graphics-quality";
import { keeperHolding } from "./keeper-phase";
import { chime, leaveStage, playAgain } from "./story-result-actions";
import { heldStars, storyResultOf, storyWon } from "./story-result-store";
import { goalText } from "./story-goal-words";
import {
  animateStarReveal,
  playStarChimes,
  starRevealPlan,
} from "./star-reveal";
import { storyLine } from "./story-lines";
import { stageKicker } from "./stage-label";

/* ------------------------------------------------------------ the words */

/** m:ss. */
const clock = (seconds: number) => {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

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
      ? `<span class="story-pay-items">${p.items.map((id) => cosmeticPicture(id)).join("")}</span>`
      : "",
  ].filter(Boolean);
}

/** A chest's stars, from its payout's ref (rewards.ts chestRef). */
const chestStars = (ref: string) => Number(ref.split(":")[2]);

/**
 * What this win paid: the first clear, then each star chest it opened on
 * its own card (its moment: chest-reveal.ts), the chest drawn closed and
 * open, one over the other.
 */
function payMarkup(paid: readonly StoryPayout[]) {
  const first = paid.filter((p) => p.ref.startsWith("stage:"));
  const firstParts = first.flatMap(payParts);
  const head = firstParts.length
    ? `<section class="story-pay"><h3 class="story-pay-head">${esc(t("story.result.firstClear"))}</h3><p class="story-pay-row">${firstParts.join("")}</p></section>`
    : "";
  const chests = paid
    .filter((p) => p.ref.startsWith("chest:"))
    .map(
      (p) =>
        `<section class="story-pay is-chest"><span class="story-chest">${chestArt(false, " story-chest-closed")}${chestArt(true, " story-chest-open")}</span><h3 class="story-pay-head">${esc(t("storymap.chest.opening", { n: chestStars(p.ref) }))}</h3><p class="story-pay-row">${payParts(p).join("")}</p></section>`,
    )
    .join("");
  return head || chests ? `<div class="story-pays">${head}${chests}</div>` : "";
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
  // A Keeper's phase ends on its own line ("Cragmuff sits down.");
  // only a known story line (our own words): the title is markup.
  const heading =
    won && raid && keeperHolding(raid) && storyLineKey(raid.message ?? "")
      ? storyLine(raid.message ?? "")
      : esc(t(won ? "story.result.cleared" : "story.result.lost"));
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
  // Whether the stars are kept: bare words, a tick or a sign before them
  // in the state's colour (story-results.css); after a loss, a note.
  const save = !won
    ? `<p class="story-note">${esc(t("story.result.lostNote"))}</p>`
    : result?.status === "saved"
      ? `<p class="story-save is-saved" role="status">${esc(t("story.result.saved"))}</p>`
      : result?.status === "unavailable"
        ? `<p class="story-save is-error" role="status">${esc(t("story.result.unavailable"))}</p>`
        : `<p class="story-save" role="status">${esc(t("story.result.saving"))}</p>`;
  const pay = payMarkup(result?.recorded?.paid ?? []);
  const actions = `<div class="result-actions"><button class="primary btn-primary result-again" id="story-again">${iconLabel("again", t("story.result.again"))}</button><button class="secondary btn-secondary leave-button" id="story-leave">${iconLabel("leave", t("story.result.leave"))}</button></div>`;
  return `<div class="overlay-card action-overlay match-sheet story-sheet is-dark ${won ? "is-victory" : "is-defeat"}">${won && !still ? confettiMarkup() : ""}<span class="eyebrow">${esc(kicker)}</span><h2>${heading}</h2><div class="panel-scroll" tabindex="0" role="region" aria-label="${esc(t("story.result.stars", { n: starCount(held) }))}"><div class="story-body"><div class="story-cols"><div class="story-col">${stars}${goals}</div><div class="story-col">${time}${pay}${save}</div></div></div></div><div class="panel-actions">${actions}</div></div>`;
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
  playStarChimes(
    key,
    plan,
    chime,
    () => !!overlay.querySelector(".story-sheet"),
  );
  const again = overlay.querySelector<HTMLButtonElement>("#story-again");
  if (again) again.onclick = () => void playAgain(story.stageId, story.encore);
  const out = overlay.querySelector<HTMLButtonElement>("#story-leave");
  if (out) out.onclick = () => void leaveStage(state.code, story.stageId, won);
}
