/**
 * The training match on this device (docs/onboarding.md): with every
 * snapshot it says whether time is held here, tells the server, holds the
 * picture, and gives the view what to show for the step. The lesson itself
 * (when time stops, when a step is learned) is the server's.
 */
import { TRAINING_STEPS } from "../../../../packages/shared/src/training";
import { local, menuOpen, myId, settingsOpen, state } from "../app/app-state";
import { $ } from "../app/dom";
import { scene } from "../battle/arena-scene";
import { arenaLoading } from "../battle/battle-renderer";
import { usingPad } from "../battle/battle-state";
import { touch } from "../battle/scene-deps";
import { toPage } from "../battle/ult-callout";
import { t } from "../i18n";
import type { MessageKey } from "../i18n/lines";
import { caster, keyText, moveText } from "../input/controls";
import { request } from "../net/request";
import { esc } from "../ui/components";
import type { Rect } from "../ui/spotlight";
import { holding, resetClock, setHold, timeStopped } from "./clock";
import { GuideView, type GuideScene } from "./guide-view";
import { listenToGate } from "./input-gate";
import { askToSkip, padAsksToSkip } from "./skip";
import { guideStep, type GuideStep, type Hands } from "./steps";
import { LessonBar } from "./lesson-bar";
import { holdPicture, redrawPicture, runPicture } from "./still-picture";
import { LIGHT_REACH, SpotLight } from "./spot-light";

/** A player who waits this long gets the second line (ms). */
const IDLE_MS = 5000;
/** A hold is told again this often until the server has it (ms). */
const RETELL_MS = 500;
/** Radius of the court kept lit round whoever the step is about (world). */
const LOOK = 150;
/** A fighter with the name over it, round its place on the court (world). */
const FIGHTER_BOX = { w: 130, up: 100, down: 35 };

/** One training on the screen. */
interface Running {
  room: string;
  view: GuideView;
  bar: LessonBar;
  /** The light to walk to. */
  light: SpotLight;
  /** What the view shows now, and since when. */
  key: string;
  since: number;
  /** The step whose press was made, and the one time has stopped for. */
  pressed: number;
  stoppedFor: number;
  /** Where the player first stood: the paw rests once they walk. */
  from?: { x: number; y: number };
  /** The rival's health, and when it last fell. */
  rivalHp: number;
  hitAt: number;
  toldAt: number;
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
  setHold("loading", arenaLoading(state));
  tellHold(lesson.held);
  draw();
}

function open(room: string) {
  close();
  resetClock();
  const host = $("battle");
  now = {
    room,
    view: new GuideView(host),
    bar: new LessonBar(host, TRAINING_STEPS.length, () => void skip()),
    light: new SpotLight(),
    key: "",
    since: performance.now(),
    pressed: -1,
    stoppedFor: -1,
    rivalHp: Infinity,
    hitAt: performance.now(),
    toldAt: -Infinity,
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
  now = undefined;
  runPicture();
  resetClock();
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
  // Behind the question, and while it loads, there is nothing to press.
  const covered = holding("loading") || holding("ask");
  const next = covered ? undefined : sceneOf(now, stopped);
  const key = next ? next.key : "";
  if (key === now.key) return;
  // The second line joins the first: the wait goes on.
  if (!next?.hinted) now.since = performance.now();
  now.key = key;
  now.view.show(next?.show());
}

/** Whose words the lines use: a controller names its buttons, as keys do. */
const hands = (): Hands => (touch.enabled && !usingPad ? "touch" : "keys");
/** Which controls are on the screen: a phone's, with a controller too. */
const shownControls = (): Hands => (touch.enabled ? "touch" : "keys");
/** One sentence of a line; a key cap's own full stop ends none. */
const SENTENCE = /(?:\u0001[^\u0002]*\u0002|[^.!?。！？])+[.!?。！？]*/g;
/** The line, with the player's own keys as key caps. Each sentence stands
 *  on its own, so a line breaks between them first. */
function line(step: GuideStep, key: MessageKey) {
  const cap = (text: string) => `\u0001${text}\u0002`;
  const text = esc(
    t(key, {
      key: cap(step.key ? keyText(step.key) : ""),
      keys: cap(moveText()),
    }),
  );
  return (text.match(SENTENCE) ?? [text])
    .map((one) => `<span>${one.trim()}</span>`)
    .join(" ")
    .replaceAll("\u0001", "<kbd>")
    .replaceAll("\u0002", "</kbd>");
}

interface Shown {
  key: string;
  hinted: boolean;
  /** Made only when it changes: it reads the page. */
  show(): GuideScene;
}
function sceneOf(run: Running, stopped: boolean): Shown | undefined {
  const { step: index, waiting } = state!.training!;
  const step = guideStep(index);
  if (!step) return undefined;
  const at = performance.now(),
    on = hands(),
    waits = waiting && stopped;
  if (waits) run.stoppedFor = index;
  const goesOn = !!step.stays && run.pressed === index && !waiting;
  const comes = !!step.before && run.stoppedFor !== index && !waiting;
  if (!waits && !step.runs && !goesOn && !comes) return undefined;

  const idle = at - idleSince(run, index) > IDLE_MS;
  const letGo = waits && caster.aiming >= 0;
  const hint = letGo
    ? "training.letGo"
    : idle && !comes && !goesOn
      ? step.idle[on]
      : undefined;
  const walked = step.runs && hasWalked(run);
  const lineKey = comes ? step.before! : step.line[on];
  const lit = !comes && !(walked && !idle),
    where = step.control?.[shownControls()];
  return {
    key: [index, waits, lineKey, hint, lit, on, keyText("basic")].join(),
    hinted: !!hint,
    show: () => ({
      dim: waits,
      line: line(step, lineKey),
      hint: hint && line(step, hint),
      control: lit && where ? document.querySelector(where) : null,
      paw:
        on !== "touch" || !lit || goesOn
          ? undefined
          : step.runs
            ? "slide"
            : step.stays
              ? "hold"
              : "tap",
      slide: step.runs ? wayToTheLight() : undefined,
      look: waits ? lookAt(step) : undefined,
      avoid: [...fighterBoxes(), ...lightBox()],
    }),
  };
}
/** Since when nothing came of it: in the fight, the rival's last loss. */
function idleSince(run: Running, index: number) {
  if (TRAINING_STEPS[index]?.id !== "finish") return run.since;
  const hp = state!.players.find((p) => p.id !== myId)?.hp ?? 0;
  if (hp < run.rivalHp) run.hitAt = performance.now();
  run.rivalHp = hp;
  return Math.max(run.hitAt, run.since);
}
function hasWalked(run: Running) {
  if (!local) return false;
  run.from ??= { x: local.x, y: local.y };
  return Math.hypot(local.x - run.from.x, local.y - run.from.y) > 60;
}
/** A place on the court, on the page; `unit`: page pixels to one of its. */
function onPage(x: number, y: number) {
  const view = scene?.aimView;
  if (!view) return undefined;
  const at = toPage(x, y, view, scene!.scale),
    page = $("game").getBoundingClientRect();
  return {
    x: page.left + at.x,
    y: page.top + at.y,
    unit: view.zoomX * scene!.scale.zoom,
  };
}
/** The circle of court that stays lit, on the page. */
function lookAt(step: GuideStep): GuideScene["look"] {
  const who = state!.players.find((p) =>
    step.watch === "rival" ? p.id !== myId : p.id === myId,
  );
  const at = step.watch && who && onPage(who.x, who.y);
  return at ? { x: at.x, y: at.y, r: LOOK * at.unit } : undefined;
}
/** Which way the joystick goes for the light. */
function wayToTheLight(): 1 | -1 {
  const me = state!.players.find((p) => p.id === myId),
    spot = state!.training!.spot;
  return me && spot && spot.x < me.x ? -1 : 1;
}
/** The light to walk to, its arrows too, on the page (if it is lit). */
function lightBox(): Rect[] {
  const spot = state!.training!.spot,
    at = spot && onPage(spot.x, spot.y);
  if (!at) return [];
  const reach = spot.r * LIGHT_REACH * at.unit;
  return [{ x: at.x - reach, y: at.y - reach, w: reach * 2, h: reach * 2 }];
}
/** The fighters, their names and health over them, on the page. */
function fighterBoxes(): Rect[] {
  return state!.players.flatMap(({ x, y }) => {
    const at = onPage(x, y);
    if (!at) return [];
    const { w, up, down } = FIGHTER_BOX;
    return [
      {
        x: at.x - (w / 2) * at.unit,
        y: at.y - up * at.unit,
        w: w * at.unit,
        h: (up + down) * at.unit,
      },
    ];
  });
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
