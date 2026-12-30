/**
 * How the game's results screen is laid out for the Reel (winner.spec.ts):
 * the game's own stage and words, but nothing to press, the winner in the
 * middle of the whole court, larger, and the words over them in one line,
 * clear of what Instagram covers (plan.ts END_KEEP).
 */
import { END_KEEP, WIDE } from "./plan";

/** Pixels of the picture per point of the page. */
export const SCALE = 2;
const pt = (px: number) => `${px / SCALE}px`;
/** The game's unit of size on this screen (results.css --u): bigger, so it
 * reads on a phone. */
const UNIT = 1.45;
/** How much larger the winner is while alone. */
const ALONE = 1.56;
/** The podium's width: its names whole on their steps. */
const PODIUM = 1240;
const MIDDLE = (END_KEEP.left + END_KEEP.right) / 2;

/** Set on the page's root as the filming starts. */
export const FILMED = "is-filmed";
const ROOT = ':root[data-ui="poster"] body .rx';

export const WINNER_LOOK = `
/* Only the results, once the match is over: no chat, toast or button. */
.${FILMED} body * { visibility: hidden !important; }
.${FILMED} :is(.rx, .rx-stage, .rx-stage *, .rx-head, .rx-head h2) { visibility: visible !important; }
${ROOT} :is(.rx-shade, .rx-soft, .rx-mode, .rx-foot, .rx-paid) { display: none; }
:root[data-ui="poster"] .rx-stage.rx-stage { --u: ${UNIT}px; --floor: 13%; }
/* Lower steps than the game's: the words are over the podium, not beside it. */
:root[data-ui="poster"] body .rx-stage.rx-stage { --step-1: 78; --step-2: 62; --step-3: 52; }
/* The win's warm sun is behind the winner. */
:root[data-ui="poster"] body .rx-stage::after {
  background: radial-gradient(56% 90% at ${(MIDDLE / WIDE.width) * 100}% 58%, rgba(255, 226, 150, 0.4), rgba(255, 200, 110, 0.04));
}
:root[data-ui="poster"] body .rx-stage .rx-scene.rx-scene {
  left: ${pt(MIDDLE - PODIUM / 2)};
  right: ${pt(WIDE.width - MIDDLE - PODIUM / 2)};
  transform-origin: 50% calc(100% - var(--floor));
  transition: transform 0.5s ease-in-out;
}
:root[data-ui="poster"] body .rx-stage .rx-scene.is-solo { transform: scale(${ALONE}); }
/* The others come in once the winner is on the way up, clear of the words. */
:root[data-ui="poster"] body .rx-stage .rx-scene:not(.is-solo) > :is(.rx-actor:not([data-place="1"]), .rx-podium) { transition: opacity 0.4s 0.25s; }
${ROOT} .rx-body.rx-body {
  left: ${pt(END_KEEP.left)};
  right: ${pt(WIDE.width - END_KEEP.right)};
  top: ${pt(END_KEEP.top + 6)};
  width: auto;
  text-align: center;
}
${ROOT} .rx-head.rx-head { position: absolute; inset: 0 0 auto; margin: 0; }
${ROOT} .rx-head.rx-head h2 {
  font-size: ${pt(122)};
  -webkit-text-stroke: ${pt(18)} var(--ink);
  paint-order: stroke fill;
  text-shadow: 0 ${pt(7)} 0 var(--ink);
}
`;
