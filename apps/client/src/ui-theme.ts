/**
 * The game's look: Poster, the only one (owner, 27 Nov 2026: "drop
 * Showcase, switch permanently to Poster"; 29 Nov 2026: the look the game
 * had before, which stayed underneath, removed too). docs/ui-themes.md.
 *
 * - The page carries `<html data-ui="poster">`, and every Poster rule sits
 *   under `:root[data-ui="poster"]` (themes/poster/).
 * - Poster's stylesheet ships in the game's own script, so it is on the
 *   page before the first frame, in one `<style id="ui-theme-css">`.
 * - Not an inline script in index.html: those are allowed by hash in the
 *   Content-Security-Policy and Render's headers.
 */
import { css as posterCss } from "./themes/poster/index";

export type UiThemeId = "poster";
/** The look every player gets. */
export const UI_THEME: UiThemeId = "poster";
/** Poster's stylesheet, as text. */
export const UI_THEME_CSS: string = posterCss;
/** Sent on `document` once the look is on the page. */
export const UI_THEME_EVENT = "ea-ui-theme-change";
/** Where the look underneath and its testers were saved: forgotten. */
const OLD_KEY = "ea-ui";

/**
 * Put Poster on the page: its stylesheet first, then the attribute, so no
 * rule ever meets a half-loaded look. Call it first thing at startup.
 */
export function applyUiTheme(): boolean {
  if (typeof document === "undefined") return false;
  try {
    localStorage.removeItem(OLD_KEY);
  } catch {
    /* No storage: nothing was saved either. */
  }
  const root = document.documentElement;
  if (root.dataset.ui === UI_THEME) return true;
  let sheet = document.getElementById("ui-theme-css");
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = "ui-theme-css";
    document.head.append(sheet);
  }
  sheet.textContent = UI_THEME_CSS;
  root.dataset.ui = UI_THEME;
  // The fighter's colour goes where Poster reads it.
  paintElementColour();
  document.dispatchEvent(new Event(UI_THEME_EVENT));
  return true;
}

let elementColour = "";
/** What Poster shows as the fighter's colour: the fighter's own, or the
 *  field colour the Lobby gives it (Voltkit). */
let fieldColour = "";
/**
 * Poster's chrome has colours of its own (cream, ink, gold and red; owner,
 * 27 Nov 2026). Where it still shows the Lobby fighter's element
 * colour, as `--fighter`: the Lobby (its field, the name plate, the seats),
 * the raid room's backdrop and the battle's sheets (a win is the fighter's
 * colour). A rule in a style sheet of its own rather than a property on the
 * root: changing a custom property on the root restyles every element on
 * the page (about 59 ms on a throttled phone at each fighter switch, 27 Nov
 * 2026), while a rule's change reaches only what its selector names, and
 * what is made later still gets it.
 */
export const FIGHTER_COLOUR_HOSTS =
  ".lobby-layer, .room-screen, #arena-overlay";
const FIGHTER_SHEET = "ui-fighter-colour";
function paintElementColour() {
  if (typeof document === "undefined") return;
  if (!elementColour) return;
  let sheet = document.getElementById(FIGHTER_SHEET);
  if (!sheet) {
    sheet = document.createElement("style");
    sheet.id = FIGHTER_SHEET;
    document.head.append(sheet);
  }
  const rule = `${FIGHTER_COLOUR_HOSTS}{--fighter:${fieldColour}}`;
  if (sheet.textContent !== rule) sheet.textContent = rule;
}
/**
 * The Lobby fighter's element colour (a `#rrggbb`). The Lobby keeps it in
 * step (lobby-screen.ts). Poster shows it only on the fighter's own things
 * (`--fighter`, above), where `field` stands in for it when the Lobby
 * gives one. Written only when it changes.
 */
export function setUiElementColour(colour: string, field = colour) {
  if (
    typeof document === "undefined" ||
    (colour === elementColour && field === fieldColour)
  )
    return;
  // They are written into a style sheet: a colour and nothing else.
  const hex = /^#[0-9a-f]{3,8}$/i;
  if (!hex.test(colour) || !hex.test(field)) return;
  elementColour = colour;
  fieldColour = field;
  paintElementColour();
}

/** Tests: forget the fighter's colour. */
export function resetUiThemeForTests() {
  elementColour = "";
  fieldColour = "";
}
