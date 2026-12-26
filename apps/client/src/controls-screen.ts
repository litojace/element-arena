import { iconLabel, menuIcon } from "./menu-icons";
import {
  ACTIONS,
  DEFAULT_PREFS,
  bind,
  bindable,
  codeLabel,
  controlPrefs,
  setControlPrefs,
  type Action,
  type CastMode,
} from "./controls";
import { PAD_LABELS, type PadAction } from "./gamepad";
import { t, translated } from "./i18n";

/**
 * Settings → Controls: casting style, aim assist, key bindings and the
 * controller map. Click a binding box, then press a key (or click the box
 * again with a mouse button). Delete/Backspace clears, Esc cancels.
 */
export interface ControlsScreenOptions {
  /** Puts markup into the (already open or newly opened) settings dialog. */
  open(html: string): void;
  box: HTMLDialogElement;
  onBack(): void;
  padConnected: boolean;
  /** A touch screen: its own setting first, keys and controller folded away. */
  touch?: boolean;
}
type Capture = { action: Action; slot: 0 | 1; button: HTMLButtonElement };
let capturing: Capture | undefined;
let cleanupScreen: (() => void) | undefined;
/** True while a binding box waits for a key (game input stays off). */
export const controlsCapturing = () => !!capturing;

const esc = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
/** An action's name in the player's language (controls.ts keeps English). */
const actionName = (id: Action) =>
  translated(
    `welcome.controls.action.${id}`,
    ACTIONS.find((a) => a.id === id)!.label,
  );
const groupName = (group: string) =>
  translated(`welcome.controls.group.${group.toLowerCase()}`, group);
const CAST_CHOICES: [CastMode, string, string][] = [
  [
    "preview",
    t("welcome.controls.cast.preview"),
    t("welcome.controls.cast.previewHint"),
  ],
  [
    "instant",
    t("welcome.controls.cast.instant"),
    t("welcome.controls.cast.instantHint"),
  ],
];

export function controlsScreenHTML(padConnected: boolean, touch = false) {
  const prefs = controlPrefs();
  const groups = [...new Set(ACTIONS.map((a) => a.group))];
  const rows = groups
    .map(
      (group) =>
        `<section class="binding-section" aria-label="${t("welcome.controls.groupAria", { group: groupName(group) })}"><div class="binding-group">${groupName(group)}</div><div class="binding-row binding-head"><span>${t("welcome.controls.head.action")}</span><span>${t("welcome.controls.head.main")}</span><span>${t("welcome.controls.head.backup")}</span></div>` +
        ACTIONS.filter((a) => a.group === group)
          .map(
            ({ id }) =>
              `<div class="binding-row"><span>${actionName(id)}</span>${(
                [0, 1] as const
              )
                .map(
                  (slot) =>
                    `<button type="button" class="binding" data-action="${id}" data-slot="${slot}" aria-label="${t(slot ? "welcome.controls.backupKeyAria" : "welcome.controls.mainKeyAria", { action: actionName(id) })}">${esc(codeLabel(prefs.bindings[id][slot]))}</button>`,
                )
                .join("")}</div>`,
          )
          .join("") +
        "</section>",
    )
    .join("");
  const cast = CAST_CHOICES.map(
    ([value, title, hint]) =>
      `<label class="choice"><input type="radio" name="cast" value="${value}"${prefs.cast === value ? " checked" : ""}><span><b>${title}</b><small>${hint}</small></span></label>`,
  ).join("");
  const pad = (Object.entries(PAD_LABELS) as [PadAction, string][])
    .map(
      ([action, button]) =>
        `<span><kbd>${button}</kbd>${action === "menu" ? t("welcome.controls.pad.menu") : actionName(action)}</span>`,
    )
    .join("");
  const keys =
    `<div class="controls-layout"><div class="controls-preferences"><fieldset class="cast-mode"><legend>${t("welcome.controls.cast")}</legend>${cast}</fieldset>` +
    `<label class="choice assist"><input type="checkbox" id="aim-assist"${prefs.aimAssist ? " checked" : ""}><span><b>${t("welcome.controls.assist")}</b><small>${t("welcome.controls.assistHint")}</small></span></label>` +
    `</div><div class="controls-bindings"><div class="bindings" role="group" aria-label="${t("welcome.controls.bindingsAria")}">${rows}</div>` +
    `<p class="binding-note" id="binding-note" role="status">${t("welcome.controls.bindingNote")}</p>` +
    `<button type="button" id="controls-reset" class="quiet">${iconLabel("again", t("welcome.controls.reset"))}</button>` +
    `</div><div class="pad-map"><b>${t("welcome.controls.pad")}</b> <small id="pad-status">${padConnected ? t("welcome.controls.pad.connected") : t("welcome.controls.pad.waiting")}</small><div class="controls-list">${pad}<span><kbd>L-STICK</kbd>${t("welcome.controls.pad.move")}</span><span><kbd>R-STICK</kbd>${t("welcome.controls.pad.aim")}</span></div></div></div>`;
  // A touch screen: what changes play there first; keys, mouse and
  // controller fold away (an iPad with a keyboard still finds them). The
  // joystick and buttons have one layout, sized to the screen: their size
  // and opacity sliders were taken out (owner, 22 Nov 2026).
  const body = touch
    ? `<section class="prefs-card controls-touch" aria-labelledby="controls-touch-h"><h3 id="controls-touch-h">${menuIcon("swipe")}${t("welcome.controls.touch")}</h3>` +
      `<label class="choice assist"><input type="checkbox" id="raid-court"${prefs.raidCourt ? " checked" : ""}><span><b>${t("welcome.controls.raidCourt")}</b><small>${t("welcome.controls.raidCourtHint")}</small></span></label>` +
      `<p class="controls-touch-note">${t("welcome.controls.touchNote")}</p></section>` +
      `<details class="controls-more"${padConnected ? " open" : ""}><summary>${t("welcome.controls.more")}</summary>${keys}</details>`
    : keys;
  return (
    (touch
      ? `<h2>${t("welcome.controls.title")}</h2>`
      : `<div class="eyebrow">${t("welcome.controls.title")}</div><h2>${t("welcome.controls.heading")}</h2>`) +
    body +
    `<button type="button" id="controls-back" class="secondary">${iconLabel("back", t("welcome.controls.back"))}</button>`
  );
}

export function showControlsScreen(options: ControlsScreenOptions) {
  cleanupScreen?.();
  const { box } = options;
  options.open(controlsScreenHTML(options.padConnected, options.touch));
  const note = box.querySelector<HTMLElement>("#binding-note")!;
  const buttons = () =>
    box.querySelectorAll<HTMLButtonElement>("button.binding");
  const label = (button: HTMLButtonElement) =>
    codeLabel(
      controlPrefs().bindings[button.dataset.action as Action][
        Number(button.dataset.slot) as 0 | 1
      ],
    );
  const stop = () => {
    if (capturing) {
      capturing.button.classList.remove("listening");
      capturing.button.textContent = label(capturing.button);
    }
    capturing = undefined;
  };
  const assign = (code: string | null) => {
    if (!capturing) return;
    const { action, slot } = capturing;
    if (code && !bindable(code)) {
      note.textContent = t("welcome.controls.reserved", {
        key: codeLabel(code),
      });
      return;
    }
    const result = bind(controlPrefs().bindings, action, slot, code);
    setControlPrefs({ ...controlPrefs(), bindings: result.bindings });
    const name = actionName(action);
    note.textContent = !code
      ? t(
          slot
            ? "welcome.controls.clearedBackup"
            : "welcome.controls.clearedMain",
          { action: name },
        )
      : result.displaced
        ? t("welcome.controls.boundTaken", {
            key: codeLabel(code),
            action: name,
            from: actionName(result.displaced),
          })
        : t("welcome.controls.bound", { key: codeLabel(code), action: name });
    stop();
    for (const button of Array.from(buttons()))
      button.textContent = label(button);
  };
  for (const button of Array.from(buttons())) {
    button.onclick = () => {
      if (capturing?.button === button) return;
      stop();
      capturing = {
        action: button.dataset.action as Action,
        slot: Number(button.dataset.slot) as 0 | 1,
        button,
      };
      button.classList.add("listening");
      button.textContent = t("welcome.controls.listening");
    };
    // A second click on a listening box binds that mouse button.
    button.onmousedown = (e) => {
      if (capturing?.button !== button) return;
      e.preventDefault();
      assign(`Mouse${e.button}`);
    };
    button.oncontextmenu = (e) => e.preventDefault();
  }
  // Capture phase on window, so the game and the dialog never see the key.
  const onKey = (e: KeyboardEvent) => {
    if (!capturing) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.code === "Escape") stop();
    else if (e.code === "Delete" || e.code === "Backspace") assign(null);
    else assign(e.code);
  };
  const onCancel = (e: Event) => {
    if (capturing) e.preventDefault(); // Esc cancels listening, not the dialog.
  };
  const cleanup = () => {
    stop();
    window.removeEventListener("keydown", onKey, true);
    box.removeEventListener("cancel", onCancel);
    box.removeEventListener("close", cleanup);
    if (cleanupScreen === cleanup) cleanupScreen = undefined;
  };
  cleanupScreen = cleanup;
  window.addEventListener("keydown", onKey, true);
  box.addEventListener("cancel", onCancel);
  box.addEventListener("close", cleanup);
  for (const radio of Array.from(
    box.querySelectorAll<HTMLInputElement>('input[name="cast"]'),
  ))
    radio.onchange = () =>
      setControlPrefs({ ...controlPrefs(), cast: radio.value as CastMode });
  box.querySelector<HTMLInputElement>("#aim-assist")!.onchange = (e) =>
    setControlPrefs({
      ...controlPrefs(),
      aimAssist: (e.target as HTMLInputElement).checked,
    });
  const raidCourt = box.querySelector<HTMLInputElement>("#raid-court");
  if (raidCourt)
    raidCourt.onchange = () =>
      setControlPrefs({ ...controlPrefs(), raidCourt: raidCourt.checked });
  box.querySelector<HTMLButtonElement>("#controls-reset")!.onclick = () => {
    setControlPrefs({ ...DEFAULT_PREFS });
    showControlsScreen(options); // Re-renders and replaces this screen's listeners.
    box.querySelector("#binding-note")!.textContent = t(
      "welcome.controls.resetDone",
    );
  };
  box.querySelector<HTMLButtonElement>("#controls-back")!.onclick = () => {
    cleanup();
    options.onBack();
  };
}
