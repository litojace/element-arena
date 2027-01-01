/**
 * A panel's bubbles as markup, before they have a place: their words, their
 * speaker's name, and the drawing the outlines go into (draw-bubbles.ts).
 * Styles: themes/poster/story.css.
 */
import { t } from "../../../i18n";
import { isKeeper, speakerTag } from "../cast";
import type { BubbleVoice, ComicBubble } from "../comic-types";
import { el } from "../panel-nodes";
import { speakersOf } from "./names";

export const SVG = "http://www.w3.org/2000/svg";

/** How a line is said. */
export const voiceOf = (b: ComicBubble): BubbleVoice =>
  b.voice ?? (isKeeper(b.who) ? "grand" : "speech");

/** Its speaker's name, or both of theirs. */
const nameOf = (b: ComicBubble) =>
  speakersOf(b)
    .map((who) => speakerTag(who).name)
    .join(" & ");

function bubbleNode(b: ComicBubble, index: number) {
  const tight = b.tight ? " is-tight" : "";
  const node = el("p", `sc-bubble is-${voiceOf(b)}${tight}`, {
    "--at": `${b.at ?? 0}ms`,
  });
  node.dataset.line = b.line;
  node.dataset.who = b.who;
  node.dataset.index = String(index);
  // (Read by the checks: comic-bubble-problems.ts.)
  if (b.from !== undefined) node.dataset.from = String(b.from);
  if (b.with) node.dataset.with = b.with;
  if (b.offstage) node.dataset.offstage = b.offstage;
  // Read aloud whole, its speaker first; the letters are for the eyes.
  const aloud = el("span", "sr-only");
  aloud.textContent = `${nameOf(b)}: ${t(b.line)}`;
  const name = el("b", "sc-who");
  name.textContent = nameOf(b);
  const words = el("span", "sc-words");
  words.textContent = t(b.line);
  for (const lettered of [name, words])
    lettered.setAttribute("aria-hidden", "true");
  node.append(aloud, name, words);
  return node;
}

/** The layer of a panel its bubbles are in, or nothing where nobody speaks. */
export function bubblesLayer(bubbles: readonly ComicBubble[] = []) {
  if (!bubbles.length) return [];
  const layer = el("div", "sc-bubbles");
  const drawing = document.createElementNS(SVG, "svg");
  drawing.setAttribute("aria-hidden", "true");
  layer.append(drawing, ...bubbles.map(bubbleNode));
  return [layer];
}
