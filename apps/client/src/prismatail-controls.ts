import { isBossCourt } from "./battle/boss-court";
import { onPageHide, onVisibilityChange, onWindowBlur } from "./app/lifecycle";
import type { Snapshot, Fighter } from "@arena/shared";
import {
  GLARE_LATE,
  prismMirrorNear,
} from "../../../packages/shared/src/raid-prismatail";
import { setHudStyle } from "./hud-dom";
import { t } from "./i18n";
import { byPointer } from "./input/click-origin";
import { turnMirrorTaps } from "./battle/turn-mirror-taps";

/**
 * Touch screens (owner, 24 Nov and 22 Dec 2026): the pair stands round Dash,
 * in the touch cluster's contextual slot, both always showing (one at a time,
 * by skill 1, was hard to find mid-fight). Turn mirror dims with no mirror in reach; Look away lights
 * up while Glare winds up, with the wind-up as a ring. Desktop keeps both as
 * labelled buttons.
 *
 * The icons are drawn (SVG on a 32-unit box, centred) and say what each does:
 * the court's own crystal with arrows round it, and Glare's eye struck out.
 */
const ICON = {
  turn: '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="prism-edge" d="M21.7 4.3A13 13 0 0 1 27.9 21.3M10.3 27.7A13 13 0 0 1 4.1 10.7" stroke-width="5.8"/><path class="prism-edge" d="M24.2 26.2L31.3 22.8L24.4 19.7ZM7.8 5.8L0.7 9.2L7.6 12.3Z" stroke-width="2.6"/><path d="M21.7 4.3A13 13 0 0 1 27.9 21.3M10.3 27.7A13 13 0 0 1 4.1 10.7" fill="none" stroke="currentColor" stroke-width="3"/><path d="M24.2 26.2L31.3 22.8L24.4 19.7ZM7.8 5.8L0.7 9.2L7.6 12.3Z" fill="currentColor"/><path class="prism-edge" d="M16 6 22 16 16 26 10 16Z" stroke-width="2.6"/><path d="M16 6 22 16 16 26 10 16Z" fill="currentColor"/><path class="prism-tint" d="M16 6 22 16H16ZM16 26 10 16H16Z"/></svg>',
  away: '<svg viewBox="0 0 32 32" aria-hidden="true"><path class="prism-edge" d="M2 16Q16-1 30 16 16 33 2 16Z" stroke-width="2.6"/><path d="M2 16Q16-1 30 16 16 33 2 16Z" fill="currentColor"/><circle class="prism-pupil" cx="16" cy="16" r="6.4"/><circle cx="19.2" cy="16.6" r="1.6" fill="currentColor"/><path class="prism-edge" d="M6.5 26.5 25.5 5.5" stroke-width="5.8"/><path d="M6.5 26.5 25.5 5.5" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>',
};
/**
 * Prismell's atrium is on the court: its raid, or the Spire's boss floor in
 * its zone (the wave and elite floors have no mirrors or Glare).
 */
export const prismCourt = (state: Snapshot) =>
  state.raid?.boss === "prismatail" && isBossCourt(state.raid);
let lookingAway = false;
/** Who can turn which mirror right now: the button's next tap. */
let inReach: { raider: string; mirror: number } | undefined;
/** The nearest mirror this raider can turn. */
function mirrorInReach(state: Snapshot, me: Fighter) {
  let nearest = -1,
    least = Infinity;
  state.raid?.mirrors?.forEach((m, i) => {
    const far = Math.hypot(m.x - me.x, m.y - me.y);
    if (far >= least || !prismMirrorNear(m, me)) return;
    nearest = i;
    least = far;
  });
  return nearest < 0 ? undefined : { raider: me.id, mirror: nearest };
}
function tapTurnMirror() {
  if (inReach)
    turnMirrorTaps.tap(inReach.raider, inReach.mirror, performance.now());
}
/** Look away's aim: input assistance stays local, the server resolves it. */
export function prismatailAim(state: Snapshot, me: Fighter) {
  if (state.phase !== "playing" || !prismCourt(state) || me.hp <= 0) {
    lookingAway = false;
    turnMirrorTaps.clear();
    return;
  }
  if (lookingAway) {
    const boss = state.players.find((p) => p.raidBoss);
    if (boss)
      return {
        x: me.x + (me.x - boss.x),
        y: me.y + (me.y - boss.y),
        basic: false,
      };
  }
}
export function renderPrismatailControls(
  state: Snapshot,
  me: Fighter,
  frame: HTMLElement,
) {
  let panel = document.getElementById("raid-prism-controls");
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "raid-prism-controls";
    frame.append(panel);
  }
  // Phones: into the touch cluster's contextual slot (desktop: the frame).
  const slot = document.body.classList.contains("touch-mode")
    ? document.querySelector<HTMLElement>(".touch-buttons .touch-context")
    : null;
  const home = slot ?? frame;
  if (panel.parentElement !== home) home.append(panel);
  panel.classList.toggle("is-context", !!slot);
  panel.hidden = !prismCourt(state) || state.phase !== "playing" || me.hp <= 0;
  frame.classList.toggle(
    "prism-blinded",
    !panel.hidden && (state.raid?.blinded?.[me.id] ?? 0) > state.time,
  );
  if (panel.hidden) {
    panel
      .querySelector("[data-prism-away]")
      ?.setAttribute("aria-pressed", "false");
    lookingAway = false;
    inReach = undefined;
    turnMirrorTaps.clear();
    return;
  }
  if (!panel.childElementCount) {
    panel.innerHTML =
      `<button type="button" data-prism-turn aria-label="${t("battle.prism.turn")}" title="${t("battle.prism.turn.title")}"><span class="prism-icon">${ICON.turn}</span> ${t("battle.prism.turn")}</button>` +
      `<button type="button" data-prism-away aria-label="${t("battle.prism.away")}" aria-pressed="false" title="${t("battle.prism.away.title")}"><span class="prism-icon">${ICON.away}</span> ${t("battle.prism.away")}</button>`;
    const turn = panel.querySelector<HTMLButtonElement>("[data-prism-turn]")!;
    // On the touch, not the release. Its click then says nothing new; one
    // without a pointer is the keyboard's or a screen reader's.
    turn.onpointerdown = (e) => {
      if (e.button === 0) tapTurnMirror();
    };
    turn.onclick = (e) => {
      if (!byPointer(e)) tapTurnMirror();
    };
    const away = panel.querySelector<HTMLButtonElement>("[data-prism-away]")!;
    let hold: AbortController | undefined;
    const release = () => {
      lookingAway = false;
      away.setAttribute("aria-pressed", "false");
      hold?.abort();
      hold = undefined;
    };
    away.onpointerdown = (e) => {
      release();
      lookingAway = true;
      away.setAttribute("aria-pressed", "true");
      hold = new AbortController();
      const options = { capture: true, signal: hold.signal };
      for (const type of ["pointerup", "pointercancel"])
        window.addEventListener(
          type,
          (event) => {
            if ((event as PointerEvent).pointerId === e.pointerId) release();
          },
          options,
        );
      window.addEventListener(
        "pointerdown",
        (event) => {
          if (event.pointerType === "touch" && event.isPrimary) release();
        },
        options,
      );
      for (const type of ["touchend", "touchcancel"])
        window.addEventListener(
          type,
          (event) => {
            if (!(event as TouchEvent).touches.length) release();
          },
          { ...options, passive: true },
        );
      onWindowBlur(release, options);
      onPageHide(release, options);
      onVisibilityChange(release, options);
      try {
        away.setPointerCapture(e.pointerId);
      } catch {
        /* Window release listeners also cover iOS capture loss. */
      }
    };
    away.onpointerup = release;
    away.onpointercancel = release;
    away.onlostpointercapture = release;
    away.onblur = release;
    away.onkeydown = (e) => {
      if (e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        lookingAway = true;
        away.setAttribute("aria-pressed", "true");
      }
    };
    away.onkeyup = release;
  }
  inReach = mirrorInReach(state, me);
  turnMirrorTaps.settle(me.id, state.raid!.mirrorTurns, performance.now());
  const turn = panel.querySelector<HTMLButtonElement>("[data-prism-turn]")!;
  const away = panel.querySelector<HTMLButtonElement>("[data-prism-away]")!;
  turn.disabled = !inReach;
  const glare = state.raid!.warnings.find((w) => w.kind === "glare");
  panel.classList.toggle("glare-warning", !!glare);
  // Both always show; each lights up when it matters (Look away also while
  // held).
  turn.toggleAttribute("data-ready", !!inReach);
  away.toggleAttribute("data-ready", !!glare || lookingAway);
  // How far Glare has wound up (0 to 1): the ring round Look away.
  const start = glare?.startedAt ?? glare?.at;
  const charge =
    glare && start !== undefined && glare.at > start
      ? Math.min(1, Math.max(0, (state.time - start) / (glare.at - start)))
      : 0;
  setHudStyle(away, "--charge", charge.toFixed(2));
  // Red with the boss's own eye, for the last of it.
  away.toggleAttribute("data-late", charge > GLARE_LATE);
}
