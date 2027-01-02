/**
 * The training match on this device (docs/onboarding.md): with every
 * snapshot it says whether time is held here, tells the server, holds the
 * picture, and gives the view what to show for the step. The lesson itself
 * (when time stops, when a step is learned) is the server's.
 */
import { TRAINING_STEPS } from "../../../../packages/shared/src/training";
import { menuOpen, myId, settingsOpen, state } from "../app/app-state";
import { $ } from "../app/dom";
import { scene } from "../battle/arena-scene";
import { arenaLoading } from "../battle/battle-renderer";
import { usingPad } from "../battle/battle-state";
import { request } from "../net/request";
import { curtainCovers } from "../server-connection";
import { holding, resetClock, setHold, timeStopped } from "./clock";
import { fighterBoxes, orbBoxes } from "./guide-places";
import { sceneOf, type Progress } from "./guide-scene";
import { GuideView } from "./guide-view";
import { listenToGate } from "./input-gate";
import { LessonBar } from "./lesson-bar";
import { OrbFacts } from "./orb-facts";
import { resetPush } from "./push";
import { askToSkip, padAsksToSkip } from "./skip";
import { SpotLight } from "./spot-light";
import { holdPicture, redrawPicture, runPicture } from "./still-picture";
import { resetWayOut } from "./way-out";

/** A hold is told again this often until the server has it (ms). */
const RETELL_MS = 500;
/** An orb under the bar or its line is looked for this often while the match
 *  runs (ms). */
const LOOK_MS = 250;
/** The health is seen to come back before the facts of it come up (ms). */
const HEAL_SEEN_MS = 900;
/** One training on the screen. */
interface Running extends Progress {
  room: string;
  view: GuideView;
  bar: LessonBar;
  /** The light to walk to. */
  light: SpotLight;
  /** What a player must know of orbs; gone once it is read. */
  facts?: OrbFacts;
  /** When the green orb was taken. */
  healedAt?: number;
  toldAt: number;
  /** When an orb under the bar or its line was last looked for. */
  lookedAt: number;
}
let now: Running | undefined;

/** The phone is held upright: the "turn your device" cover is up. */
let upright: MediaQueryList | undefined;
const uprightPhone = () =>
  (upright ??= matchMedia(
    "(orientation: portrait) and (pointer: coarse) and (hover: none)",
  )).matches;
const turned = () =>
  uprightPhone() ||
  (document.documentElement.classList.contains("ipad-gate") &&
    innerHeight > innerWidth);

/** Out of the room, skipped: given by training-entry.ts, so the battle's own
 *  code doesn't bring in rooms and settings. */
let skipTraining = async () => {};
export const bindSkip = (given: typeof skipTraining) =>
  void (skipTraining = given);

/** With every snapshot of a battle (battle/match-sync.ts). */
export function syncTraining() {
  const lesson = state?.training;
  if (!state || !lesson || !myId || state.phase !== "playing") return close();
  if (now?.room !== state.code) open(state.code);
  setHold(
    "menu",
    settingsOpen || menuOpen || $<HTMLDialogElement>("dialog").open,
  );
  setHold("away", document.hidden || turned());
  // (Under the loading curtain, for a first battle that opened there.)
  setHold("loading", arenaLoading(state) || curtainCovers());
  if (lesson.healed) now!.healedAt ??= performance.now();
  tellFacts();
  tellHold(lesson.held);
  draw();
}

/** The orbs' facts, once the green one has healed and nothing else is up. */
function tellFacts() {
  if (!now?.facts || now.healedAt === undefined || holding()) return;
  if (performance.now() - now.healedAt < HEAL_SEEN_MS) return;
  const { facts, room } = now;
  setHold("facts", true);
  void facts.show(usingPad).then(() => {
    if (now?.room !== room) return;
    now.facts = undefined;
    setHold("facts", false);
    // Time starts with the press, not with the next snapshot.
    syncTraining();
  });
}

function open(room: string) {
  close();
  resetClock();
  resetWayOut();
  resetPush();
  const host = $("battle");
  now = {
    room,
    view: new GuideView(host),
    bar: new LessonBar(host, TRAINING_STEPS.length, () => void skip()),
    light: new SpotLight(),
    facts: new OrbFacts(host, () => holding("ask") || holding("menu")),
    key: "",
    since: performance.now(),
    pressed: -1,
    stoppedFor: -1,
    rivalHp: Infinity,
    hitAt: performance.now(),
    toldAt: -Infinity,
    lookedAt: -Infinity,
  };
  document.body.classList.add("in-training");
  window.addEventListener("resize", resized);
  listenToGate({
    started() {
      if (!now) return;
      now.pressed = state!.training!.step;
      draw();
    },
    refused: () => now?.view.hop(),
  });
}
function close() {
  if (!now) return;
  now.view.remove();
  now.bar.remove();
  now.light.remove();
  now.facts?.remove();
  now = undefined;
  runPicture();
  resetClock();
  resetWayOut();
  resetPush();
  document.body.classList.remove("in-training");
  window.removeEventListener("resize", resized);
}

/** The server holds the room's time while this device does. */
function tellHold(held: boolean) {
  const want = holding(),
    at = performance.now();
  if (!now || want === held || at - now.toldAt < RETELL_MS) return;
  now.toldAt = at;
  void request("training-hold", { held: want }, true);
}

/** The picture, the bar and the guide, as they should be now. */
function draw() {
  if (!now || !state?.training) return;
  const stopped = timeStopped();
  if (stopped && !holding("loading")) holdPicture(scene);
  else runPicture();
  now.light.show(scene, state.training.spot);
  now.bar.show(state.training.step, !holding("loading"), usingPad);
  if (padAsksToSkip()) void skip();
  // Behind a panel, and while it loads, there is nothing to press.
  const covered = holding("loading") || holding("ask") || holding("facts");
  const next = covered ? undefined : sceneOf(now, stopped);
  const key = next ? next.key : "";
  const at = performance.now(),
    changed = key !== now.key;
  // Nobody has waited long for a line that isn't there yet.
  if (!next) now.since = at;
  if (changed) {
    // The second line joins the first: the wait goes on.
    if (!next?.hinted) now.since = at;
    now.key = key;
    now.view.show(next?.show());
  }
  // (A still picture is looked at once: the page is measured for it.)
  if (!changed && (stopped || at - now.lookedAt < LOOK_MS)) return;
  now.lookedAt = at;
  const orbs = orbBoxes();
  now.bar.makeWayFor(orbs);
  now.view.makeWayFor(orbs, orbs.length ? fighterBoxes() : []);
}

/** A new size: the controls move a moment later (the battle's layout). */
let resizing: ReturnType<typeof setTimeout> | undefined;
function resized() {
  redrawPicture(scene);
  clearTimeout(resizing);
  resizing = setTimeout(() => {
    if (!now) return;
    now.key = "";
    draw();
  }, 220);
}

async function skip() {
  const asked = askToSkip();
  // Time stops with the question, not with the next snapshot.
  syncTraining();
  if (await asked) await skipTraining();
  else syncTraining();
}
