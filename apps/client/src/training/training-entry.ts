/**
 * Who the training match is for, and the ways in and out of it. The account
 * says whether its first battle is one (GET /api/account/training); this
 * device asks once per account, and learns the rest from playing it.
 */
import {
  TRAINING_FIGHTER,
  trainingStateSchema,
} from "../../../../packages/shared/src/training";
import {
  connected,
  myId,
  setMenuOpen,
  setSelected,
  setSettingsOpen,
  state,
  watching,
} from "../app/app-state";
import { $ } from "../app/dom";
import { rememberHomeFighter } from "../home-screen";
import { toast } from "../app/toast";
import type { AccountUI } from "../accounts";
import { audio } from "../battle/scene-deps";
import { t } from "../i18n";
import { identity } from "../net/identity";
import { request } from "../net/request";
import { party, stopWatching } from "../party/party";
import { leave } from "../room/leave";
import { bindSkip } from "./training-guide";

/** PLAY waits this long for the account's answer, then plays on (ms). */
const ANSWER_WAIT_MS = 1500;

interface TrainingDeps {
  accountsUI: () => AccountUI | undefined;
  /** The account's answer changed what the Lobby shows. */
  changed: () => void;
  /** The first choice of a fighter, of them all. */
  chooseFighter: () => void;
}
let deps: TrainingDeps | undefined;
export function bindTraining(given: TrainingDeps) {
  deps = given;
  bindSkip(skipTraining);
}

/** The Lobby looks again at what it shows. */
export const lookAgain = () => deps?.changed();

let known:
  | { account: string; due: boolean; asking: boolean; answer: Promise<void> }
  | undefined;
const accountId = () => deps?.accountsUI()?.account?.id;

/** The account whose first battle is behind it, for good, as this device last
 *  heard: it isn't asked, nor waited for, at each start. */
const BEHIND_KEY = "arena-first-battle-behind";
const firstBattleBehind = (account: string) => {
  try {
    return localStorage.getItem(BEHIND_KEY) === account;
  } catch {
    return false;
  }
};
function keepFirstBattleBehind(account: string) {
  try {
    localStorage.setItem(BEHIND_KEY, account);
  } catch {
    /* No storage: the account is asked at each start. */
  }
}

/** Is this player's first battle the training? (As far as is known now.) */
export const trainingDue = () => !!known?.due && known.account === accountId();

/** Ask the account, once. `isNew`: nobody else is worth a request. */
export function learnTrainingDue(isNew: boolean) {
  const account = accountId();
  if (!account || !isNew || known?.account === account) return;
  if (firstBattleBehind(account)) return;
  const mine: NonNullable<typeof known> = {
    account,
    due: false,
    asking: true,
    answer: Promise.resolve(),
  };
  known = mine;
  mine.answer = deps!
    .accountsUI()!
    .api("/api/account/training")
    .then((body) => {
      const answer = trainingStateSchema.safeParse(body);
      if (!answer.success)
        return console.warn("training: unreadable state", answer.error.issues);
      if (!answer.data.due) return keepFirstBattleBehind(account);
      if (known !== mine) return;
      mine.due = true;
      // Not a choice of theirs: nothing is remembered.
      if (!myId) setSelected(TRAINING_FIGHTER);
    })
    // No answer: they play as everyone does.
    .catch((error: unknown) =>
      console.warn("training: the account didn't say if it is due", error),
    )
    .finally(() => {
      mine.asking = false;
      // What waited for the answer (first-battle.ts) may come now.
      if (known === mine) lookAgain();
    });
}
/** It is, or the account hasn't said yet. */
export const trainingMayBeDue = () =>
  known?.account === accountId() && !!(known?.due || known?.asking);
/** They have been in another room, and may have finished a match there: the
 *  account is asked again. */
export function trainingMayBeOver() {
  if (myId && state && !state.training) known = undefined;
}
/** The account hasn't said yet. */
export const trainingAsking = () =>
  known?.account === accountId() && !!known?.asking;
/** The same, having waited for an answer that is on its way. */
export async function trainingOwed(): Promise<boolean> {
  await Promise.race([
    known?.answer,
    new Promise((resolve) => setTimeout(resolve, ANSWER_WAIT_MS)),
  ]);
  // No answer in time: this once, they play as everyone does.
  if (known) known.asking = false;
  return trainingDue();
}
/** Until the training ends their fighter is the one it teaches; in a party
 *  the friends come first, and so does the choice. */
export const fighterLater = () =>
  trainingDue() && (party?.members.length ?? 0) <= 1;
/** Says so, and true, when a fighter can't be chosen yet. */
export function tellFighterLater(): boolean {
  if (!fighterLater()) return false;
  toast(t("training.locked"));
  return true;
}
/** Done or skipped: the whole game is open. */
export function trainingOver() {
  if (trainingDue()) known!.due = false;
}

/** On the way from the training's room to choosing a fighter. */
let choosing = false;
export const choosingFighter = () => choosing;

let starting = false;
export async function startTraining(replay = false) {
  if (starting || !deps?.accountsUI()?.ensurePlayer()) return;
  if (myId) return toast(t("hub.toast.leaveRoomFirst"), "warn");
  if (!connected) return toast(t("hub.toast.waitServer"), "warn");
  starting = true;
  try {
    if (watching) await stopWatching();
    audio.unlock();
    $<HTMLDialogElement>("dialog").close();
    setSettingsOpen(false);
    setMenuOpen(false);
    const name = deps.accountsUI()!.account?.displayName ?? "Player";
    identity(await request("training", { name, replay }));
  } finally {
    starting = false;
  }
}

/** Out of the training room, and on to choosing a fighter (not a replay). */
async function leaveTraining(learned = false) {
  const replay = state?.training?.replay;
  if (!replay) trainingOver();
  // The one fighter they know is theirs until they pick another.
  if (learned && !replay) rememberHomeFighter(TRAINING_FIGHTER);
  choosing = !replay;
  try {
    if ((await leave(false)) && !replay) deps?.chooseFighter();
  } finally {
    choosing = false;
  }
}
async function skipTraining() {
  const reply = await request("training-skip", {});
  if (reply.ok) await leaveTraining();
}
export const finishTraining = () => leaveTraining(true);
/** Once more, from its end: a replay pays nothing. */
export async function trainAgain() {
  trainingOver();
  if (await leave(false)) await startTraining(true);
}
