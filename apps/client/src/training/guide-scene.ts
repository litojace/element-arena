/**
 * What the guide shows now: which controls are lit, the line, the paw and
 * what of the court stays bright, from the lesson's step and what the player
 * has done so far (training-guide.ts keeps that).
 */
import {
  TRAINING_STEPS,
  wayMove,
  type WayOut,
} from "../../../../packages/shared/src/training";
import { local, myId, state } from "../app/app-state";
import { usingPad } from "../battle/battle-state";
import { touch } from "../battle/scene-deps";
import type { MessageKey } from "../i18n/lines";
import { caster, keyText } from "../input/controls";
import {
  fighterBoxes,
  groundWay,
  iceBox,
  iceLook,
  lightBox,
  lookAt,
  orbLook,
  orbWay,
  wayToTheLight,
} from "./guide-places";
import type { GuideScene } from "./guide-view";
import { line } from "./guide-words";
import { guideStep, type GuideStep, type Hands } from "./steps";
import { heldWayOut, reminded } from "./way-out";

/** A player who waits this long gets the second line (ms). */
const IDLE_MS = 5000;
/** What the player has done so far, as far as the guide goes by it. */
export interface Progress {
  /** What the view shows now, and since when. */
  key: string;
  since: number;
  /** The step whose press was made, and the one time has stopped for. */
  pressed: number;
  stoppedFor: number;
  /** The step that runs, when it began (the match's clock) and where the
   *  player stood: the paw rests once they walk. */
  begun?: { step: number; time: number; x: number; y: number };
  /** The rival's health, and when it last fell. */
  rivalHp: number;
  hitAt: number;
}

/** Whose words the lines use: a controller names its buttons, as keys do. */
const hands = (): Hands => (touch.enabled && !usingPad ? "touch" : "keys");
/** Which controls are on the screen: a phone's, with a controller too. */
const shownControls = (): Hands => (touch.enabled ? "touch" : "keys");
export interface Shown {
  key: string;
  hinted: boolean;
  /** Made only when it changes: it reads the page. */
  show(): GuideScene;
}
export function sceneOf(run: Progress, stopped: boolean): Shown | undefined {
  const { step: index, waiting, way } = state!.training!;
  const step = guideStep(index);
  if (!step) return undefined;
  begin(run, index);
  const waits = waiting && stopped;
  if (waits) run.stoppedFor = index;
  if (waits && step.way && way) return wayScene(run, index, step, way);
  const at = performance.now(),
    on = hands(),
    went = run.pressed === index && !waiting;
  const orbLies = !!state!.training!.spot?.orb;
  if (step.after && (step.orb ? state!.training!.healed : went))
    return lineAlone(index, step, step.after);
  if (step.orb && !orbLies) return undefined;
  const goesOn = !!step.stays && went;
  const comes = !!step.before && run.stoppedFor !== index && !waiting;
  if (!waits && !step.runs && !goesOn && !comes) return undefined;

  const idle = at - idleSince(run, index) > IDLE_MS;
  const letGo = waits && caster.aiming >= 0;
  const hint = letGo
    ? "training.letGo"
    : idle && !comes && !goesOn
      ? step.idle[on]
      : undefined;
  const walked = step.runs && !waits && hasWalked(run);
  const lineKey = comes ? step.before! : (lineThen(step, run) ?? step.line[on]);
  const lit = !comes && !(walked && !idle),
    where = step.control?.[shownControls()];
  return {
    key: [index, waits, lineKey, hint, lit, on, keyText("basic")].join(),
    hinted: !!hint,
    show: () => ({
      dim: waits,
      line: line(step, lineKey),
      hint: hint && line(step, hint),
      controls: lit ? found(where) : [],
      paw:
        on !== "touch" || !lit || goesOn
          ? undefined
          : step.runs
            ? "slide"
            : step.stays
              ? "hold"
              : "tap",
      slide: step.runs ? wayToTheLight() : undefined,
      look: waits ? (orbLies ? orbLook() : lookAt(step)) : undefined,
      way: waits && orbLies ? orbWay() : undefined,
      avoid: [...fighterBoxes(), ...lightBox()],
    }),
  };
}
const found = (...selectors: (string | undefined)[]) =>
  selectors.flatMap((at) => (at && document.querySelector(at)) || []);

/** A line under the bar while the player watches what the press did. */
const lineAlone = (index: number, step: GuideStep, key: MessageKey): Shown => ({
  key: [index, key].join(),
  hinted: false,
  show: () => ({ dim: false, line: line(step, key), controls: [] }),
});

/**
 * The dash out of the ice: both controls lit, the way out on the ground. The
 * paw slides the stick until the player holds a way that leads out, then
 * taps the dash.
 */
function wayScene(
  run: Progress,
  index: number,
  step: GuideStep,
  out: WayOut,
): Shown {
  const lines = step.way!,
    on = hands(),
    held = heldWayOut(out),
    dir = held ?? out.dir,
    ready = held !== undefined,
    lineKey = (ready ? lines.now : reminded() ? lines.again : step.line)[on],
    idle = performance.now() - run.since > IDLE_MS,
    hint = idle ? (ready ? step.idle : lines.idle)[on] : undefined;
  const stick = shownControls() === "touch" ? lines.stick : undefined,
    dash = step.control![shownControls()];
  return {
    key: [index, lineKey, hint, dir, on, keyText("dash")].join(),
    hinted: !!hint,
    show() {
      const way = groundWay(dir);
      return {
        dim: true,
        line: line(step, lineKey, dir),
        hint: hint && line(step, hint, dir),
        controls: ready ? found(dash, stick) : found(stick, dash),
        paw: on !== "touch" ? undefined : ready ? "tap" : "slide",
        slide: wayMove(dir),
        way,
        look: iceLook(out, dir),
        beside: iceBox(out, way),
        avoid: fighterBoxes(),
      };
    },
  };
}
/** Since when nothing came of it: in the fight, the rival's last loss. */
function idleSince(run: Progress, index: number) {
  if (TRAINING_STEPS[index]?.id !== "finish") return run.since;
  const hp = state!.players.find((p) => p.id !== myId)?.hp ?? 0;
  if (hp < run.rivalHp) run.hitAt = performance.now();
  run.rivalHp = hp;
  return Math.max(run.hitAt, run.since);
}
function begin(run: Progress, step: number) {
  if (run.begun?.step === step || !local) return;
  run.begun = { step, time: state!.time, x: local.x, y: local.y };
}
const hasWalked = ({ begun }: Progress) =>
  !!local && !!begun && Math.hypot(local.x - begun.x, local.y - begun.y) > 60;
/** Which of the step's later lines it has come to. */
const lineThen = ({ then = [] }: GuideStep, { begun }: Progress) =>
  begun && then.filter((t) => state!.time - begun.time >= t.from).at(-1)?.line;
