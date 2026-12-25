/**
 * The result screen's chest moment (docs/story-rewards.md; LEAD, 21 Dec:
 * "a chest opening gets its own beat"): once the stars are in, each star
 * chest this win opened comes in on its own. Its card fades up with the
 * chest ready (chest-art.ts), its glow and rays grow as it lifts, it opens,
 * then its prizes come in one after another; no tap is asked for. Every step fades (CLAUDE.md, "Effects fade in and out, never
 * blink"); with Reduce motion or Low graphics the sheet shows it all at
 * once and nothing moves.
 */
import type { StarRevealPlan } from "../star-reveal";

/** The moment's timing (ms). */
export const CHEST_REVEAL = {
  /** After the last star lands (or all three's glow starts). */
  after: 700,
  /** A second chest after the first. */
  every: 1500,
  /** The card's fade up. */
  card: 360,
  /** From the card's start: the ready chest's glow growing, as it lifts. */
  glowAt: 200,
  glow: 600,
  /** From the card's start to the lid's fade open. */
  openAt: 1000,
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
/** The ready chest goes once the open one covers it, so none shows through. */
const FADE_OUT: Keyframe[] = [
  { opacity: 1 },
  { opacity: 1, offset: 0.5 },
  { opacity: 0 },
];
const LIFT: Keyframe[] = [
  { transform: "translateY(0)" },
  { transform: "translateY(-1.5px)" },
];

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
      const ready = card.querySelector<HTMLElement>(".chest-art.is-ready");
      const open = card.querySelector<HTMLElement>(".chest-art.is-open");
      const glow = {
        duration: CHEST_REVEAL.glow,
        delay: at + CHEST_REVEAL.glowAt,
        easing: "ease-in-out",
        fill: "backwards",
      } as const;
      ready?.querySelector(".chest-shine")?.animate(FADE_IN, glow);
      ready?.querySelector(".chest-body")?.animate(LIFT, glow);
      // The ready chest shows until its lid fades open (at rest, in CSS,
      // only the open one shows: the still sheet's).
      ready?.animate(FADE_OUT, {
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
