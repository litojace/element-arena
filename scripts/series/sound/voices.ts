/** Where each voice sits, and what makes one line as loud as the next. */
import type { CharacterId } from "@arena/shared";
import type { Said } from "../engine/speech";
import { filter } from "./dsp";

/** Between the ears, -1 to 1. */
const PAN: Partial<Record<CharacterId, number>> = {
  voltkit: 0,
  pyranda: 0.22,
  mossloth: -0.22,
  cindrake: 0.1,
  coilemur: -0.12,
  shadopus: 0.16,
};
export function panOf(who: CharacterId): number {
  const pan = PAN[who];
  if (pan === undefined) throw new Error(`No voice for ${who} yet`);
  return pan;
}
/** A phone's speaker plays little below this: a line is leveled above it. */
const PHONE_FROM_HZ = 280;
/** What a spoken line is brought to there; the others, in dB beside it. */
export const SPOKEN_RMS = 0.085;
const BESIDE_SPOKEN: Record<Said, number> = {
  spoken: 0,
  whispered: -2.5,
  shouted: 3,
};

/** How much louder a line is than if it were simply spoken, in dB. */
export const besideSpoken = ({ said = "spoken" }: { said?: Said }) =>
  BESIDE_SPOKEN[said];

/** The gain that makes `line` as loud as it is meant to be. */
export function levelingOf(line: Float32Array, said: Said = "spoken") {
  const heard = filter("high", PHONE_FROM_HZ);
  let sum = 0,
    counted = 0;
  for (const v of line) {
    const h = heard.run(v);
    if (Math.abs(h) < 1e-4) continue;
    sum += h * h;
    counted++;
  }
  if (!counted) throw new Error("A line came out silent");
  const wanted = SPOKEN_RMS * 10 ** (besideSpoken({ said }) / 20);
  return wanted / Math.sqrt(sum / counted);
}
