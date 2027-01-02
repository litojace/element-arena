/** The coin's mark, in COIN_ART's box before its scale (the Plaza's canvas
 * coin draws it too: plaza-gifts.ts). */
export const COIN_MARK =
  "M12 7v10M9.5 9.5c0-1 1-1.8 2.5-1.8s2.5.8 2.5 1.8-1 1.5-2.5 1.8-2.5.8-2.5 1.9 1 1.8 2.5 1.8 2.5-.8 2.5-1.8";
/**
 * The game's one coin (owner, 4 Dec 2026, "P1"): a flat gold disc
 * (--gold) in an ink ring, a darker gold ring inside and a brown mark.
 * Every coin draws this (the top bar, prices, rewards, the Journey, the
 * Plaza's icons and its canvas signs): it carries its own fill and stroke,
 * which beat what an icon's <svg> passes down (currentColor, its stroke
 * width). It fills its 24 × 24 box edge to edge.
 */
export const COIN_ART =
  '<circle cx="12" cy="12" r="12" fill="#0d0d0f" stroke="none"/>' +
  '<circle cx="12" cy="12" r="10.5" fill="#ffd65b" stroke="none"/>' +
  '<circle cx="12" cy="12" r="7.9" fill="none" stroke="#d9a12a" stroke-width="1.4"/>' +
  `<path d="${COIN_MARK}" transform="translate(12 12) scale(.875) translate(-12 -12)" fill="none" stroke="#7a4a05" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
/**
 * The round "+" beside the balance (iap/balance-button.ts): the coin's ink
 * ring, gold and brown, raised like a button. Its side shows below the face,
 * the light catches the upper edge, and the plus is cream on a brown edge.
 */
export const COIN_PLUS_ART =
  '<circle cx="12" cy="12" r="12" fill="#0d0d0f"/>' +
  '<circle cx="12" cy="12" r="10.5" fill="#d9a12a"/>' +
  '<circle cx="12" cy="11" r="9.5" fill="#ffd65b"/>' +
  '<path d="M4.6 9.2a7.8 7.8 0 0 1 14.8 0" fill="none" stroke="#ffe58f" stroke-width="1.6" stroke-linecap="round"/>' +
  '<path d="M12 7v9M7.5 11.5h9" fill="none" stroke="#7a4a05" stroke-width="5.4" stroke-linecap="round"/>' +
  '<path d="M12 6.8v8.4M7.8 11h8.4" fill="none" stroke="#fff6dd" stroke-width="2.9" stroke-linecap="round"/>';
const paths = {
  // A picture that plays: the story's film again.
  film: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m10 8.8 5.4 3.2-5.4 3.2Z"/>',
  chat: '<path d="M4 5h16v11H10l-5 4v-4H4Z"/><path d="M8 9.5h8M8 12.5h5"/>',
  shield:
    '<path d="M12 2.5 20 5.6v6.1c0 5-3.4 8.4-8 9.8-4.6-1.4-8-4.8-8-9.8V5.6Z"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z"/>',
  more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  wardrobe: '<path d="M9 6a3 3 0 0 1 6 0c0 2-3 2-3 5v1L3 18v3h18v-3l-9-6"/>',
  swipe:
    '<path d="M4 12h16M7 8l-4 4 4 4m10-8 4 4-4 4"/><path d="M9 4h6M9 20h6" opacity=".5"/>',
  help: '<path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5"/><path d="M12 17h.01"/><circle cx="12" cy="12" r="10"/>',
  // Centred in its 24 × 24 box (the teeth span 2–22 both ways), so it sits
  // in the middle of a round button.
  settings:
    '<path d="m10 2.5-.5 3-2 1-3-.5-2 3 2 2v2l-2 2 2 3 3-.5 2 1 .5 3h4l.5-3 2-1 3 .5 2-3-2-2v-2l2-2-2-3-3 .5-2-1L14 2.5Z"/><circle cx="12" cy="12" r="3"/>',
  // A letter: the chat's System tab (mail from the team).
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  friends:
    '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/>',
  leaderboard:
    '<path d="M8 3h8v5a4 4 0 0 1-8 0ZM8 5H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4M12 12v6m-5 3h10m-7-3h4v3"/>',
  // A globe: Settings → Language.
  language:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-3 3.2-3 14.8 0 18M12 3c3 3.2 3 14.8 0 18"/>',
  fullscreen: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  report: '<path d="M5 21V3m0 1c5-4 9 4 15 0v11c-6 4-10-4-15 0"/>',
  // An open book with a star: the boss bestiary and its rewards.
  bestiary:
    '<path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6Z"/><path d="M12 6v14.5"/><path d="m16 8.2.7 1.4 1.5.2-1.1 1 .3 1.5-1.4-.7-1.4.7.3-1.5-1.1-1 1.5-.2Z"/>',
  // Button icons. Simple strokes so they read at 16px next to a label.
  battle:
    '<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/><path d="M14.5 6.5 18 3h3v3l-3.5 3.5M5 14l4 4M7 17l-3 3M3 19l2 2"/>',
  leave:
    '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="m9 17-5-5 5-5M4 12h11"/>',
  enter:
    '<path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="m10 7 5 5-5 5M15 12H4"/>',
  watch:
    '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  "stop-watching":
    '<path d="m3 3 18 18M10.6 5.1Q11.3 5 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.4 3.3M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  share:
    '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  shuffle:
    '<path d="M3 7h4c4 0 6 10 10 10h4M3 17h4c1.5 0 2.7-1.4 3.7-3M14.3 10c1-1.6 1.7-3 2.7-3h4M18 4l3 3-3 3M18 14l3 3-3 3"/>',
  create:
    '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M12 8v8M8 12h8"/>',
  bot: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 8V4M9 4h6M2 13v3M22 13v3"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/>',
  // The Spire: a tapered tower, its stair winding up to a flag, the story
  // map's landmark drawn small (story/world/spire-landmark.ts; owner's pick
  // "C", 21 Dec 2026; before that, 7 Dec: an icon about climbing a tower).
  spire:
    '<path d="M3 22h18"/><path d="M6 22 9 8h6l3 14"/><path d="M7.6 18.6 15.8 15.4M8.7 12.6l6.1-2.2" stroke-width="1.7"/><path d="M12 8V1.5l5 2-5 2"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  again: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  home: '<path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  keyboard:
    '<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 15h6"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  "add-friend":
    '<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',
  admin: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6Z"/>',
  /** Your own photo. */
  camera:
    '<path d="M4 7h3.5L9 4.5h6L16.5 7H20a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5H4A1.5 1.5 0 0 1 2.5 18V8.5A1.5 1.5 0 0 1 4 7Z"/><circle cx="12" cy="13" r="3.8"/>',
  save: '<path d="M5 3h11l5 5v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M7 3v5h8V3M7 21v-7h10v7"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  /** A portrait in its ring: a frame. */
  frame:
    '<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="9.8" r="2.7"/><path d="M6.9 17.4a5.3 5.3 0 0 1 10.2 0"/>',
  /** A padlock: Lock in, and a room seat's Locked tag. */
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  /** The same padlock, open: several things opened at once. */
  unlock:
    '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7.5a4 4 0 0 1 7.8-1.2"/>',
  /** A circle struck through: Block. */
  block: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
  /** A bin: Remove, Delete. */
  trash:
    '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  /** A pencil: Change name. */
  edit: '<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>',
  /** A paper plane: Send. */
  send: '<path d="M21 3 3 10.5l7 2.5 2.5 7Z"/><path d="m10 13 4.5-4.5"/>',
  /** An "i" in a circle: a fighter's Details. */
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 11v6"/><path d="M12 7.5h.01"/>',
  cancel: '<path d="M6 6l12 12M18 6 6 18"/>',
  install:
    '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M12 7v7M9 11l3 3 3-3M11 18h2"/>',
  swap: '<path d="M4 8h15l-4-4M20 16H5l4 4"/>',
  // A shop awning over a counter.
  shop: '<path d="M3 9 5 4h14l2 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8M10 20v-5h4v5"/>',
  // A shopping cart: the Shop's cart (screens/cart/cart-view.ts).
  cart: '<path d="M2.5 4h2.6l2.3 10.6a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L21 8H6.1"/><circle cx="9.5" cy="19.6" r="1.4"/><circle cx="17.5" cy="19.6" r="1.4"/>',
  /** The same cart with a plus (put it in) and with a check (it is in). */
  "cart-add":
    '<path d="M2.5 4h2.6l2.3 10.6a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L20.4 9"/><path d="M13.6 2.6v8.4M9.4 6.8h8.4"/><circle cx="9.5" cy="19.6" r="1.4"/><circle cx="17.5" cy="19.6" r="1.4"/>',
  "cart-in":
    '<path d="M2.5 4h2.6l2.3 10.6a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.5-1.1L20.4 9"/><path d="m9.4 6.9 3.3 3.3 6-7"/><circle cx="9.5" cy="19.6" r="1.4"/><circle cx="17.5" cy="19.6" r="1.4"/>',
  // The coin: drawn in its own colours, not the button's, so it reads the
  // same everywhere (owner, 4 Dec 2026: "P1"). See COIN_ART above.
  coin: COIN_ART,
  missions:
    '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 9 1.5 1.5L12 8M8 15l1.5 1.5L12 14M14 9h3M14 15h3"/>',
  // A speaker with two sound waves.
  sound:
    '<path d="M4 9v6h4l5 4V5L8 9Z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
  // A pulse line: motion and animation.
  motion: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
  // A sofa: the Lobby's den (lobby-den-picker.ts).
  sofa: '<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3"/><path d="M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3Z"/><path d="M5 18v2M19 18v2"/>',
  sparkle:
    '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  // A paw: My Pets, beside the Wardrobe (pets-view.ts).
  paw: '<circle cx="6.5" cy="10" r="1.8"/><circle cx="10" cy="5.8" r="1.8"/><circle cx="14" cy="5.8" r="1.8"/><circle cx="17.5" cy="10" r="1.8"/><path d="M12 11.5c-2.8 0-5 3.6-5 5.8 0 1.5 1.1 2.4 2.5 2.4 1.1 0 1.6-.6 2.5-.6s1.4.6 2.5.6c1.4 0 2.5-.9 2.5-2.4 0-2.2-2.2-5.8-5-5.8Z"/>',
  // A folded map with a dashed trail: the story mode (story/world/).
  trail:
    '<path d="M3 6.5 8.5 4l7 2.5L21 4v13.5L15.5 20l-7-2.5L3 20Z"/><path d="M8.5 4v13.5M15.5 6.5V20" opacity=".45"/><path d="M5.5 15c1.5-2 3-2.5 5-2s3.5-.5 4.5-2.5 2-2.5 3.5-2.5" stroke-dasharray="1.6 2"/>',
  // A tied box: a story prize still on its way (story/world/prize-tiles.ts).
  gift: '<path d="M3.5 8h17v4h-17Z"/><path d="M5 12h14v8.5H5Z"/><path d="M12 8v12.5"/><path d="M12 8C9.5 8 7 7.2 7 5.2 7 3 10.8 2.8 12 8Zm0 0c2.5 0 5-.8 5-2.8C17 3 13.2 2.8 12 8Z"/>',
  // An open book: a story comic (story/world/).
  book: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z"/><path d="M12 6.5v13"/>',
} as const;
export type IconName = keyof typeof paths;
/**
 * Marks an icon that draws its own rim, so no bare icon's edge or shadow goes
 * round it as well (themes/poster/tokens.css, "Its own rim").
 */
export const ownRim = (name: string) =>
  name === "coin" ? " data-own-rim" : "";
export function menuIcon(name: IconName) {
  return `<svg class="menu-option-icon" data-icon="${name}"${ownRim(name)} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]}</svg>`;
}
/**
 * A small icon placed before a button's label. It takes the button's text
 * colour, so red leave buttons get a red icon. Buttons that contain one are
 * laid out as icon + label by CSS (button:has(> .button-icon)).
 */
export function buttonIcon(name: IconName) {
  return `<svg class="button-icon"${ownRim(name)} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]}</svg>`;
}
/** The coin on its own, sized by the class given (`.ui-coin`: 1em). */
export const coinIcon = (cls = "ui-coin") =>
  `<svg class="${cls}"${ownRim("coin")} viewBox="0 0 24 24" aria-hidden="true" focusable="false">${COIN_ART}</svg>`;
/** Icon + label, ready to drop inside a <button>. */
export const iconLabel = (name: IconName, label: string) =>
  `${buttonIcon(name)}<span>${label}</span>`;
