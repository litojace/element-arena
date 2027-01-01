/**
 * The front door's scene: the champions' airship over the clouds at dawn
 * (owner's pick, 29 Dec 2026, in place of the gold rays and the cutouts;
 * docs/welcome-deck.md). The title and the sign-in screens stand on the same
 * deck. Each scene is made once and kept: a screen drawn again (the server
 * answers, a form changes) gets the same pictures back, already painted.
 */
import { pictureReady } from "../art/picture-ready";
import { type CrewMember, SCENE } from "./crew";
import { FEET, FIGURE_BOX } from "./figure-box";
import {
  type DeckBox,
  PENNANT_FRAMES,
  type PictureName,
  PICTURES,
} from "./layout";

export type DeckScreen = "title" | "sign-in";
/** The longest the first scene may hold the loading curtain. */
const PATIENCE_MS = 4_000;

/** The painted pictures' addresses, by file: the ship and the sky
 *  (scripts/welcome-blender), the crew (scripts/welcome-crew). */
const painted = import.meta.glob<string>("./painted/**/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
function pictureUrl(
  name:
    | PictureName
    | "balloon"
    | "sky"
    | "sea"
    | "clouds"
    | `crew/crew-${CrewMember["id"]}`,
) {
  const url = painted[`./painted/${name}.webp`];
  if (!url) throw new Error(`welcome-deck: no painted picture "${name}"`);
  return url;
}

interface Deck {
  scene: HTMLElement;
  painted: boolean;
}
const decks = new Map<DeckScreen, Deck>();

/** Put the screen's scene in its place on the page (`[data-welcome-deck]`). */
export function boardWelcomeDeck(root: ParentNode) {
  const place = root.querySelector<HTMLElement>("[data-welcome-deck]");
  place?.replaceWith(deckFor(place.dataset.welcomeDeck as DeckScreen).scene);
}
/** The place a screen's markup leaves for its scene. */
export const welcomeDeck = (screen: DeckScreen) =>
  `<div class="welcome-deck" data-welcome-deck="${screen}" aria-hidden="true"></div>`;

/** Whether the scene on the page is painted, so the curtain may lift. */
export function welcomeDeckPainted() {
  const shown = [...decks.values()].find(({ scene }) => scene.isConnected);
  return !shown || shown.painted;
}

function deckFor(screen: DeckScreen): Deck {
  let deck = decks.get(screen);
  if (!deck) {
    const holder = document.createElement("div");
    holder.innerHTML = sceneMarkup(screen);
    const scene = holder.firstElementChild as HTMLElement;
    deck = { scene, painted: false };
    decks.set(screen, deck);
    void paint(screen, deck);
  }
  return deck;
}

async function paint(screen: DeckScreen, deck: Deck) {
  const pictures = Array.from(deck.scene.querySelectorAll("img")).map((image) =>
    pictureReady(image).catch(() => {
      const who = image.closest<HTMLElement>("[data-crew]")?.dataset.crew;
      console.warn(
        `welcome-deck: ${screen}, ${who ?? image.className} did not load`,
      );
    }),
  );
  const patience = new Promise((done) => setTimeout(done, PATIENCE_MS));
  const whole = Promise.all(pictures).then(() =>
    deck.scene.setAttribute("data-whole", ""),
  );
  await Promise.race([whole, patience]);
  deck.painted = true;
}

const image = (className: string, src: string, style = "") =>
  `<img class="${className}" src="${src}"${style && ` style="${style}"`} alt="" draggable="false">`;

/** The sky, then the ship with all that is aboard, then her balloon. */
function sceneMarkup(screen: DeckScreen) {
  const aboard = SCENE.filter(
    (thing) =>
      typeof thing === "string" ||
      screen === "title" ||
      thing.signIn !== "never",
  );
  const strip = (name: "sea" | "clouds") =>
    `<div class="deck-${name} deck-moves">${image("", pictureUrl(name)).repeat(2)}</div>`;
  return `<div class="welcome-deck" data-deck="${screen}" aria-hidden="true">${image("deck-sky deck-moves", pictureUrl("sky"))}${strip("sea")}${strip("clouds")}<div class="deck-ship deck-moves">${aboard.map((thing) => (typeof thing === "string" ? thingMarkup(thing) : crewMarkup(thing))).join("")}</div>${image("deck-balloon", pictureUrl("balloon"))}</div>`;
}

const place = ({ x, up, w, h }: DeckBox) =>
  `--x:${x};--up:${up};--w:${w};--h:${h}`;
function thingMarkup(name: PictureName) {
  const at = place(PICTURES[name]);
  // One frame of the row shows at a time (aboard/pennant.py).
  if (name === "pennant")
    return `<div class="deck-thing deck-flag" style="${at};--frames:${PENNANT_FRAMES}">${image("deck-pennant deck-moves", pictureUrl(name))}</div>`;
  const motion = name === "lantern" ? " deck-lantern deck-moves" : "";
  const drawn = image(`deck-thing${motion}`, pictureUrl(name), at);
  return name === "galley" ? drawn + STEAM : drawn;
}
/** Steam off the soup: three puffs, one after another. */
const STEAM = `<div class="deck-steam">${[0, 1, 2].map((turn) => `<i class="deck-moves" style="--turn:${turn}"></i>`).join("")}</div>`;

/** Where a figure's picture is, about its feet. */
const FIGURE_PLACE = `--l:${FIGURE_BOX[0] - FEET[0]};--t:${FIGURE_BOX[1] - FEET[1]};--w:${FIGURE_BOX[2]};--h:${FIGURE_BOX[3]}`;

/** One of the crew, still, in the middle of its job. */
function crewMarkup({ id, x, up, size, signIn, afloat }: CrewMember) {
  const classes = `deck-crew${afloat ? "" : " has-shade"}${signIn === "roomy" ? " is-roomy" : ""}`;
  return `<div class="${classes}" data-crew="${id}" style="--x:${x};--up:${up};--size:${size}">${image("", pictureUrl(`crew/crew-${id}`), FIGURE_PLACE)}</div>`;
}
