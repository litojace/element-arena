/**
 * The front door's scene: the champions' airship over the clouds at dawn
 * (owner's pick, 29 Dec 2026, in place of the gold rays and the cutouts;
 * docs/welcome-deck.md). The title and the sign-in screens stand on the same
 * deck. Each scene is made once and kept: a screen drawn again (the server
 * answers, a form changes) gets the same pictures back, already painted.
 */
import cloudsUrl from "./clouds.webp";
import { type CrewMember, type Place, SIGN_IN_CREW, TITLE_CREW } from "./crew";
import deckUrl from "./deck.webp";
import { crewLayers, FEET, type Layer, type Moves } from "./figure";
import skyUrl from "./sky.webp";

export type DeckScreen = "title" | "sign-in";
const CREWS: Record<DeckScreen, readonly CrewMember[]> = {
  title: TITLE_CREW,
  "sign-in": SIGN_IN_CREW,
};
/** The longest the first scene may hold the loading curtain. */
const PATIENCE_MS = 4_000;

interface Deck {
  scene: HTMLElement;
  painted: boolean;
}
const decks = new Map<DeckScreen, Deck>();

/** Put the screen's scene in its place on the page (`[data-welcome-deck]`). */
export function boardWelcomeDeck(root: ParentNode) {
  const place = root.querySelector<HTMLElement>("[data-welcome-deck]");
  if (place)
    place.replaceWith(deckFor(place.dataset.welcomeDeck as DeckScreen).scene);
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
    deck = { scene: holder.firstElementChild as HTMLElement, painted: false };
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
  await Promise.race([Promise.all(pictures), patience]);
  deck.painted = true;
}

const picture = (className: string, src: string) =>
  `<img class="${className}" src="${src}" alt="" draggable="false">`;

const sceneMarkup = (screen: DeckScreen) =>
  `<div class="welcome-deck" data-deck="${screen}" aria-hidden="true">${picture("deck-sky deck-moves", skyUrl)}<div class="deck-clouds deck-moves">${picture("", cloudsUrl)}${picture("", cloudsUrl)}</div><div class="deck-ship deck-moves">${picture("deck-boards", deckUrl)}${CREWS[screen].map(memberMarkup).join("")}</div></div>`;

function memberMarkup(member: CrewMember, turn: number) {
  const { id, at, upright, stands = "deck" } = member;
  const drawn = crewLayers(member);
  const layer = ({ moves, src, box, joint }: Layer) => {
    const [x, y, w, h] = box;
    const style = `--l:${x - FEET[0]};--t:${y - FEET[1]};--w:${w};--h:${h};--jx:${joint[0] - x};--jy:${joint[1] - y}`;
    return `<img class="deck-${moves} deck-moves" src="${src}" style="${style}" alt="" draggable="false">`;
  };
  const show = (...kinds: Moves[]) =>
    drawn
      .filter(({ moves }) => kinds.includes(moves))
      .map(layer)
      .join("");
  return `<div class="deck-crew is-on-${stands}${at.from ? ` is-from-${at.from}` : ""}${upright ? " is-upright" : ""}" data-crew="${id}" style="${placed("at", at)}${upright ? placed("up", upright) : ""}--turn:${turn}"><div class="deck-figure deck-moves">${show("body")}<div class="deck-top deck-moves">${show("head", "eyes", "lids")}</div>${show("arm-left", "arm-right", "collar")}</div></div>`;
}
/** Its places as variables: the stylesheet picks the one for the screen. */
const placed = (held: "at" | "up", { x, up, size }: Place) =>
  `--${held}-x:${x};--${held}-up:${up};--${held}-size:${size};`;
