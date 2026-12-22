/**
 * Draws every panel's balloons over its picture: one SVG a speaker's run,
 * layer by layer (all its ink, then all its paper), so two joined balloons
 * and their tails share one outline; the words stay HTML text on top.
 */
import { LOOKS, type BalloonLook } from "./balloon-look";
import { piecesOf } from "./balloon-breaks";
import { closest, layOut, tailFor, type Placed, type Speech } from "./balloon-layout";
import { bodyPath, neckPath, shorter, tailPath, type Outline } from "./balloon-outline";
import { mapPanel } from "./panel-map";

const SVG = "http://www.w3.org/2000/svg";
const KEEPERS = new Set(["cragmuff", "tidelotl", "inkpurr", "snoozaku", "prismell", "lumiwick"]);

/** A shape's layers, outermost first: colour, px past the paper's edge. */
interface Layer {
  kind: string;
  grow: number;
  shift?: number;
  dash?: string;
  /** A tail this layer draws slimmer than its body, so a double line's
   * tail ends in a point: px wider at the root, px left off its tip. */
  tail?: { wide: number; short: number; grow: number };
}

function layersOf(look: BalloonLook, voice: string, keeper: boolean): { outline: Outline; layers: Layer[]; air: number; reach: number } {
  const { line, brush } = look;
  const grand = keeper && voice !== "whisper";
  const outline: Outline = voice === "shout" ? "burst" : grand && look.join === "neck" ? "wave" : "oval";
  const air = voice === "shout" ? 1.5 : grand ? 3 : 0;
  const reach = (voice === "shout" ? (look.join === "merge" ? 12 : 10) : 1.5) + (grand ? 3.5 : 0);
  if (voice === "whisper")
    return { outline, air, reach, layers: [{ kind: "paper", grow: 0 }, { kind: "ink", grow: line, dash: look.join === "neck" ? "0.1 4.4" : "5 3.6" }, { kind: "paper", grow: 0 }] };
  if (grand && look.join === "merge")
    return { outline, air, reach, layers: [
      { kind: "ink", grow: 4.6, shift: 0.3, tail: { wide: 3.1, short: -4, grow: 1.5 } },
      { kind: "paper", grow: 2.9, tail: { wide: 2.9, short: -3.6, grow: 0 } },
      { kind: "el", grow: 1.3, tail: { wide: 1.3, short: 1, grow: 0 } },
      { kind: "paper", grow: 0, tail: { wide: 0, short: 3.6, grow: 0 } },
    ] };
  // A shifted pass of ink would double a shout's sharp tips: one heavier line.
  if (voice === "shout" && look.join === "neck")
    return { outline, air, reach, layers: [{ kind: "ink", grow: line * 1.6 }, { kind: "ink", grow: 0 }, { kind: "paper", grow: 0 }] };
  if (grand)
    return { outline, air, reach, layers: [{ kind: "ink", grow: line * 1.25, shift: brush * 1.5 }, { kind: "ink", grow: line * 1.25 }, { kind: "paper", grow: 0 }] };
  return { outline, air, reach, layers: [{ kind: "ink", grow: line, shift: brush }, { kind: "ink", grow: line }, { kind: "paper", grow: 0 }] };
}

function drawPanel(panel: HTMLElement, look: BalloonLook, named: Set<string>, locale: string) {
  const nodes = Array.from(panel.querySelectorAll<HTMLElement>(".sc-bubble"));
  panel.querySelectorAll(".sc-balloon").forEach((e) => e.remove());
  if (!nodes.length || !panel.clientWidth) return;
  if ((window as { __shownOnly?: boolean }).__shownOnly && !panel.closest(".is-current")) {
    for (const node of nodes) named.add(node.dataset.who!);
    return;
  }
  panel.classList.add("is-measuring");
  const map = mapPanel(panel);
  const pen = document.createElement("canvas").getContext("2d")!;
  let who = "";
  const speeches = nodes.map((node): Speech & { node: HTMLElement; voice: string; seed: string } => {
    const slot = node.parentElement!;
    const words = node.querySelector<HTMLElement>(".sc-words")!;
    const style = getComputedStyle(words);
    const size = parseFloat(style.fontSize);
    const unit = size / 12;
    const text = (node.dataset.text ??= words.textContent!);
    const speaker = node.dataset.who!;
    const voice = node.dataset.voice ?? "speech";
    const tag = node.querySelector<HTMLElement>(".sc-who");
    const absent = !map.figures.has(speaker);
    const shows = look.names === "always" || absent || !named.has(speaker);
    const follows = speaker === who;
    who = speaker;
    if (tag) {
      tag.classList.toggle("is-read-only", !shows);
      if (!map.figures.has(speaker)) tag.classList.add("is-away");
    }
    named.add(speaker);
    const letter = style.letterSpacing === "normal" ? 0 : parseFloat(style.letterSpacing);
    return {
      node, voice, seed: node.dataset.line!, who: speaker,
      pieces: piecesOf(text, locale),
      measure(line) {
        pen.font = `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`;
        return pen.measureText(line).width + letter * line.length;
      },
      lineHeight: parseFloat(style.lineHeight),
      unit,
      left: (parseFloat(slot.style.left) / 100) * map.width || 0,
      right: map.width * (1 - (parseFloat(slot.dataset.right ?? slot.style.right) || 0) / 100),
      top: (parseFloat(slot.style.top) / 100) * map.height,
      follows,
      sharp: voice === "shout",
      name: tag && shows ? tag.offsetWidth : 0,
      air: layersOf(look, voice, KEEPERS.has(speaker)).air,
      reach: layersOf(look, voice, KEEPERS.has(speaker)).reach,
    };
  });
  const placed = layOut(speeches, map, look);
  panel.classList.remove("is-measuring");
  if (!placed.length) throw new Error(`no room for the bubbles of ${panel.dataset.backdrop}`);
  // One SVG for each speaker's run.
  let run: { svg: SVGSVGElement; groups: SVGGElement[] } | undefined;
  placed.forEach((body, i) => {
    const speech = speeches[i];
    const { node, voice, unit, seed } = speech;
    const grandee = KEEPERS.has(speech.who);
    const { outline, layers } = layersOf(look, voice, grandee);
    if (!speech.follows || !run) {
      const svg = document.createElementNS(SVG, "svg");
      svg.setAttribute("class", "sc-balloon");
      svg.setAttribute("aria-hidden", "true");
      svg.style.setProperty("--el", node.style.getPropertyValue("--el"));
      panel.insertBefore(svg, nodes[0].parentElement);
      run = { svg, groups: layers.map(() => svg.appendChild(document.createElementNS(SVG, "g"))) };
    }
    const figure = map.figures.get(speech.who);
    const followed = speeches[i + 1]?.follows;
    const tail = tailFor(body, figure, speech, look, voice === "shout" ? 34 : 26);
    const half = tail.half * (voice === "shout" ? 1.35 : 1);
    const paths: { d: string; isTail?: boolean }[] = [{ d: bodyPath(body, outline, seed, { stray: look.stray * unit, unit }) }];
    if (!followed) paths.push({ d: tailPath({ ...tail, half }), isTail: true });
    if (speech.follows && look.join === "neck" && voice !== "shout" && speeches[i - 1].voice !== "shout") paths.push({ d: neckBetween(placed[i - 1], body, unit) });
    layers.forEach(({ kind, grow, shift = 0, dash, tail: own }, l) => {
      const part = document.createElementNS(SVG, "g");
      part.setAttribute("class", `sc-balloon-part is-${kind}${voice === "shout" ? " is-sharp" : ""}`);
      part.style.setProperty("--at", node.style.getPropertyValue("--at"));
      part.style.transformOrigin = `${tail.root.x}px ${tail.root.y}px`;
      for (const { d, isTail } of paths) {
        const path = document.createElementNS(SVG, "path");
        const slim = isTail ? own : undefined;
        path.setAttribute("d", slim ? tailPath(shorter({ ...tail, half: half + slim.wide * unit }, slim.short * unit)) : d);
        path.setAttribute("stroke-width", String(2 * (slim ?? { grow }).grow * unit));
        if (dash && !isTail) {
          path.setAttribute("stroke-dasharray", dash.split(" ").map((v) => Number(v) * unit).join(" "));
          if (look.join === "neck") path.setAttribute("stroke-linecap", "round");
        }
        if (isTail) path.setAttribute("class", "is-tail");
        if (shift) path.setAttribute("transform", `translate(${shift * 0.6 * unit} ${shift * unit})`);
        part.append(path);
      }
      run!.groups[Math.min(l, run!.groups.length - 1)].append(part);
    });
    setWords(speech, body, tail.root);
  });
}

const voiceOf = (node: HTMLElement) => node.dataset.voice ?? "speech";

function neckBetween(p: Placed, q: Placed, unit: number) {
  const [a, b] = closest(p, q);
  const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const into = 9 * unit;
  const step = { x: ((b.x - a.x) / l) * into, y: ((b.y - a.y) / l) * into };
  return neckPath({ x: a.x - step.x, y: a.y - step.y }, { x: b.x + step.x, y: b.y + step.y }, 6 * unit);
}

function setWords(speech: Speech & { node: HTMLElement }, body: Placed, root: { x: number; y: number }) {
  const { node } = speech;
  const words = node.querySelector<HTMLElement>(".sc-words")!;
  node.style.setProperty("--reach", `${(speech.reach - 1.5) * speech.unit}px`);
  node.classList.toggle("is-named", speech.name > 0);
  words.replaceChildren(
    ...body.cut.lines.flatMap((line, i) => {
      const span = document.createElement("span");
      span.textContent = line;
      return i ? [document.createTextNode(" "), span] : [span];
    }),
  );
  Object.assign(node.style, {
    left: `${body.x - body.a}px`,
    top: `${body.y - body.b}px`,
    width: `${2 * body.a}px`,
    height: `${2 * body.b}px`,
    transformOrigin: `${root.x - body.x + body.a}px ${root.y - body.y + body.b}px`,
  });
}

export function drawBalloons(root: HTMLElement, id: "a" | "b") {
  const named = new Set<string>();
  const locale = document.documentElement.lang || "en";
  root.dataset.balloon = id;
  root.querySelectorAll<HTMLElement>(".sc-bubble-slot").forEach((slot) => {
    slot.dataset.right ??= slot.style.right;
  });
  root.querySelectorAll<HTMLElement>(".sc-panel").forEach((panel) => drawPanel(panel, LOOKS[id], named, locale));
}
