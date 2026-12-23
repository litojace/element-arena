/**
 * Lettered words with an ink edge that is round at every corner: a comic's
 * sounds and the words over a story's fight. A text stroke's corners are
 * mitred, and Chromium has no other join for HTML words, so a Vietnamese
 * mark grew little spikes. SVG words can be round: each line's edge is one,
 * under its letters and on their baseline (themes/poster/story-lettering.css
 * sets how wide, by --edge).
 */
const SVG = "http://www.w3.org/2000/svg";

/** One line's edge. It takes no room, and starts where its letters do. */
function edgeOf(line: string) {
  const edge = document.createElementNS(SVG, "svg");
  edge.classList.add("letter-edge");
  const words = document.createElementNS(SVG, "text");
  // (Its box is 1 px high and stands on the baseline.)
  words.setAttribute("y", "1");
  words.textContent = line;
  edge.append(words);
  return edge;
}

/** Fills `host` with `text`, every line of it over its own ink edge. */
export function letter(host: HTMLElement, text: string) {
  host.classList.add("is-lettered");
  host.replaceChildren(
    ...text
      .split("\n")
      .flatMap((line, i) => [...(i ? ["\n"] : []), edgeOf(line), line]),
  );
}
