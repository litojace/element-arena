/**
 * The words that come alone on the screen, one family: a soft deep hit, and
 * before it a breath of air that runs backwards into it. The more they mean,
 * the bigger. The same in every episode (engine/end-cards.ts).
 */
import {
  envelope,
  filter,
  laidOver,
  randomFrom,
  silence,
  sound,
  struck,
} from "./dsp";
import type { Makers } from "./foley";
import { CARD_BREATH, type CardSound } from "../engine/end-cards";

interface Hit {
  /** How low it is, in Hz, and how long it rings, in seconds. */
  hz: number;
  dies: number;
  loud: number;
  /** How loud the breath before it is; it is over so long before the hit. */
  breath: number;
  gap: number;
}
const HITS: Record<CardSound, Hit> = {
  "card-small": { hz: 78, dies: 0.24, loud: 0.3, breath: 0.1, gap: 0 },
  "card-asks": { hz: 70, dies: 0.42, loud: 0.62, breath: 0.42, gap: 0 },
  // An instant of nothing before it, and nothing after.
  "card-no": { hz: 58, dies: 0.13, loud: 0.78, breath: 0.34, gap: 0.12 },
  "card-goes-on": { hz: 62, dies: 0.6, loud: 1, breath: 0.6, gap: 0 },
};
/** A soft beater on something large; its overtones are what a phone gives. */
function hit({ hz, dies }: Hit, seed: number) {
  const random = randomFrom(seed),
    felt = filter("low", 520);
  const modes = [
    { hz, dies, loud: 0.5 },
    { hz: hz * 2.02, dies: dies * 0.8, loud: 0.34 },
    { hz: hz * 3.4, dies: dies * 0.5, loud: 0.26 },
    { hz: hz * 5.1, dies: dies * 0.3, loud: 0.15 },
  ];
  return sound(
    dies * 5,
    (t) =>
      (struck(t, modes, 0.35) +
        felt.run(random() * 2 - 1) * Math.exp(-t / 0.03) * 0.7) *
      envelope(t, dies * 5, 0.006, dies),
  );
}
/** Air that swells up to its end and is gone at once. */
function breathIn(seconds: number, seed: number) {
  const random = randomFrom(seed),
    air = filter("band", 500, 0.8);
  return sound(seconds, (t, i) => {
    const k = t / seconds;
    if (i % 32 === 0) air.tune(420 + 700 * k, 0.8);
    return (
      air.run(random() * 2 - 1) * k ** 2.6 * envelope(t, seconds, 0.002, 0.012)
    );
  });
}
function card(kind: CardSound) {
  const how = HITS[kind],
    before = CARD_BREATH[kind],
    out = silence(before + how.dies * 5);
  laidOver(out, breathIn(before - how.gap, 101), 0, how.breath);
  laidOver(out, hit(how, 102), before, how.loud);
  return out;
}
export const cardSounds: Makers = Object.fromEntries(
  (Object.keys(HITS) as CardSound[]).map((kind) => [kind, () => card(kind)]),
);
