import { t } from "./i18n";

/** Keep navigation and actions outside long, touch-scrollable menu content. */
export function setDialogContent(dialog: HTMLDialogElement, html: string) {
  // Build off-screen first, then swap the dialog's insides in one go.
  const staging = document.createElement("div");
  staging.innerHTML = `<button type="button" id="close-dialog" class="close" aria-label="${t("lobby.ui.closeDialog")}">×</button>${html}`;
  dialog.classList.add("framed-dialog", "card");
  const close = staging.querySelector<HTMLButtonElement>("#close-dialog")!;
  const content = document.createElement("div");
  content.className = "dialog-content";
  content.tabIndex = 0;
  content.setAttribute("role", "region");
  content.setAttribute("aria-label", t("lobby.ui.menuContent"));
  for (const node of Array.from(staging.childNodes))
    if (node !== close) content.append(node);
  const toolbar = document.createElement("div");
  toolbar.className = "dialog-toolbar";
  const back = content.querySelector<HTMLButtonElement>(
    "#controls-back, #credits-back, #skills-back, #language-back",
  );
  if (back) toolbar.append(back);
  toolbar.append(close);
  const tabs = content.querySelector<HTMLElement>(".admin-tabs");
  if (tabs) tabs.classList.add("dialog-tabs");
  dialog.classList.toggle("has-dialog-tabs", !!tabs);
  const inlineTabs = !!tabs && !back;
  dialog.classList.toggle("has-inline-tabs", inlineTabs);
  if (inlineTabs) toolbar.prepend(tabs!);
  else if (!tabs && !back) {
    const heading = content.querySelector<HTMLElement>("h2");
    if (heading) {
      heading.classList.add("dialog-heading");
      toolbar.prepend(heading);
      // A screen's own tabs go on the masthead after its title (Settings):
      // the row stays put while the tab under it scrolls.
      const headTabs = content.querySelector<HTMLElement>(
        "[data-dialog-head-tabs]",
      );
      if (headTabs) heading.after(headTabs);
      dialog.classList.toggle("has-head-tabs", !!headTabs);
    } else dialog.classList.remove("has-head-tabs");
  } else dialog.classList.remove("has-head-tabs");
  const footer = document.createElement("div");
  footer.className = "dialog-footer";
  footer.setAttribute("role", "group");
  footer.setAttribute("aria-label", t("lobby.ui.screenActions"));
  // Item-specific controls stay beside their items. Screen actions stay available
  // without scrolling past instructions, settings or long form fields.
  const actions = content.querySelectorAll<HTMLElement>(
    [
      ".dialog-actions",
      ".fullscreen-actions",
      ".settings-actions",
      "#controls-reset",
      "#report-form > button[type=submit]",
    ].join(","),
  );
  for (const action of Array.from(actions)) {
    // Native form ownership preserves validation, Enter and submit events even
    // though the action is now outside its scrolling form.
    if (action instanceof HTMLButtonElement && action.form?.id)
      action.setAttribute("form", action.form.id);
    footer.append(action);
  }
  dialog.classList.toggle("has-dialog-footer", footer.childElementCount > 0);
  // How wide the dialog may be, as its content asks (data-dialog-size="s" or
  // "m" on any element in it): a short dialog sizes to what it holds instead
  // of spanning a phone held sideways. On the dialog itself, so a look's CSS
  // needs no :has() on a dialog (CLAUDE.md, battle style).
  // What it is made of (data-dialog-look="sign": the front door's language
  // list, language-sign.css) goes the same way.
  const asked = (name: string) =>
    (
      content.querySelector(`[${name}]`) ?? toolbar.querySelector(`[${name}]`)
    )?.getAttribute(name);
  for (const what of ["size", "look"] as const) {
    const value = asked(`data-dialog-${what}`);
    if (value) dialog.dataset[what] = value;
    else delete dialog.dataset[what];
  }
  dialog.replaceChildren(
    toolbar,
    ...(tabs && !inlineTabs ? [tabs] : []),
    content,
    ...(footer.childElementCount ? [footer] : []),
  );
}

/** Includes form-associated buttons in the fixed action area. */
export function formSubmitButton(form: HTMLFormElement) {
  return Array.from(form.elements).find(
    (element): element is HTMLButtonElement =>
      element instanceof HTMLButtonElement && element.type === "submit",
  )!;
}

/** Fields a player types into (not checkboxes, sliders or buttons). */
const TYPED =
  'textarea, [contenteditable=""], [contenteditable="true"], input:not([type]), input[type="text"], input[type="search"], input[type="email"], input[type="number"], input[type="password"], input[type="tel"], input[type="url"]';

/** Whether a point lies outside the dialog's box (on its backdrop). */
export function outsideDialog(dialog: Element, x: number, y: number) {
  const r = dialog.getBoundingClientRect();
  return x < r.left || x > r.right || y < r.top || y > r.bottom;
}

/**
 * What a tap outside the open dialog does (owner, 29 Nov: every panel the
 * same way): "close", as its × does; "blur" while a field is being typed
 * into (the first tap only puts the keyboard away); "keep" while a field
 * holds text the player typed, so a stray tap never loses it.
 */
export function outsideTapAction(dialog: Element): "close" | "keep" | "blur" {
  const fields = Array.from(dialog.querySelectorAll<HTMLElement>(TYPED));
  if (fields.some((f) => f === document.activeElement)) return "blur";
  const typed = fields.some((f) =>
    f instanceof HTMLInputElement || f instanceof HTMLTextAreaElement
      ? f.value !== f.defaultValue
      : false,
  );
  return typed ? "keep" : "close";
}

/**
 * A tap on the backdrop closes the game's dialog through its × button, so
 * each screen's own close handler runs (Settings, the menu-open input
 * guard), as a controller's B button does (home-navigation.ts). The press
 * must also start outside: a text selection dragged out of the dialog is
 * not a tap outside it.
 */
export function closeOnOutsideTap(dialog: HTMLDialogElement) {
  let pressedOutside = false;
  dialog.addEventListener("pointerdown", (event) => {
    pressedOutside =
      event.target === dialog &&
      outsideDialog(dialog, event.clientX, event.clientY);
  });
  dialog.addEventListener("click", (event) => {
    const outside =
      pressedOutside &&
      event.target === dialog &&
      outsideDialog(dialog, event.clientX, event.clientY);
    pressedOutside = false;
    if (!outside || !dialog.open) return;
    const action = outsideTapAction(dialog);
    if (action === "blur") (document.activeElement as HTMLElement).blur();
    if (action !== "close") return;
    const close = dialog.querySelector<HTMLButtonElement>("#close-dialog");
    if (close) close.click();
    else dialog.close();
  });
}
