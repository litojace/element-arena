import { RANK_TIERS } from "../../packages/shared/src/accounts";
import { titleTag } from "../../apps/client/src/title-tag";
import { titleBadge } from "./title-badges";
import { dressTitle, pickFonts } from "./titles";
import "./titles-page.css";
import "./title-badges.css";
import "./lobby-titles.css";

/** a: small icons beside the words. b: large, like a plaque's two ends. */
export type IconWay = "a" | "b";
/** One in the row: what they wear, and their rank (-1: none yet). */
export type Seat = { title: string; color: string; rank: number };
/** An icon's height in letters' heights, largest first: it shrinks before
 *  the letters do, and no word is ever cut. */
const ICONS: Record<IconWay, number[]> = {
  a: [1.7, 1.45, 1.25, 1.05],
  b: [2.7, 2.3, 1.9, 1.6, 1.3],
};
/** Never under 9 px (the lead, 2 Jan): a row that still is too wide fails. */
const LETTERS = [1, 0.95, 0.9, 0.86, 0.83];

const layer = () => document.querySelector<HTMLElement>(".lobby-layer")!;
const all = (selector: string) =>
  Array.from(document.querySelectorAll<HTMLElement>(selector));
const byPlace = (a: Element, b: Element) =>
  a.getBoundingClientRect().x - b.getBoundingClientRect().x;

/** Stands in for the rankings session's seven badges. */
const rankStandIn = (rank: number) =>
  rank < 0
    ? ""
    : `<svg class="lt-rank" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.500 17.500 5v6c0 4-3 6.500-7.500 8-4.500-1.500-7.500-4-7.500-8V5Z" fill="${RANK_TIERS[rank].color}"/></svg>`;

/** The crown, the rank badge, then the name, which alone gives way. */
function nameRow(row: HTMLElement, rank: number) {
  row.classList.add("lt-row");
  row.querySelector(".lt-rank")?.remove();
  if (!row.querySelector(".lt-name")) {
    const words = Array.from(row.childNodes).find(
      (n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim(),
    );
    if (!words) return;
    const name = document.createElement("span");
    name.className = "lt-name";
    words.replaceWith(name);
    name.append(words);
  }
  row
    .querySelector(".lt-name")!
    .insertAdjacentHTML("beforebegin", rankStandIn(rank));
}
/** A title with its icon at both ends, the right one mirrored. */
export function titleLine(seat: Seat, way: IconWay, cls: string) {
  const line = document.createElement("span");
  line.className = `lt-line ${cls}`;
  line.dataset.way = way;
  line.innerHTML = titleTag(seat.title, seat.color, {
    scene: true,
    still: true,
  });
  document.body.append(line);
  const tag = line.querySelector<HTMLElement>(".title-tag")!;
  if (!dressTitle(tag, 1)) {
    // Founder keeps its blue; its drawn hearts give way to its seal.
    delete tag.dataset.look;
    dressTitle(tag, 1);
    tag.dataset.design = "";
    tag.style.setProperty(
      "--paint",
      `linear-gradient(180deg, #fff 20%, ${seat.color} 88%)`,
    );
    tag.style.setProperty("--lip", "#27307a");
  }
  tag.querySelectorAll(".tt-end, .tt-crest").forEach((e) => e.remove());
  const icon = titleBadge(seat.title, 1);
  tag.insertAdjacentHTML("afterbegin", icon);
  tag.insertAdjacentHTML("beforeend", icon);
  const right = tag.lastElementChild!;
  right.innerHTML = `<g transform="matrix(-1 0 0 1 40 0)">${right.innerHTML}</g>`;
  return line;
}
/** The width its words really take, once they are on two lines. */
function hug(tag: HTMLElement, room: number) {
  const mid = tag.querySelector<HTMLElement>(".tt-mid")!,
    icon = tag.querySelector(".title-badge")!.getBoundingClientRect().width,
    gap = 2 * parseFloat(getComputedStyle(mid).marginLeft),
    words = document.createRange();
  mid.style.width = "";
  mid.style.maxWidth = `${room - 2 * icon - gap}px`;
  words.selectNodeContents(tag.querySelector(".tt-words") ?? mid);
  const wide = Math.max(
    ...Array.from(words.getClientRects(), (line) => line.width),
  );
  mid.style.width = `${Math.ceil(wide) + 1}px`;
  return {
    fits: wide + 2 * icon + gap <= room,
    lines: Math.round(
      mid.getBoundingClientRect().height /
        (parseFloat(getComputedStyle(tag).fontSize) * 1.25),
    ),
  };
}
/** The whole row takes one size: the first that fits everybody. */
function fitRow(lines: HTMLElement[], way: IconWay, room: number) {
  for (const k of LETTERS)
    for (const icon of ICONS[way]) {
      const ok = lines.every((line) => {
        line.style.setProperty("--icon", String(icon));
        line.style.setProperty("--lt-k", String(k));
        const s = hug(line.querySelector<HTMLElement>(".title-tag")!, room);
        return s.fits && s.lines <= 2;
      });
      if (ok) {
        const tag = lines[0].querySelector(".title-tag")!;
        return { icon, px: parseFloat(getComputedStyle(tag).fontSize) };
      }
    }
  return undefined;
}
/** Alone it keeps one line, clear of PLAY: the icons shrink, then the words. */
function fitAlone(line: HTMLElement, way: IconWay) {
  const play = document.querySelector("#lobby-play")!.getBoundingClientRect(),
    tag = line.querySelector(".title-tag")!;
  for (const k of LETTERS)
    for (const icon of ICONS[way]) {
      line.style.setProperty("--icon", String(icon));
      line.style.setProperty("--lt-k", String(k));
      const box = tag.getBoundingClientRect();
      if (box.right <= play.left - 6 || box.bottom < play.top) return;
    }
}
/** Takes the draft off: the Lobby as the game draws it today. */
export function today() {
  all(".lt-line, .lt-rank, .lt-el, .lt-card-rank").forEach((e) => e.remove());
  all(".lt-row").forEach((row) => {
    const name = row.querySelector(".lt-name");
    name?.replaceWith(...Array.from(name.childNodes));
    row.classList.remove("lt-row");
  });
  delete layer().dataset.titles;
  delete layer().dataset.edge;
}
const edged = (edge: number) => {
  layer().dataset.edge = "";
  layer().style.setProperty("--edge", `${edge}px`);
};
export function wearParty(way: IconWay, edge: number, seats: Seat[]) {
  today();
  edged(edge);
  layer().dataset.titles = "party";
  all(".lobby-fighter-tag:not(:empty), .lobby-member figcaption")
    .sort(byPlace)
    .forEach((row, i) => nameRow(row, seats[i].rank));
  const lines = all(
    "#lobby-fighter, .lobby-slot-wrap:not([hidden]) > .lobby-member",
  )
    .sort(byPlace)
    .map((figure, i) => {
      const line = titleLine(seats[i], way, "is-party");
      figure.append(line);
      return line;
    });
  return fitRow(lines, way, lines[0].getBoundingClientRect().width);
}
/** Alone: the title takes the chips' row, the element's sign goes on the
 *  fighter's name plate, and the rank badge sits on your card, where your own name is. */
export function wearAlone(way: IconWay, edge: number, seat: Seat) {
  today();
  edged(edge);
  layer().dataset.titles = "alone";
  const tags = document.querySelector<HTMLElement>(".lobby-name-tags")!,
    sign = document.createElement("span");
  sign.className = "lt-el";
  sign.append(
    document.querySelector("#lobby-fighter-element svg")!.cloneNode(true),
  );
  const line = titleLine(seat, way, "is-alone");
  document.querySelector(".lobby-name h2")!.prepend(sign);
  tags.append(line);
  fitAlone(line, way);
  const face = document
      .querySelector("#account-profile .account-avatar")!
      .getBoundingClientRect(),
    at = document.createElement("span");
  at.className = "lt-card-rank";
  at.innerHTML = rankStandIn(seat.rank);
  at.style.left = `${face.right - 13}px`;
  at.style.top = `${face.bottom - 16}px`;
  document.body.append(at);
}

export { pickFonts };

type Box = { l: number; t: number; r: number; b: number };
const boxOf = (e: Element): Box => {
  const r = e.getBoundingClientRect();
  return { l: r.left, t: r.top, r: r.right, b: r.bottom };
};
const meet = (a: Box, b: Box) =>
  Math.min(a.r, b.r) - Math.max(a.l, b.l) > 0.5 &&
  Math.min(a.b, b.b) - Math.max(a.t, b.t) > 0.5;
/** What the titles and names run into, in words. */
export function problems() {
  const own = [...all(".lt-line > .title-tag"), ...all(".lt-row")].map((e) => ({
    name: e.textContent,
    box: boxOf(e),
  }));
  const others = (
    [
      ["#lobby-play", "PLAY"],
      ["#lobby-party-bar", "the party bar"],
      ["#lobby-journey", "the star"],
      ["#lobby-invite .lobby-slot", "INVITE"],
      [".lobby-rail", "the menu"],
      [".lobby-step", "an arrow"],
      [".lobby-name h2", "the fighter's name"],
    ] as const
  ).flatMap(([selector, name]) =>
    all(selector)
      .filter((e) => e.offsetParent && e.getBoundingClientRect().width)
      .map((e) => ({ name, box: boxOf(e) })),
  );
  const out: string[] = [];
  own.forEach((a, i) => {
    for (const b of [...own.slice(i + 1), ...others])
      if (meet(a.box, b.box)) out.push(`"${a.name}" meets "${b.name}"`);
    if (a.box.l < 0 || a.box.r > innerWidth || a.box.b > innerHeight)
      out.push(`"${a.name}" leaves the screen`);
  });
  return out;
}
/** The letters in one flat color, to find them in a picture (edge.py). */
export const flatNames = (on: boolean) =>
  all(".lt-name, .lobby-fighter-tag, .lobby-member figcaption").forEach((e) =>
    on
      ? e.style.setProperty("color", "#f0f", "important")
      : e.style.removeProperty("color"),
  );
