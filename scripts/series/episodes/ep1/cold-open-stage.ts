/** Voltkit over the lid, an expert: until the lid knocks it off its feet. */
import { alive, blinks, type Speaks } from "../../engine/acting";
import { hangingLegs } from "../../engine/legs";
import { playedBy, type Acting } from "../../engine/played-by";
import type { SceneScript } from "../../engine/scene";
import type { Placed, SceneFilm } from "../../engine/stage";
import { bump, clamp, ease, jolt, mix } from "../../engine/time";
import { openTreehouse, tallAt } from "../../places/treehouse";
import {
  pawLands,
  type OverTheLid,
  type PawAt,
} from "../../props/over-the-lid";
import { COLD } from "./cold-open";

/** Its neck: behind the box, up over it, and with its chin on the lid. */
const NECK = { low: 520, up: 466, down: 474.5 } as const;
const PAWS_AT = COLD.up + 0.2;

/** The free paw: on the lid, then up beside its mouth for "hush". */
function freePaw(t: number): PawAt {
  const hushes = ease(t, COLD.hush, COLD.hush + 0.24),
    lies = pawLands(t, 622, PAWS_AT);
  if (hushes < 0.02) return lies;
  return {
    x: mix(lies.x, 627, hushes),
    up: (18 + 0.8 * Math.sin(t * 5)) * hushes,
    before: true,
    lifted: true,
  };
}
/** A nod, and the goggles hop straight: no paw of its is that long. */
const nods = (t: number) => bump(t, ...COLD.goggles);
function askew(t: number) {
  const [from, to] = COLD.goggles,
    hops = mix(from, to, 0.5);
  return (
    0.13 * (1 - ease(t, hops, hops + 0.14)) - 0.05 * bump(t, hops + 0.1, to)
  );
}
function overLid(t: number): OverTheLid {
  const down = ease(t, ...COLD.ear);
  return {
    neck: {
      x: 602 + 16 * down,
      y:
        mix(NECK.low, NECK.up, ease(t, COLD.up, COLD.up + 0.35)) +
        (NECK.down - NECK.up) * down +
        6 * nods(t) +
        0.4 * Math.sin(t * 2.6),
      turn: -0.26 * down,
      before: t >= COLD.ear[0],
    },
    bent: ease(t, COLD.ear[0], COLD.ear[1] + 0.05),
    askew: askew(t),
    pricked: 0.07 * Math.sin(t * 1.7) + 0.14 * bump(t, 2.5, 2.8),
    paws: [pawLands(t, 584, PAWS_AT + 0.06), freePaw(t)],
    tail: { sway: 0.07 * Math.sin(t * 1.9), low: 20 * (1 - ease(t, 0.3, 0.9)) },
  };
}
/** Its arms and legs in the air, -1 to 1. */
const flails = (t: number) => Math.sin((t - COLD.knock) * 22);
/** Off its feet, up and away over the right edge. */
function flung(t: number): Placed {
  const k = clamp((t - COLD.knock) / 0.55);
  return {
    id: "voltkit",
    x: 612 + 230 * k ** 1.6,
    y: 552 - 330 * k + 130 * k * k,
    tall: tallAt(578),
    turn: 0.1 + 2.9 * k,
    legs: hangingLegs(flails(t)),
  };
}
const placedAt = (t: number): Placed[] => {
  if (t >= COLD.knock) return t < COLD.knock + 0.6 ? [flung(t)] : [];
  return [
    {
      id: "voltkit",
      x: 600,
      y: 578,
      tall: tallAt(578),
      overLid: overLid(t),
    },
  ];
};
const voltkit = (t: number, speaks: Speaks): Acting => ({
  facing: "down",
  mouth: speaks(t, "voltkit") ?? (t < COLD.knock ? "shut" : "eek"),
  act(s) {
    s.shut(blinks(t, [0.62, 1.95]));
    if (t < COLD.knock) return;
    alive(s, t, 4, 0.5);
    s.p.armL.rotation = 1.9 + 0.35 * flails(t);
    s.p.armR.rotation = -1.9 + 0.35 * flails(t);
  },
});

export const coldOpenFilm = (script: SceneScript): SceneFilm => ({
  script,
  open: (studio) =>
    openTreehouse(studio, script, {
      boxNumber: 10,
      placedAt,
      poseAt: playedBy(script, { voltkit }),
      boxAt: (t) => ({
        hop: 6 * bump(t, COLD.knock, COLD.knock + 0.15),
        tip:
          0.04 * jolt(t, COLD.knock, 46, 10) * (t > COLD.knock + 0.02 ? 1 : 0),
        lid:
          15 * bump(t, COLD.knock, COLD.knock + 0.2) +
          3 * bump(t, COLD.knock + 0.21, COLD.knock + 0.32),
      }),
      lampAt: (t) => ({ power: 0.9, swing: 0.02 * Math.sin(t * 1.5) }),
    }),
});
