/**
 * A story star chest, drawn: one of the four (chest-tiers.ts) in one of its
 * states, each clear without its colour. Closed: still to win, shut and a
 * little calmer. Ready: won and about to open, its lid ajar on its light,
 * rays over it. Open: its lid thrown back on an empty chest, with a check.
 *
 * One drawing for the trail's chest bar (world/chest-bar.ts) and the result
 * screen's chest moment (chest-reveal.ts). Each is drawn once and kept, so
 * the same chest is the same words every time. Its size, its shadow and the
 * ready one's glow are CSS (themes/poster/story-chests.css).
 */
import { elementToken } from "../../ui/element-token";
import {
  BOX,
  bodyShape,
  CHECK,
  CREST,
  drawBody,
  drawLid,
  drawLight,
  drawLock,
  drawMouth,
  drawOpenLid,
  drawRays,
  feetShape,
  INK,
  standing,
} from "./chest-draw";
import { CHEST_TIERS, chestTier, type ChestTier } from "./chest-tiers";

export type ChestState = "closed" | "ready" | "open";

/** How far each state's lid stands off the mouth. */
const LID_UP: Readonly<Record<ChestState, number>> = {
  closed: 0,
  ready: 4.2,
  open: 4.6,
};

const svg = (cls: string, box: string, inner: string) =>
  `<svg class="${cls}" viewBox="${box}" focusable="false">${inner}</svg>`;
const CHEST_BOX = `0 0 ${BOX.w} ${BOX.h}`;
/** The glow's box, wider and higher than the chest's (.chest-shine in CSS). */
const SHINE_BOX = `-4 -6 ${BOX.w + 8} ${BOX.h}`;

/** The ink round the whole chest: its outline, one line however it is built. */
function outline(tier: ChestTier, state: ChestState, lidAt: string) {
  const { d, crest } = tier.lid;
  const gap = LID_UP[state],
    w = tier.body.half - 0.6;
  const between = gap ? `<path d="M${-w} 0H${w}V${-gap - 1}H${-w}Z"/>` : "";
  return `<g fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"><g transform="${lidAt}"><path d="${d}" transform="translate(0 -1.8)"/><path d="${d}"/>${crest && state !== "open" ? `<path d="${CREST}"/>` : ""}</g><g transform="translate(0 ${-tier.body.tall})">${between}</g><path d="${bodyShape(tier)}${feetShape(tier)}"/></g>`;
}

function draw(i: number, state: ChestState, place: string) {
  const tier: ChestTier = CHEST_TIERS[i];
  const { cx, foot } = standing(tier);
  const mouthAt = `translate(0 ${-tier.body.tall})`,
    lidAt = `translate(0 ${-tier.body.tall - LID_UP[state]})`;
  // Its own ids in each place: a clip in a screen that is hidden clips
  // nothing in the one that shows.
  const id = `chest-${place}-${i}-${state}`;
  const lid =
    state === "open"
      ? drawOpenLid(tier, `${id}-lid`)
      : drawLid(tier, `${id}-lid`);
  const behind =
    state === "open"
      ? drawMouth(tier)
      : state === "ready"
        ? drawLight(tier, LID_UP.ready)
        : "";
  const chest = svg(
    "chest-body",
    CHEST_BOX,
    `<defs><clipPath id="${id}-lid"><path d="${tier.lid.d}"/></clipPath><clipPath id="${id}-body"><path d="${bodyShape(tier)}"/></clipPath></defs><g transform="translate(${cx} ${foot})">${outline(tier, state, lidAt)}${
      // An open lid stands behind the mouth; a shut one over its light.
      state === "open"
        ? `<g transform="${lidAt}">${lid}</g><g transform="${mouthAt}">${behind}</g>${drawBody(tier, `${id}-body`)}`
        : `<g transform="${mouthAt}">${behind}</g>${drawBody(tier, `${id}-body`)}<g transform="${lidAt}">${lid}</g>`
    }<g transform="${mouthAt}">${drawLock(tier, state === "ready" ? LID_UP.ready : 0)}</g></g>${state === "open" ? CHECK : ""}`,
  );
  const shine =
    state === "ready"
      ? svg("chest-shine", SHINE_BOX, drawRays(tier, LID_UP.ready))
      : "";
  return shine + chest;
}

const drawn = new Map<string, string>();

/** A chapter's chest as a place shows it. */
export interface ChestLook {
  /** The chapter: its chests' steps and its element. */
  chapter: { element: string; chests: readonly { stars: number }[] };
  /** Which of its chests, by the stars it takes. */
  stars: number;
  state: ChestState;
  /** Where it shows: the trail's bar or the result screen. */
  place: "trail" | "result";
}

export function chestArt({ chapter, stars, state, place }: ChestLook) {
  const tier = chestTier(chapter.chests, stars);
  const key = `${place}-${tier}-${state}`;
  let art = drawn.get(key);
  if (!art) drawn.set(key, (art = draw(tier, state, place)));
  return `<span class="chest-art is-${state}" style="--chest-el:${elementToken(chapter.element)}" aria-hidden="true">${art}</span>`;
}
