import { titleTag } from "../../apps/client/src/title-tag";
import { dressTitle } from "./titles";
import "./titles.css";
import "./party.css";

/**
 * The Lobby's party with everyone's title, tried four ways:
 * none: as the game is today. head: over each head. feet: under each name,
 * in that fighter's own column. moment: one at a time, over the fighter who
 * just joined or was tapped; the others show a small mark by their name.
 */
export type PartyWay = "none" | "head" | "feet" | "moment";
export type Worn = [title: string, color: string];

/** The figures from left to right, with the box their title belongs to. */
const figures = () =>
  [
    ...document.querySelectorAll<HTMLElement>(
      "#lobby-fighter, .lobby-slot-wrap:not([hidden]) > .lobby-member",
    ),
  ].sort((a, b) => a.getBoundingClientRect().x - b.getBoundingClientRect().x);

/** The width its words really take, once they are on two lines. */
function hugWords(tag: HTMLElement) {
  const mid = tag.querySelector<HTMLElement>(".tt-mid")!,
    words = document.createRange();
  mid.style.width = "";
  words.selectNodeContents(tag.querySelector(".tt-words")!);
  const wide = Math.max(
    ...[...words.getClientRects()].map((line) => line.width),
  );
  mid.style.width = `${Math.ceil(wide) + 1}px`;
}
/** Every title of a row in its own fighter's column, on two lines at most.
 *  The row is drawn one way: with the ornaments where they all fit, else
 *  everybody's in letters alone, so nobody's looks cut. */
function fitRow(tags: HTMLElement[], room: number) {
  tags.forEach(hugWords);
  const line = parseFloat(getComputedStyle(tags[0]).lineHeight);
  const fits = tags.every(
    (tag) =>
      tag.getBoundingClientRect().width <= room &&
      tag.querySelector(".tt-words")!.getBoundingClientRect().height <
        line * 2.6,
  );
  if (fits) return;
  tags.forEach((tag) => {
    tag.dataset.column = "letters";
    hugWords(tag);
  });
}

export function wearParty(way: PartyWay, worn: Worn[], shown = 1) {
  document.querySelectorAll(".pt-title").forEach((e) => e.remove());
  const layer = document.querySelector<HTMLElement>(".lobby-layer")!;
  layer.dataset.partyTitles = way;
  if (way === "none") return;
  const all = figures();
  all.forEach((figure, i) => {
    if (way === "moment" && i !== shown) return;
    const line = document.createElement("span");
    line.className = `pt-title is-${way}`;
    line.innerHTML = titleTag(...worn[i], { scene: true, still: true });
    figure.append(line);
    const tag = line.querySelector<HTMLElement>(".title-tag")!;
    dressTitle(tag, 1);
  });
  if (way !== "feet" || all.length < 2) return;
  // A Founder title keeps its own hearts, and is short in every language.
  const tags = [
    ...document.querySelectorAll<HTMLElement>(".pt-title > [data-dressed]"),
  ];
  if (!tags.length) return;
  fitRow(tags, tags[0].parentElement!.getBoundingClientRect().width);
}

type Box = { l: number; t: number; r: number; b: number };
const boxOf = (e: Element): Box => {
  const r = e.getBoundingClientRect();
  return { l: r.left, t: r.top, r: r.right, b: r.bottom };
};
const meet = (a: Box, b: Box) =>
  Math.min(a.r, b.r) - Math.max(a.l, b.l) > 1 &&
  Math.min(a.b, b.b) - Math.max(a.t, b.t) > 1;
/** What the titles run into, in words. */
export function partyProblems() {
  const titles = [...document.querySelectorAll(".pt-title .title-tag")].map(
    (e) => ({ name: e.querySelector(".tt-words")!.textContent, box: boxOf(e) }),
  );
  const others = (
    [
      [".lobby-member figcaption, .lobby-fighter-tag:not(:empty)", "a name"],
      ["#lobby-play", "PLAY"],
      ["#lobby-party-bar", "the party bar"],
      ["#lobby-journey", "the star"],
      ["#lobby-invite .lobby-slot", "INVITE"],
      [".lobby-rail", "the menu"],
      [".hub-tabs, .lobby-tabs", "the tabs"],
    ] as const
  ).flatMap(([selector, name]) =>
    [...document.querySelectorAll<HTMLElement>(selector)]
      .filter((e) => e.offsetParent && e.getBoundingClientRect().width)
      .map((e) => ({ name, box: boxOf(e) })),
  );
  const out: string[] = [];
  titles.forEach((a, i) => {
    titles.slice(i + 1).forEach((b) => {
      if (meet(a.box, b.box)) out.push(`"${a.name}" meets "${b.name}"`);
    });
    others.forEach((b) => {
      if (meet(a.box, b.box)) out.push(`"${a.name}" meets ${b.name}`);
    });
    if (a.box.l < 0 || a.box.r > innerWidth || a.box.t < 0)
      out.push(`"${a.name}" leaves the screen`);
  });
  return out;
}
/** A fighter's size and the column each one has, in px. */
export const partySizes = () => {
  const own = document.querySelector("#lobby-fighter")!,
    size = own.getBoundingClientRect().width,
    columns = figures().map((f) => {
      const r = f.getBoundingClientRect();
      return r.x + r.width / 2;
    });
  return {
    fighter: Math.round(size),
    column: Math.round(
      Math.min(...columns.slice(1).map((x, i) => x - columns[i])),
    ),
    titles: [
      ...document.querySelectorAll<HTMLElement>(".pt-title .title-tag"),
    ].map(
      (e) =>
        `${Math.round(e.getBoundingClientRect().width)}x${Math.round(e.getBoundingClientRect().height)}${e.dataset.column ? `/${e.dataset.column}` : ""}`,
    ),
  };
};
/** On the results' stage: the same rule, under each one's place. The stage
 *  stands 16 px higher, so both lines have their room under "YOU". */
export function wearResults(worn: Worn[], across: number[], down: number) {
  const stage = document.querySelector<HTMLElement>(".rx-stage")!;
  stage.style.translate = "0 -16px";
  const tags = worn.map((w, i) => {
    const line = document.createElement("span");
    line.className = "pt-title is-feet is-results";
    line.style.left = `${across[i]}px`;
    line.style.top = `${down}px`;
    line.innerHTML = titleTag(...w, { scene: true, still: true });
    document.body.append(line);
    const tag = line.querySelector<HTMLElement>(".title-tag")!;
    dressTitle(tag, 1);
    return tag;
  });
  fitRow(tags, tags[0].parentElement!.getBoundingClientRect().width);
}
