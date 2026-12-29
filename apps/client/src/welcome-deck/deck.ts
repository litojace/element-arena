/**
 * The front door's scene: the champions' airship over the clouds at dawn
 * (owner's pick, 29 Dec 2026, in place of the gold rays and the cutouts;
 * docs/welcome-deck.md). The title and the sign-in screens stand on the same
 * deck. Each scene is made once and kept: a screen drawn again (the server
 * answers, a form changes) gets the same pictures back, already painted.
 */
import cloudsUrl from "./clouds.webp";
import { reducedMotion } from "../reduced-motion";
import { lowGraphics } from "../graphics-quality";
import { Agent, spotStyle } from "./agent";
import { liven } from "./brain";
import { type CrewMember, SIGN_IN_CREW, TITLE_CREW } from "./crew";
import deckUrl from "./deck.webp";
import { crewLayers, FEET, type Layer, type Piece } from "./figure";
import skyUrl from "./sky.webp";

export type DeckScreen = "title" | "sign-in";
const CREWS: Record<DeckScreen, readonly CrewMember[]> = {
  title: TITLE_CREW,
  "sign-in": SIGN_IN_CREW,
};
/** The longest the first scene may hold the loading curtain. */
const PATIENCE_MS = 4_000;

/** Acts at one time: beside a form, one. */
const TOGETHER: Record<DeckScreen, number> = { title: 3, "sign-in": 1 };

interface Deck {
  scene: HTMLElement;
  crew: readonly Agent[];
  painted: boolean;
  /** Its crew is choosing what to do (brain.ts). */
  lively: boolean;
}
const decks = new Map<DeckScreen, Deck>();

/** Put the screen's scene in its place on the page (`[data-welcome-deck]`). */
export function boardWelcomeDeck(root: ParentNode) {
  const place = root.querySelector<HTMLElement>("[data-welcome-deck]");
  if (!place) return;
  const screen = place.dataset.welcomeDeck as DeckScreen;
  const deck = deckFor(screen);
  place.replaceWith(deck.scene);
  if (!deck.lively) void enliven(screen, deck);
}
async function enliven(screen: DeckScreen, deck: Deck) {
  const { scene, crew } = deck;
  deck.lively = true;
  await liven({
    crew,
    together: TOGETHER[screen],
    still: () =>
      !deck.painted ||
      document.hidden ||
      reducedMotion() ||
      lowGraphics() ||
      !!document.querySelector("#server-startup, dialog[open]"),
    gone: () => !scene.isConnected,
  });
  deck.lively = false;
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
    const elements = scene.querySelectorAll<HTMLElement>(".deck-crew");
    const crew = CREWS[screen].map((who, i) => new Agent(who, elements[i]!));
    deck = { scene, crew, painted: false, lively: false };
    decks.set(screen, deck);
    void paint(screen, deck);
  }
  return deck;
}

async function paint(screen: DeckScreen, deck: Deck) {
  const pictures = Array.from(deck.scene.querySelectorAll("img")).map((image) =>
    image.decode().catch(() => {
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

const picture = (className: string, src: string) =>
  `<img class="${className}" src="${src}" alt="" draggable="false">`;

const sceneMarkup = (screen: DeckScreen) =>
  `<div class="welcome-deck" data-deck="${screen}" aria-hidden="true">${picture("deck-sky deck-moves", skyUrl)}<div class="deck-clouds deck-moves">${picture("", cloudsUrl)}${picture("", cloudsUrl)}</div><div class="deck-ship deck-moves">${picture("deck-boards", deckUrl)}${CREWS[screen].map(memberMarkup).join("")}</div></div>`;

/** Its pictures in their places, from far to near; the head's nod together. */
function memberMarkup(member: CrewMember, turn: number) {
  const { id, spot, greets, waves } = member;
  const layers = crewLayers(member);
  const show = (...pieces: Piece[]) =>
    layers
      .filter(({ piece }) => pieces.includes(piece))
      .map(layerMarkup)
      .join("");
  const style = spotStyle(spot)
    .map(([name, value]) => `${name}:${value}`)
    .join(";");
  return `<div class="deck-crew is-on-${spot.stands}${spot.from ? ` is-from-${spot.from}` : ""}${spot.upright ? " is-upright" : ""}" data-crew="${id}" data-view="front"${waves ? " data-waves" : ""}${greets ? " data-greeting" : ""} style="${style};--turn:${turn}"><div class="deck-figure deck-moves">${show("body", "body-waving")}<div class="deck-top deck-moves">${show("head", "eyes", "glad")}</div>${show("arm-left", "arm-right", "collar")}${show("side")}</div></div>`;
}
function layerMarkup({ piece, src, box, joint }: Layer) {
  const [x, y, w, h] = box;
  const style = `--l:${x - FEET[0]};--t:${y - FEET[1]};--w:${w};--h:${h};--jx:${joint[0] - x};--jy:${joint[1] - y}`;
  return `<img class="deck-${piece} deck-moves" src="${src}" style="${style}" alt="" draggable="false">`;
}
