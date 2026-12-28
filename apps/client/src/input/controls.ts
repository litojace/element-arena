import {
  type CharacterId,
  type CHARACTERS,
  type Fighter,
  RITE_BY_ID,
  RITE_RULES,
  ULT_SLOT,
} from "../../../../packages/shared/src/index";
import { myId, state } from "../app/app-state";
import { scene } from "../battle/arena-scene";
import { setUsingPad, usingPad } from "../battle/battle-state";
import { riteChoiceOpen } from "../battle/knockout-pause";
import { CastPredictor } from "../cast-prediction";
import {
  type Action,
  actionLabel,
  bindingsKey,
  controlPrefs,
  movementLabel,
  SKILL_ACTIONS,
  SkillCaster,
  skillLabels,
} from "../controls";
import { firstPad, PAD_LABELS, type PadAction, readPad } from "../gamepad";
import { t } from "../i18n";
import { LIVE_SECONDS } from "../overlay";
import {
  RITE_EFFECTS,
  riteEffect,
  riteEffectLabel,
  riteIcon,
} from "../rite-icons";
import { showSettings } from "../settings/settings";
import { riteName, riteText } from "../skill-words";
import { TargetLock } from "../target-lock";
import type { InputDeps as Deps } from "../main";

/*
 * The keyboard, mouse and controller (docs/code-health-plan.md, step C10):
 * what is held, the skill caster and its prediction, the phone's target
 * lock, pressing and releasing actions, cooldowns shown before the server's,
 * rites, the controller's poll, the key labels, and stopping every control
 * at once (stopControls). Moved out of main.ts as it was; the listeners that
 * call it stay in main.ts, in the order they were added. What it uses of
 * main.ts is handed over once by main.ts (bindInput), under the names it
 * always used.
 */

// main.ts's part, bound once by bindInput.
let audio!: Deps["audio"],
  netMeter!: Deps["netMeter"],
  $!: Deps["$"],
  escape!: Deps["escape"],
  toast!: Deps["toast"],
  request!: Deps["request"],
  touch!: Deps["touch"];
export function bindInput(deps: Deps) {
  ({ audio, netMeter, $, escape, toast, request, touch } = deps);
}

// ---- Keyboard, mouse and controller (bindings live in controls.ts) ----
/** Physical keys and mouse buttons ("KeyQ", "Mouse0") currently held. */
export const held = new Set<string>();
export const caster = new SkillCaster();
export const castPredictor = new CastPredictor();
/** The enemy a phone player locked on to (tap it on the court). */
export const targetLock = new TargetLock();
/**
 * A skill you just cast (predicted) shows its cooldown before the server's
 * snapshot does; the server's value takes over as soon as it has one.
 */
export const optimisticCooldowns = new Map<
  number,
  { until: number; at: number }
>();
export function cooldownLeft(me: Fighter, slot: number, time: number) {
  const server = Math.max(0, (me.cooldowns[slot] ?? 0) - time);
  if (server > 0) {
    optimisticCooldowns.delete(slot);
    return server;
  }
  const guess = optimisticCooldowns.get(slot);
  if (!guess) return 0;
  // The server refused or never answered: drop the guess.
  if (performance.now() - guess.at > Math.max(400, castPredictor.rtt + 300)) {
    optimisticCooldowns.delete(slot);
    return 0;
  }
  return Math.max(0, guess.until - time);
}
/** The skill's buttons answer the press at once: a flash, and the cooldown starts. */
export function flashSkillButton(slot: number, ok: boolean) {
  const buttons = [
    document.getElementById(`ability-${slot}`),
    document.querySelector<HTMLElement>(
      `#mobile-controls [data-skill="${slot}"]`,
    ),
  ];
  for (const button of buttons) {
    if (!button) continue;
    button.classList.remove("press-ok", "press-denied");
    void button.offsetWidth; // restart the animation
    button.classList.add(ok ? "press-ok" : "press-denied");
    const press = button;
    setTimeout(() => press.classList.remove("press-ok", "press-denied"), 260);
    if (ok && slot !== ULT_SLOT) {
      button.classList.add("cooling");
      button.style.setProperty("--cooldown", "100%");
    }
  }
}
/** How long a basic (slot -1) or skill animation plays. */
export function castDuration(
  c: (typeof CHARACTERS)[CharacterId],
  slot: number,
) {
  return slot >= 0
    ? Math.max(
        c.skills[slot].kind === "cone" ? c.skills[slot].duration * 1000 : 0,
        slot === 3 ? 650 : 360,
      )
    : 220;
}
let padHeld = new Set<PadAction>();
export const typingIn = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
const skillSlot = (action: Action | PadAction) =>
  (SKILL_ACTIONS as readonly string[]).indexOf(action);
export function pressAction(
  action: Action | PadAction,
  stamp?: number,
  handled = performance.now(),
) {
  // Between rounds the skill keys/buttons pick a rite (1st, 2nd, 3rd, 4th).
  if (state?.phase === "intermission") {
    const pick = skillSlot(action);
    const me = state.players.find((p) => p.id === myId);
    const offers = state.raid ? state.raid.offers[myId ?? ""] : me?.riteOffer;
    const id = pick >= 0 ? offers?.[pick] : undefined;
    if (id) chooseRite(id);
    return;
  }
  if (!scene?.canControl()) return;
  audio.unlock();
  const slot = skillSlot(action);
  if (slot >= 0) {
    const cast = caster.press(slot, controlPrefs().cast);
    if (cast >= 0) {
      scene.actions.skill = cast;
      netMeter.press(`skill${cast}`, stamp, handled);
    }
  } else if (action === "dash") scene.actions.dash = true;
  else if (action === "jump") scene.actions.jump = true;
  else if (action === "basic") scene.actions.basic = true;
  if (slot < 0 && ["basic", "dash", "jump"].includes(action))
    netMeter.press(action, stamp, handled);
}
export function releaseAction(
  action: Action | PadAction,
  stamp?: number,
  handled = performance.now(),
) {
  const slot = skillSlot(action);
  if (slot < 0) return;
  const cast = caster.release(slot, controlPrefs().cast);
  if (cast >= 0 && scene?.canControl()) {
    scene.actions.skill = cast;
    netMeter.press(`skill${cast}`, stamp, handled);
  }
}
export const matchKeys = () =>
  state?.phase === "playing" && !$<HTMLDialogElement>("dialog").open;
// Raid team signals on Z / X / C (when those keys aren't bound to anything).
export const PING_KEYS: Record<string, "stack" | "revive" | "bait"> = {
  KeyZ: "stack",
  KeyX: "revive",
  KeyC: "bait",
};
let ritePending = "";
/** When the last finger or mouse button went down (performance.now()). */
let pointerDownAt: number | undefined;
export const notePointerDown = () => {
  pointerDownAt = performance.now();
};
/** When this click's press began; a click from a key (detail 0) is its own press. */
export const pressBegan = (click: MouseEvent) =>
  click.detail === 0 ? undefined : pointerDownAt;
/** `pressedAt`: when the finger or key went down (performance.now()). */
export function chooseRite(id: string, pressedAt?: number) {
  if (ritePending === id || !riteChoiceOpen(pressedAt)) return;
  ritePending = id;
  void request("rite", { id }).then((reply) => {
    ritePending = "";
    if (!reply.ok && reply.error) toast(reply.error, "error");
  });
}
/** Between rounds: the rite choice, or what you and your rivals picked. */
/**
 * Seconds that tick down on an overlay card. The card's markup must stay the
 * same from one second to the next (rebuilding it restarts its pop-in
 * animation, which flickers), so the number lives in this slot and is filled
 * in after the card is drawn (see fillLiveSeconds).
 */
export function riteMarkup(me: Fighter, _seconds: number) {
  const timer = t("match.nextRound", { seconds: LIVE_SECONDS });
  const chips = (p: Fighter) =>
    (p.rites ?? [])
      .map((id) => RITE_BY_ID[id])
      .filter(Boolean)
      .map(
        (r) =>
          `<span class="rite-chip ${r.tier}" style="--effect:${RITE_EFFECTS[riteEffect(r)].color}" title="${escape(riteText(r))}">${riteIcon(r, "chip")}${escape(riteName(r))}</span>`,
      )
      .join("");
  const offer = me.riteOffer;
  if (offer?.length) {
    const comeback = offer.length > RITE_RULES.choices;
    const cards = offer
      .map((id) => RITE_BY_ID[id])
      .map(
        (r, i) =>
          `<button class="rite-card ${r.tier}" data-rite="${r.id}" style="--effect:${RITE_EFFECTS[riteEffect(r)].color}"><kbd>${touch.enabled ? i + 1 : escape(keyText(SKILL_ACTIONS[i]))}</kbd><span class="rite-head">${riteIcon(r)}<span class="rite-tier">${r.tier === "major" ? t("match.rite.major") : t("match.rite")}<em style="color:${RITE_EFFECTS[riteEffect(r)].color}">${escape(riteEffectLabel(riteEffect(r)))}</em></span></span><b>${escape(riteName(r))}</b><small>${escape(riteText(r))}</small></button>`,
      )
      .join("");
    return {
      body: `<p class="rite-intro">${comeback ? t("match.rite.chooseComeback") : t("match.rite.choose")}</p><p class="rite-timer">${t("match.rite.timer", { seconds: LIVE_SECONDS })}</p>${me.rites?.length ? `<div class="rite-owned">${chips(me)}</div>` : ""}`,
      actions: `<div class="rite-choices" style="--rite-count:${offer.length}">${cards}</div>`,
    };
  }
  const rivals = state!.players.filter((p) => p.id !== myId && p.rites?.length);
  const roulette = state!.mutators?.includes("random")
    ? `<p class="rite-intro">${t("match.rite.roulette")}</p>`
    : "";
  return {
    body: `${roulette}${me.rites?.length ? `<div class="rite-owned"><em>${t("match.rite.yours")}</em>${chips(me)}</div>` : ""}${rivals
      .map(
        (p) =>
          `<div class="rite-owned rival"><em>${escape(p.name)}</em>${chips(p)}</div>`,
      )
      .join(
        "",
      )}<p class="rite-timer">${state!.players.some((p) => p.riteOffer) ? t("match.rite.waiting", { seconds: LIVE_SECONDS }) : timer}</p>`,
    actions: "",
  };
}
export const heldAction = (action: Action) =>
  controlPrefs().bindings[action].some((code) => !!code && held.has(code));
/**
 * One movement axis from the held keys. With both directions held, the one
 * pressed last wins (held keeps press order): holding A and pressing D turns
 * right at once, instead of the two cancelling and the fighter stopping.
 */
export function heldAxis(negative: Action, positive: Action) {
  const bindings = controlPrefs().bindings;
  let value = 0;
  for (const code of held)
    if (bindings[negative].includes(code)) value = -1;
    else if (bindings[positive].includes(code)) value = 1;
  return value;
}
/** Poll the controller for the render or input update; return its movement. */
export function pollPad() {
  const pad = firstPad();
  if (!pad) {
    for (const action of padHeld) releaseAction(action);
    padHeld = new Set();
    return undefined;
  }
  const frame = readPad(pad, padHeld);
  padHeld = frame.held;
  if (frame.active) setUsingPad(true);
  for (const action of frame.pressed) {
    if (action === "menu") {
      const open = $<HTMLDialogElement>("dialog");
      if (open.open) $("close-dialog")?.click();
      else if (state && state.phase !== "lobby") showSettings();
    } else if (action === "jump" && state?.phase === "briefing")
      document.getElementById("instructions-ready")?.click();
    else pressAction(action);
  }
  for (const action of frame.released) releaseAction(action);
  return frame;
}
/** Key label for an action; controller button names while a pad is in use. */
export function keyText(action: Action) {
  if (usingPad) {
    if (action in PAD_LABELS) return PAD_LABELS[action as PadAction];
    return "L-STICK";
  }
  return actionLabel(controlPrefs().bindings, action);
}
export const moveText = () =>
  usingPad ? "L-STICK" : movementLabel(controlPrefs().bindings);
export const skillsText = () =>
  usingPad
    ? SKILL_ACTIONS.map((a) => PAD_LABELS[a]).join(" ")
    : skillLabels(controlPrefs().bindings).join(" ");
/** The briefing's keys: one compact row (the help screen has the full list). */
export function briefKeys() {
  const key = (k: string, what: string) =>
    `<span><kbd>${escape(k)}</kbd>${what}</span>`;
  return `<div class="brief-keys">${key(moveText(), t("match.keys.move"))}${key(keyText("basic"), t("match.keys.attack"))}${key(skillsText(), t("match.keys.skills"))}${key(keyText("dash"), t("match.keys.dash"))}${key(keyText("jump"), t("match.keys.jump"))}</div>`;
}
/** Live binding: written only here (main.ts calls setLabelState). */
export let labelState = "";
export const setLabelState = (v: string) => (labelState = v);
/** Keep HUD key labels in step with bindings and the device in use. */
export function refreshControlLabels() {
  const now = `${bindingsKey()}:${usingPad}:${controlPrefs().cast}`;
  if (now === labelState) return;
  labelState = now;
  for (const kbd of Array.from(
    document.querySelectorAll<HTMLElement>("#abilities kbd[data-action]"),
  ))
    kbd.textContent = keyText(kbd.dataset.action as Action);
  const hint = (key: string, what: string) => `${escape(key)} <b>${what}</b>`;
  $("control-hints").innerHTML = [
    hint(moveText(), t("match.keys.move")),
    hint(usingPad ? "R-STICK" : t("match.keys.mouse"), t("match.keys.aim")),
    hint(keyText("basic"), t("match.keys.basic")),
    hint(skillsText(), t("match.keys.skills")),
    hint(keyText("dash"), t("match.keys.dash")),
    hint(keyText("jump"), t("match.keys.jump")),
  ].join(" · ");
}
export function stopControls() {
  touch.reset();
  if (scene) {
    scene.clearActions();
    held.clear();
    caster.cancel();
  }
  castPredictor.clear();
  optimisticCooldowns.clear();
  netMeter.pauseInput();
  scene?.syncInputClock();
}
