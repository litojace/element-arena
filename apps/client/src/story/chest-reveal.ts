/**
 * The result screen's chest moment (docs/story-rewards.md; LEAD, 21 Dec:
 * "a chest opening gets its own beat"): once the stars are in, each star
 * chest this win opened comes in on its own. Its card fades up, the
 * closed chest fades into the open one, then its prizes come in one after
 * another. Every step fades (CLAUDE.md, "Effects fade in and out, never
 * blink"); with Reduce motion or Low graphics the sheet shows it all at
 * once and nothing moves.
 */
import type { StarRevealPlan } from "./star-reveal";

/** The moment's timing (ms). */
export const CHEST_REVEAL = {
  /** After the last star lands (or all three's glow starts). */
  after: 700,
  /** A second chest after the first. */
  every: 900,
  /** The card's fade up. */
  card: 360,
  /** From the card shown to the lid's fade open. */
  openAt: 380,
  open: 320,
  /** From the lid open to the first prize, and between prizes. */
  prizeAt: 260,
  prizeEvery: 160,
  prize: 300,
} as const;

/** When the first chest comes in, after the stars' plan. */
export function chestRevealStart(plan: StarRevealPlan) {
  const last = plan.beats[plan.beats.length - 1];
  return (plan.allAt ?? last?.at ?? 0) + CHEST_REVEAL.after;
}

const FADE_UP: Keyframe[] = [
  { opacity: 0, transform: "translateY(8px)" },
  { opacity: 1, transform: "translateY(0)" },
];
const FADE_IN: Keyframe[] = [{ opacity: 0 }, { opacity: 1 }];
const FADE_OUT: Keyframe[] = [{ opacity: 1 }, { opacity: 0 }];

/** Play each `.story-pay.is-chest` in `root`, from `start` ms on. */
export function animateChestReveal(root: ParentNode, start: number) {
  root
    .querySelectorAll<HTMLElement>(".story-pay.is-chest")
    .forEach((card, i) => {
      const at = start + i * CHEST_REVEAL.every;
      const ease = "cubic-bezier(.2,.7,.3,1)";
      card.animate(FADE_UP, {
        duration: CHEST_REVEAL.card,
        delay: at,
        easing: ease,
        fill: "backwards",
      });
      const opens = at + CHEST_REVEAL.openAt;
      const closed = card.querySelector<SVGElement>(".story-chest-closed");
      const open = card.querySelector<SVGElement>(".story-chest-open");
      // The closed chest shows until its lid fades open (at rest, in CSS,
      // only the open one shows: the still sheet's).
      closed?.animate(FADE_OUT, {
        duration: CHEST_REVEAL.open,
        delay: opens,
        fill: "backwards",
      });
      open?.animate(FADE_IN, {
        duration: CHEST_REVEAL.open,
        delay: opens,
        fill: "backwards",
      });
      card
        .querySelectorAll<HTMLElement>(".story-pay-row > *")
        .forEach((prize, n) =>
          prize.animate(FADE_UP, {
            duration: CHEST_REVEAL.prize,
            delay:
              opens +
              CHEST_REVEAL.open +
              CHEST_REVEAL.prizeAt +
              n * CHEST_REVEAL.prizeEvery,
            easing: ease,
            fill: "backwards",
          }),
        );
    });
}
