/**
 * A champion with the face it shows a friend (friend-faces.ts), as one SVG:
 * its own drawing in the game's front order (creature-design.ts,
 * creatureSvgRenderer, at the game's line weight), the head tilted, its paws
 * raised, something held, and a cream line round it all.
 */
import type { CharacterId } from "@arena/shared";
import { HEAD_MARK } from "../../art/head-mark";
import type { ToldFace } from "../../art/story-faces";
import type { ArmPose } from "../../champion-redesign/registry";
import { creatureSvgRenderer } from "../../creature-design";
import {
  FRIEND_FACES,
  WAIST_UP,
  type FriendFace,
  type Moved,
} from "./friend-faces";

const NS = "http://www.w3.org/2000/svg";
/** Where the head turns: the neck, in art units. */
const NECK = "100 118";
/** The cream line's width, in art units. It goes round what is solid, never a glow. */
const RIM = 2.6;
/** Gaps up to twice this wide are cream too, so no sliver shows through. */
const GAP = 6.5;
const EVERY_DAY: ToldFace = { mood: "normal" };

const parsed = (svg: string) =>
  new DOMParser().parseFromString(svg, "image/svg+xml").documentElement;

/** The champion as the game draws it for a portrait, wearing `face`. */
const championWith = (
  id: CharacterId,
  friend: FriendFace,
  { mood, gaze }: ToldFace,
  box?: string,
  arms: ArmPose = friend.pawsUp ? "raised" : "rest",
) =>
  creatureSvgRenderer(
    id,
    "down",
    mood,
    undefined,
    false,
    arms,
    false,
    gaze,
    arms === "raised" && friend.across,
  )(undefined, box, friend.omit);

/**
 * What each portrait is made from: its row and the champion in every face the
 * row asks for. scripts/friend-portraits notes a hash of each beside the
 * pictures; tests/unit/friend-portraits.test.ts fails when one has changed.
 */
export const portraitDrawings = (): Record<string, string> =>
  Object.fromEntries(
    (Object.entries(FRIEND_FACES) as [CharacterId, FriendFace][]).map(
      ([id, friend]) => {
        const { left, right } = friend.eyes ?? {};
        const everyDay = friend.face ?? EVERY_DAY;
        const faces = [everyDay, left, right];
        return [
          id,
          JSON.stringify(friend) +
            (friend.pawsUp
              ? championWith(id, friend, everyDay, undefined, "rest")
              : "") +
            faces.map((face) => face && championWith(id, friend, face)).join(),
        ];
      },
    ),
  );

export function portraitFigure(id: CharacterId, friend: FriendFace): string {
  const { x, y, side } = friend.view ?? WAIST_UP;
  const box = `${x - side / 2} ${y - side / 2} ${side} ${side}`;
  const drawnWith = (face: ToldFace) =>
    parsed(championWith(id, friend, face, box));
  const face = friend.face ?? EVERY_DAY;
  const svg = drawnWith(face);
  const need = <T>(found: T | null | undefined, what: string): T => {
    if (!found) throw new Error(`friend-portraits: ${id} has no ${what}`);
    return found;
  };
  const one = (selector: string) => need(svg.querySelector(selector), selector);
  const draw = (into: Element, art: string) =>
    into.append(
      svg.ownerDocument.importNode(parsed(`<g xmlns="${NS}">${art}</g>`), true),
    );
  const turn = (node: Element, by: string) =>
    node.setAttribute(
      "transform",
      `${by} ${node.getAttribute("transform") ?? ""}`.trim(),
    );
  const piecesOf = (piece: Moved["piece"]) => {
    const selector = "part" in piece ? `.fighter-${piece.part}` : piece.all;
    one(selector);
    return svg.querySelectorAll(selector);
  };

  /** One eye as another of its faces has it: that face's half of the eyes. */
  const eyeOf = (told: ToldFace, half: "left" | "right") => {
    const other = drawnWith(told);
    // Its paints keep apart from the first face's, which have the same names.
    const eyes = new XMLSerializer().serializeToString(
      need(other.querySelector(".fighter-eyes"), "eyes"),
    );
    const defs = Array.from(other.querySelectorAll("defs > *"))
      .map((d) => new XMLSerializer().serializeToString(d))
      .join("");
    const own = (art: string) =>
      art
        .replace(/\bid="/g, `id="${half}-`)
        .replace(/url\(#/g, `url(#${half}-`);
    return `<defs>${own(defs)}<clipPath id="${half}-half"><rect x="${half === "left" ? 0 : 100}" y="0" width="100" height="200"/></clipPath></defs><g clip-path="url(#${half}-half)">${own(eyes)}</g>`;
  };

  /** A raised arm lies over the torso, as in the game (raisedOverTorso); one
   *  that nothing raises hangs as at rest. */
  const seatArms = () => {
    const rest = parsed(championWith(id, friend, face, box, "rest"));
    for (const arm of ["armL", "armR"] as const) {
      const raised = friend.moved?.some(
          ({ piece }) => "part" in piece && piece.part === arm,
        ),
        drawn = one(`.fighter-${arm}`);
      if (raised) one(".fighter-torso").after(drawn);
      else drawn.replaceWith(need(rest.querySelector(`.fighter-${arm}`), arm));
    }
    const known = new Set(
      Array.from(svg.querySelectorAll("[id]"), (d) => d.id),
    );
    for (const paint of Array.from(rest.querySelectorAll("defs > [id]")))
      if (!known.has(paint.id)) one("defs").append(paint);
  };

  one(".fighter-shadow").remove();
  if (friend.pawsUp) seatArms();
  if (friend.noMarks)
    one(`.fighter-head [${HEAD_MARK.split("=")[0]}]`).remove();
  if (friend.eyes) {
    const { left = face, right = face } = friend.eyes;
    const eyes = one(".fighter-eyes");
    eyes.replaceChildren();
    draw(eyes, eyeOf(left, "left") + eyeOf(right, "right"));
  }
  if (friend.ownEyes) {
    // Inside the group that sizes the head's drawings.
    const eyes = one(".fighter-eyes > g");
    eyes.replaceChildren();
    draw(eyes, friend.ownEyes);
  }
  if (friend.over) {
    const over = svg.ownerDocument.createElementNS(NS, "g");
    one(".fighter-face").append(over);
    draw(over, friend.over);
  }
  if (friend.tilt) turn(one(".fighter-face"), `rotate(${friend.tilt} ${NECK})`);
  if (friend.prop) {
    draw(one(".fighter-character"), friend.prop);
    const held = one(".fighter-character").lastElementChild!;
    if (friend.pawsUp && !friend.moved?.some(({ front }) => front))
      one(".fighter-torso").after(held);
  }
  for (const { piece, by, front } of friend.moved ?? [])
    piecesOf(piece).forEach((node) => {
      turn(node, by);
      if (front) one(".fighter-character").append(node);
    });
  draw(
    svg,
    `<filter id="friend-rim" x="-20%" y="-20%" width="140%" height="140%"><feComponentTransfer in="SourceAlpha" result="solid"><feFuncA type="linear" slope="8" intercept="-5"/></feComponentTransfer><feMorphology in="solid" operator="dilate" radius="${RIM + GAP}"/><feMorphology operator="erode" radius="${GAP}"/><feGaussianBlur stdDeviation="1.3"/><feComponentTransfer result="wide"><feFuncA type="linear" slope="6" intercept="-2"/></feComponentTransfer><feFlood flood-color="#fff6dc"/><feComposite in2="wide" operator="in" result="rim"/><feMerge><feMergeNode in="rim"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
  );
  one(".fighter-character").setAttribute("filter", "url(#friend-rim)");
  return new XMLSerializer().serializeToString(svg);
}
