/**
 * Draws a panel's placed bubbles: their outlines and tails in one SVG under
 * the words, the words over it in the lines they were broken into.
 *
 * A bubble is painted in layers (voices.ts): all the ink of one speaker's
 * joined bubbles, then all their paper, so the two and the tail share one
 * outline. Each part pops in with its own line (story.css), once: drawn
 * again, it keeps its moment (keep-moment.ts).
 */
import { speakerTag } from "../cast";
import type { ComicBubble } from "../comic-types";
import { el } from "../panel-nodes";
import { keepMoment } from "./keep-moment";
import type { Oval } from "./oval";
import { burstPath, longer, ovalPath, tailPath } from "./outline";
import { SVG } from "./panel-bubbles";
import type { Bubble } from "./speech";
import { melts, VOICE_LOOKS, type Layer } from "./voices";

const svg = <K extends keyof SVGElementTagNameMap>(
  tag: K,
  attributes: Record<string, string | number> = {},
) => {
  const node = document.createElementNS(SVG, tag);
  for (const [name, value] of Object.entries(attributes))
    node.setAttribute(name, String(value));
  return node;
};

/** The body's outline in its voice. */
function bodyPath(body: Oval, { line, unit, voice }: Bubble["speech"]) {
  const { outline, stray } = VOICE_LOOKS[voice];
  return outline === "burst"
    ? burstPath(body, line, unit)
    : ovalPath(body, line, stray * unit);
}

/** When a bubble's parts come, and when they go. */
interface Timing {
  at: number;
  /** Its tail goes to its speaker's next line then. */
  handsOver?: number;
  /** The whole of it goes then. */
  until?: number;
}

/** One layer of one bubble, its body and tails. */
function part(bubble: Bubble, body: string, layer: Layer, timing: Timing) {
  const { unit } = bubble.speech;
  const { root } = bubble.tails[0];
  const group = svg("g", { class: `sc-part is-${layer.fill}` });
  setTiming(group, timing);
  group.style.transformOrigin = `${root.x}px ${root.y}px`;
  if (layer.shift)
    group.append(
      svg("g", {
        transform: `translate(${layer.shift * 0.6 * unit} ${layer.shift * unit})`,
      }),
    );
  const into = (group.firstElementChild as SVGGElement | null) ?? group;
  into.append(
    svg("path", {
      d: body,
      "stroke-width": 2 * layer.grow * unit,
      ...(layer.dash && {
        "stroke-dasharray": layer.dash.map((v) => v * unit).join(" "),
      }),
    }),
  );
  // With its next line there from the start, that one has the tail.
  if (timing.handsOver !== undefined && timing.handsOver <= timing.at)
    return group;
  const { grow, wide, long } = layer.tail ?? {
    grow: layer.grow,
    wide: 0,
    long: 0,
  };
  for (const tail of bubble.tails) {
    const path = svg("path", {
      class: timing.handsOver === undefined ? "sc-tail" : "sc-tail is-handed",
      d: tailPath(
        { ...longer(tail, long * unit), half: tail.half + wide * unit },
        bubble,
      ),
      "stroke-width": 2 * grow * unit,
    });
    if (timing.handsOver !== undefined)
      path.style.setProperty("--next-at", `${timing.handsOver}ms`);
    into.append(path);
  }
  return group;
}

function setTiming(node: HTMLElement | SVGElement, { at, until }: Timing) {
  node.style.setProperty("--at", `${at}ms`);
  if (until === undefined) return;
  node.classList.add("is-brief");
  node.style.setProperty("--until", `${until}ms`);
}

/** Put a bubble's words in its body, a line of text to a line. */
function letter(node: HTMLElement, bubble: Bubble, timing: Timing) {
  const { x, y, a, b, words, speech, named } = bubble;
  const { root } = bubble.tails[0];
  Object.assign(node.style, {
    left: `${x - a}px`,
    top: `${y - b}px`,
    width: `${2 * a}px`,
    height: `${2 * b}px`,
    transformOrigin: `${root.x - x + a}px ${root.y - y + b}px`,
  });
  setTiming(node, timing);
  node.style.setProperty(
    "--reach",
    `${VOICE_LOOKS[speech.voice].reach * speech.unit}px`,
  );
  node.classList.toggle("is-named", named);
  node.querySelector(".sc-words")!.replaceChildren(
    ...words.lines.map((text) => {
      const line = el("span", "sc-line");
      line.textContent = text;
      return line;
    }),
  );
}

/** Draw a panel's bubbles, or draw them again (another size, other fonts):
 *  those already said stay, and one on its way in goes on coming. */
export function drawBubbles(
  layer: HTMLElement,
  said: readonly ComicBubble[],
  bubbles: readonly Bubble[],
) {
  const drawing = layer.querySelector("svg")!;
  keepMoment(drawing, () => draw(drawing, layer, said, bubbles));
}

function draw(
  drawing: SVGSVGElement,
  layer: HTMLElement,
  said: readonly ComicBubble[],
  bubbles: readonly Bubble[],
) {
  const nodes = layer.querySelectorAll<HTMLElement>(".sc-bubble");
  drawing.replaceChildren();
  let groups: SVGGElement[] = [];
  bubbles.forEach((bubble, i) => {
    const { speech } = bubble;
    const before = bubbles[i - 1]?.speech;
    const { layers } = VOICE_LOOKS[speech.voice];
    if (!speech.follows || !before || !melts(before.voice, speech.voice)) {
      const colour = `var(--el-${speakerTag(said[i].who).element})`;
      groups = layers.map(() => svg("g"));
      for (const group of groups) group.style.setProperty("--el", colour);
      drawing.append(...groups);
    }
    const at = said[i].at ?? 0;
    const timing: Timing = {
      at,
      until: said[i].until,
      handsOver: bubbles[i + 1]?.speech.follows
        ? (said[i + 1].at ?? 0)
        : undefined,
    };
    const body = bodyPath(bubble, speech);
    layers.forEach((one, l) => {
      const drawn = part(bubble, body, one, timing);
      drawn.dataset.index = nodes[i].dataset.index;
      groups[l].append(drawn);
    });
    letter(nodes[i], bubble, timing);
  });
}
