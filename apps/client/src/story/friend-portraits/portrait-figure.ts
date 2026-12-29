/**
 * A champion with the face it shows a friend (friend-faces.ts), as one SVG:
 * its own part drawings in the game's front order (creature-design.ts,
 * creatureSvgRenderer, at the game's line weight), the head tilted, the
 * eyes and mouth swapped, a paw raised, and a cream line round it all.
 */
import type { CharacterId } from "@arena/shared";
import { HEAD_MARK } from "../../art/head-mark";
import { creatureSvgRenderer } from "../../creature-design";
import { creaturePalette } from "../../creature-palette";
import { WAIST_UP, type FriendFace } from "./friend-faces";

/** The blush, and its little lines, creature-design.ts puts on the cheeks. */
const BLUSH = '[fill="#ff8fb0"], [fill="#c2268a"], [stroke="#ff6f6f"]';
/** Claws are drawn bare, in cream: lost on the cream line round the figure. */
const CLAWS = '[stroke="#f6eccf"], [stroke="#f4ead8"]';
const NS = "http://www.w3.org/2000/svg";
/** Where the head turns: the neck, in art units. */
const NECK = "100 118";
/** The cream line's width, in art units. It goes round what is solid, never a glow. */
const RIM = 2.6;
/** Gaps up to twice this wide are cream too, so no sliver shows through. */
const GAP = 6.5;

export function portraitFigure(id: CharacterId, face: FriendFace): string {
  const { x, y, side } = face.view ?? WAIST_UP;
  const box = `${x - side / 2} ${y - side / 2} ${side} ${side}`;
  const svg = new DOMParser().parseFromString(
    creatureSvgRenderer(id, "down")(undefined, box, face.omit),
    "image/svg+xml",
  ).documentElement;
  const need = <T>(found: T | null | undefined, what: string): T => {
    if (!found) throw new Error(`friend-portraits: ${id} has no ${what}`);
    return found;
  };
  const one = (selector: string) => need(svg.querySelector(selector), selector);
  const draw = (into: Element, art: string) => {
    const g = new DOMParser().parseFromString(
      `<g xmlns="${NS}">${art}</g>`,
      "image/svg+xml",
    ).documentElement;
    into.append(svg.ownerDocument.importNode(g, true));
  };
  const drawing = (path: string) => one(`path[d="${path}"]`);
  const turn = (node: Element, by: string) =>
    node.setAttribute(
      "transform",
      `${by} ${node.getAttribute("transform") ?? ""}`.trim(),
    );

  one(".fighter-shadow").remove();
  if (face.noMarks) one(`.fighter-head [${HEAD_MARK.split("=")[0]}]`).remove();
  // Its usual blush runs past the face's edge: each face draws its own.
  one(".fighter-head")
    .querySelectorAll(BLUSH)
    .forEach((spot) => spot.remove());
  for (const path of face.hide) drawing(path).remove();
  for (const selector of face.strip ?? []) {
    one(selector);
    svg.querySelectorAll(selector).forEach((piece) => piece.remove());
  }
  // Each claw gets the figure's outline, from a wider dark line under it.
  svg.querySelectorAll(CLAWS).forEach((claw) => {
    const edge = claw.cloneNode() as Element;
    edge.setAttribute("stroke", creaturePalette[id].dark);
    edge.setAttribute(
      "stroke-width",
      String(Number(claw.getAttribute("stroke-width")) + 2.6),
    );
    claw.before(edge);
  });
  // Each part's art sits in its proportions' group: draw inside it.
  const eyes = one(".fighter-eyes > g");
  eyes.replaceChildren();
  draw(eyes, face.eyes);
  draw(one(".fighter-head > g"), face.drawn);
  if (face.over) draw(one(".fighter-flame > g"), face.over);
  if (face.emptyHands) one("[data-held]").remove();
  if (face.tilt) turn(one(".fighter-face"), `rotate(${face.tilt} ${NECK})`);
  if (face.prop) draw(one(".fighter-character"), face.prop);
  for (const { part, by, front } of face.parts ?? []) {
    const node = one(`.fighter-${part}`);
    turn(node, by);
    if (front) one(".fighter-character").append(node);
  }
  draw(
    svg,
    `<filter id="friend-rim" x="-20%" y="-20%" width="140%" height="140%"><feComponentTransfer in="SourceAlpha" result="solid"><feFuncA type="linear" slope="8" intercept="-5"/></feComponentTransfer><feMorphology in="solid" operator="dilate" radius="${RIM + GAP}"/><feMorphology operator="erode" radius="${GAP}"/><feGaussianBlur stdDeviation="1.3"/><feComponentTransfer result="wide"><feFuncA type="linear" slope="6" intercept="-2"/></feComponentTransfer><feFlood flood-color="#fff6dc"/><feComposite in2="wide" operator="in" result="rim"/><feMerge><feMergeNode in="rim"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
  );
  one(".fighter-character").setAttribute("filter", "url(#friend-rim)");
  return new XMLSerializer().serializeToString(svg);
}
