/**
 * What the guide shows at each step of the training match: the control it
 * lights, its line, and what of the court stays lit. The steps and the press
 * each waits for are shared with the server (packages/shared/src/training.ts).
 */
import {
  TRAINING_STEPS,
  type TrainingStepId,
} from "../../../../packages/shared/src/training";
import type { Action } from "../controls";
import type { MessageKey } from "../i18n/lines";

/** How the player plays: with thumbs, or with keys (or a controller). */
export type Hands = "touch" | "keys";

export interface GuideStep {
  /** The control on a phone and on a desktop (a selector each). */
  control?: Record<Hands, string>;
  /** Whose key `{key}` is in the line. */
  key?: Action;
  line: Record<Hands, MessageKey>;
  /** The second line, for a player who waits. */
  idle: Record<Hands, MessageKey>;
  /** Shown before time stops, and while the step's action goes on. */
  before?: MessageKey;
  /** The line stays after the press (a button to hold). */
  stays?: boolean;
  /** Shown while time runs: the step asks for no single press. */
  runs?: boolean;
  /** A dash out of the ice: the stick first, then the button. */
  way?: WayLines;
  /** Shown from the press to the next step, with nothing lit (an orb's: once
   *  it is taken). */
  after?: MessageKey;
  /** A walk to an orb: shown while that lies there, with the way to it. */
  orb?: boolean;
  /** Said after the line, one by one, each from this second of the step. */
  then?: readonly { from: number; line: MessageKey }[];
  /** Whom the light follows on the court while it is dimmed. */
  watch?: "me" | "rival";
}

/** What the `dash` step says besides its line. */
interface WayLines {
  /** The control that moves, on a phone; `{dir}` names the key. */
  stick: string;
  /** Held the right way: now the button. */
  now: Record<Hands, MessageKey>;
  /** Dashed with no way held, or into the ice: once more. */
  again: Record<Hands, MessageKey>;
  /** The second line until a way is held. */
  idle: Record<Hands, MessageKey>;
}
const STICK = "#mobile-controls .joystick";

const button = (touch: string, keys: string) => ({
  touch: `#mobile-controls .touch-buttons button[${touch}]`,
  keys: `#abilities ${keys}`,
});
const skill = (slot: number) =>
  button(`data-skill="${slot}"`, `#ability-${slot}`);
const IDLE = {
  touch: "training.idle.touch",
  keys: "training.idle.keys",
} as const;

const ORB_IDLE = {
  touch: "training.move.touch.idle",
  keys: "training.orb.keys.idle",
} as const;

const GUIDE: Record<TrainingStepId, GuideStep> = {
  move: {
    control: { touch: STICK, keys: "" },
    line: { touch: "training.move.touch", keys: "training.move.keys" },
    idle: {
      touch: "training.move.touch.idle",
      keys: "training.move.keys.idle",
    },
    runs: true,
  },
  attack: {
    control: button('data-action="attack"', ".basic-hint"),
    key: "basic",
    line: { touch: "training.attack.touch", keys: "training.attack.keys" },
    // (A button to hold, where the others are tapped.)
    idle: { touch: "training.finish.idle", keys: "training.finish.idle" },
    before: "training.attack.before",
    stays: true,
    watch: "rival",
  },
  coals: {
    control: skill(1),
    key: "skill2",
    line: { touch: "training.coals.touch", keys: "training.coals.keys" },
    idle: IDLE,
    watch: "rival",
  },
  mortar: {
    control: skill(0),
    key: "skill1",
    line: { touch: "training.mortar.touch", keys: "training.mortar.keys" },
    idle: IDLE,
    watch: "rival",
  },
  curtain: {
    control: skill(2),
    key: "skill3",
    line: { touch: "training.curtain.touch", keys: "training.curtain.keys" },
    idle: IDLE,
    after: "training.curtain.after",
    watch: "me",
  },
  dash: {
    control: button(
      'data-action="dash"',
      '.movement-ability:has(kbd[data-action="dash"])',
    ),
    key: "dash",
    line: { touch: "training.dash.touch", keys: "training.dash.keys" },
    idle: IDLE,
    way: {
      stick: STICK,
      now: { touch: "training.dash.now.touch", keys: "training.dash.now.keys" },
      again: {
        touch: "training.dash.again.touch",
        keys: "training.dash.again.keys",
      },
      idle: {
        touch: "training.dash.idle.touch",
        keys: "training.dash.idle.keys",
      },
    },
    watch: "me",
  },
  heal: {
    control: { touch: STICK, keys: "" },
    line: { touch: "training.heal.touch", keys: "training.heal.keys" },
    idle: ORB_IDLE,
    runs: true,
    orb: true,
    after: "training.heal.after",
  },
  charge: {
    control: { touch: STICK, keys: "" },
    line: { touch: "training.charge", keys: "training.charge" },
    idle: ORB_IDLE,
    runs: true,
    orb: true,
  },
  ultimate: {
    control: skill(3),
    key: "skill4",
    line: {
      touch: "training.ultimate.touch",
      keys: "training.ultimate.keys",
    },
    idle: IDLE,
    watch: "rival",
  },
  finish: {
    line: { touch: "training.finish", keys: "training.finish" },
    idle: { touch: "training.finish.idle", keys: "training.finish.idle" },
    runs: true,
    // How the match's own orbs come, read before the first is there (8 s).
    then: [
      { from: 2.2, line: "training.finish.orbs" },
      { from: 5.2, line: "training.finish.spots" },
      { from: 10.6, line: "training.finish" },
    ],
  },
};

export const guideStep = (index: number): GuideStep | undefined =>
  GUIDE[TRAINING_STEPS[index]?.id];
