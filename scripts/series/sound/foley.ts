/** The sounds of the room, each made from what makes it: wood, air, wire. */
import type { Sound } from "../engine/scene";
import {
  envelope,
  filter,
  randomFrom,
  RATE,
  samples,
  silence,
  sound,
  struck,
} from "./dsp";

/** From inside: hollow, round, low; then the lid settling. */
function boxKnock() {
  const random = randomFrom(5);
  const thump = filter("low", 420),
    shell = filter("band", 900, 2);
  return sound(0.75, (t) => {
    const hit =
      struck(
        t,
        [
          { hz: 128, dies: 0.15, loud: 0.62 },
          { hz: 233, dies: 0.095, loud: 0.5 },
          { hz: 418, dies: 0.05, loud: 0.32 },
          { hz: 716, dies: 0.028, loud: 0.2 },
        ],
        0.12,
      ) * Math.min(1, t / 0.0015);
    const n = random() * 2 - 1;
    const skin = thump.run(n) * Math.exp(-t / 0.012) * 1.3;
    const rattles = [0.105, 0.15, 0.178].reduce(
      (sum, at, i) =>
        sum + (t > at ? Math.exp(-(t - at) / 0.006) * (0.4 - i * 0.1) : 0),
      0,
    );
    return hit + skin + shell.run(n) * rattles;
  });
}
/** Knuckles on the lid from outside: short, dry and brighter. */
function lidRap() {
  const random = randomFrom(8);
  const skin = filter("band", 1500, 1);
  return sound(
    0.3,
    (t) =>
      struck(t, [
        { hz: 262, dies: 0.045, loud: 0.42 },
        { hz: 540, dies: 0.03, loud: 0.34 },
        { hz: 1020, dies: 0.016, loud: 0.22 },
        { hz: 1730, dies: 0.008, loud: 0.12 },
      ]) *
        Math.min(1, t / 0.001) +
      skin.run(random() * 2 - 1) * Math.exp(-t / 0.005) * 0.7,
  );
}
/** The lamp dies: a click, and its light draining down the wire. */
function lampOut() {
  const random = randomFrom(3);
  const click = filter("band", 2600, 1.4);
  return sound(0.4, (t) => {
    const taps =
      Math.exp(-t / 0.003) +
      (t > 0.03 ? 0.5 * Math.exp(-(t - 0.03) / 0.003) : 0);
    const fall = 95 + 620 * Math.exp(-t / 0.07);
    return (
      click.run(random() * 2 - 1) * taps * 0.9 +
      Math.sin(2 * Math.PI * fall * t) * 0.09 * envelope(t, 0.34, 0.004, 0.28)
    );
  });
}
/** Air moving past: from one pitch to another. */
function whoosh(seconds: number, from: number, to: number, seed: number) {
  const random = randomFrom(seed);
  const air = filter("band", from, 1.6);
  return sound(seconds, (t, i) => {
    if (i % 32 === 0) air.tune(from * (to / from) ** (t / seconds), 1.6);
    return (
      air.run(random() * 2 - 1) *
      envelope(t, seconds, seconds * 0.45, seconds * 0.4)
    );
  });
}
/** Wound up in a tail: soft turns of fur, then a pat. */
function tailWrap() {
  const air = whoosh(0.62, 420, 950, 13);
  const random = randomFrom(14);
  const pat = filter("low", 260);
  return air.map((v, i) => {
    const t = i / RATE;
    const turns = 0.55 + 0.45 * Math.sin(2 * Math.PI * 6.5 * t);
    return (
      v * turns * 0.75 +
      (t > 0.5
        ? pat.run(random() * 2 - 1) * Math.exp(-(t - 0.5) / 0.04) * 1.6
        : 0)
    );
  });
}
/** Four paws find the rafter, one after the other. */
function ceilingGrab() {
  const tap = lidRap();
  const out = silence(0.7);
  [0, 0.06, 0.1, 0.17].forEach((at, n) =>
    tap.forEach((v, i) => {
      const to = samples(at) + i;
      if (to < out.length) out[to] += v * (0.5 - n * 0.07);
    }),
  );
  return out;
}
/** A little flame takes: a breath of air and two far glassy notes. */
function ember() {
  const air = whoosh(1.4, 300, 800, 21);
  return sound(2.6, (t, i) => {
    const glass =
      Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t / 0.7) +
      Math.sin(2 * Math.PI * 1318.5 * t) * Math.exp(-t / 0.5) * 0.6;
    return (air[i] ?? 0) * 0.3 + glass * 0.05 * envelope(t, 2.6, 0.25, 1);
  });
}
/** Static holding someone to a ceiling. */
function staticCling(seconds: number) {
  const random = randomFrom(31);
  const spit = filter("high", 3200);
  let crack = 0;
  return sound(seconds, (t) => {
    if (random() < 15 / RATE) crack = 0.3 + random() * 0.7;
    crack *= 0.9965;
    return (
      (spit.run((random() * 2 - 1) * crack) * 0.3 +
        Math.sign(Math.sin(2 * Math.PI * 100 * t)) * 0.006) *
      envelope(t, seconds, 0.6, 0.7)
    );
  });
}
/** Rain on a roof and a round window; no two moments alike. */
function rain(seconds: number, seed: number) {
  const random = randomFrom(seed);
  const hiss = filter("band", 2300, 0.45),
    roof = filter("low", 380),
    glass = filter("band", 2900, 7),
    sill = filter("band", 1250, 9);
  let onGlass = 0,
    onSill = 0;
  return sound(seconds, (t) => {
    const n = random() * 2 - 1;
    const gusts =
      1 + 0.16 * Math.sin(t * 0.7 + seed) + 0.1 * Math.sin(t * 1.9 + seed * 2);
    if (random() < 24 / RATE) onGlass += 0.5 + random();
    if (random() < 7 / RATE) onSill += 0.6 + random();
    onGlass *= 0.985;
    onSill *= 0.994;
    return (
      (hiss.run(n) * 0.115 + roof.run(n) * 0.1) * gusts +
      glass.run(n * onGlass) * 0.32 +
      sill.run(n * onSill) * 0.2
    );
  });
}

const MAKERS: Record<string, (s: Sound) => Float32Array> = {
  "box-knock": boxKnock,
  "lid-rap": lidRap,
  "lamp-out": lampOut,
  jump: () => whoosh(0.5, 500, 3400, 9).map((v) => v * 0.55),
  "tail-wrap": tailWrap,
  "ceiling-grab": ceilingGrab,
  ember,
  static: (s) => staticCling(s.for ?? 1),
};
export function makeSound(s: Sound): Float32Array {
  const make = MAKERS[s.kind];
  if (!make) throw new Error(`No sound called "${s.kind}" (at ${s.at} s)`);
  return make(s);
}
/** Rain is all round: one for each ear. */
export const makeRain = (seconds: number) =>
  [rain(seconds, 101), rain(seconds, 202)] as const;
