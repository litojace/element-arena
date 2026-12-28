import { describe, expect, it } from "vitest";
import type { SnoozakuCue } from "../../apps/client/src/boss-snoozaku";
import {
  SNOOZAKU_FEET,
  SNOOZAKU_SCALE,
} from "../../apps/client/src/boss-snoozaku";
import { noteBossAnchors } from "../../apps/client/src/boss-anchors/boss-anchors";
import type { PicturePlace } from "../../apps/client/src/battle/fx-pictures";
import { SNOOZAKU_MOON } from "../../apps/client/src/boss-redesign/snoozaku-moon/design";
import { eyesIn } from "../../apps/client/src/boss-redesign/snoozaku-moon/features";
import type { Landing } from "../../apps/client/src/boss-skills/kit/landings";
import { pictureOf } from "../../apps/client/src/boss-skills/kit/sheets";
import type { Stage } from "../../apps/client/src/boss-skills/kit/stage";
import {
  drawLullaby,
  drawRings,
  LULLABY_LIFE,
  lullabyWarning,
} from "../../apps/client/src/boss-skills/snoozaku/lullaby";
import { snoreWarning } from "../../apps/client/src/boss-skills/snoozaku/snore";
import { SOMNARA, type RaidWarning } from "../../packages/shared/src/raid";
import { AT_REST } from "../../scripts/boss-redesign/page/snoozaku-moves";
import { cast, pictured } from "./boss-skills-stage";

/*
 * What the moon breathes out (boss-skills/snoozaku/breath-path.ts). 28 Dec
 * 2026: the snore's big Zs and the lullaby's first notes lay over its eyes.
 */
const FACINGS = [0, 1, 2, 3, 4, 5, 6, 7];
const BOSS = { x: 800, y: 450 };
const START = 10;
/** Its stance's units on the court. */
const onCourt = (p: { x: number; y: number }) => ({
  x: BOSS.x + p.x * SNOOZAKU_SCALE,
  y: BOSS.y + SNOOZAKU_FEET + p.y * SNOOZAKU_SCALE,
});
interface Oval {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Its eyes as it stands, turned `facing`; and tells the stage where its parts are. */
function standing(stage: Stage, cue: Partial<SnoozakuCue>, facing: number) {
  const now = SNOOZAKU_MOON.stand!(
      { ...AT_REST, stride: 0, speed: 0, time: 1, lavish: true, ...cue },
      facing,
    ),
    shown = now.eyes.length ? eyesIn(now.view) : [];
  noteBossAnchors(stage.fx.scene, "somnara", {
    head: onCourt(now.head),
    core: onCourt(now.heart),
    mouth: onCourt(now.tip),
    net: now.net && onCourt(now.net),
    facing,
  });
  return now.eyes.map((eye, i): Oval => ({
    ...onCourt(eye),
    w: shown[i].w * SNOOZAKU_SCALE,
    h: shown[i].h * SNOOZAKU_SCALE,
  }));
}
/** Whether any of a picture's box is over an eye. */
function covers(p: PicturePlace, eye: Oval) {
  const [, , w, h, ax, ay, density] = pictureOf("somnara", p.frame).cell,
    // (Its scale on the sheet as it was painted.)
    scale = Math.abs(p.scaleX) * pictureOf("somnara", p.frame).across,
    near = (at: number, from: number, to: number) =>
      Math.max(from, Math.min(to, at)),
    x = near(eye.x, p.x - ax * scale, p.x + (w - ax) * scale),
    y = near(eye.y, p.y - ay * scale, p.y + (h - ay) * scale);
  expect(density).toBeGreaterThan(0);
  return Math.hypot((x - eye.x) / eye.w, (y - eye.y) / eye.h) < 1;
}
const warning = (kind: string, seconds: number) =>
  ({
    id: 3,
    kind,
    ...BOSS,
    tx: BOSS.x,
    ty: BOSS.y,
    radius: 200,
    startedAt: START,
    at: START + seconds,
  }) as RaidWarning;
const landed = (age: number) =>
  ({
    age,
    landed: START,
    kept: {},
    cast: cast("lullaby"),
  }) as unknown as Landing;

const BREATHS: Record<
  string,
  {
    seconds: number;
    cue: (u: number) => Partial<SnoozakuCue>;
    draw: (stage: Stage, age: number) => void;
  }
> = {
  "the thunder snore's Zs": {
    seconds: SOMNARA.song.seconds,
    cue: () => ({ windKind: "whale-song", windup: 1 }),
    draw: (stage) =>
      snoreWarning(stage, warning("whale-song", SOMNARA.song.seconds)),
  },
  "the notes that gather for the lullaby": {
    seconds: 1.2,
    cue: (u) => ({ windKind: "lullaby", windup: u }),
    draw: (stage) => lullabyWarning(stage, warning("lullaby", 1.2)),
  },
  "the lullaby's first notes": {
    seconds: LULLABY_LIFE,
    cue: (u) => ({ castKind: "lullaby", castAge: u * LULLABY_LIFE }),
    draw: (stage, age) => drawLullaby(stage, landed(age)),
  },
  "the notes that ride a new ring": {
    seconds: LULLABY_LIFE,
    cue: (u) => ({ castKind: "lullaby", castAge: u * LULLABY_LIFE }),
    draw: (stage, age) => {
      // (Each ring turns its own way, by its id.)
      stage.state.raid!.dreamRings = [1, 2, 3, 4].map((id) => ({
        id,
        ...BOSS,
        radius: age * SOMNARA.lullaby.speed,
        startedAt: START,
      })) as never;
      drawRings(stage);
    },
  },
};

describe.each(Object.entries(BREATHS))(
  "%s",
  (_name, { seconds, cue, draw }) => {
    it.each([
      ["High", false],
      ["Low", true],
    ])("never lie over an eye, whichever way it faces (%s)", (_level, low) => {
      const over: string[] = [];
      let seen = 0;
      for (const phase of [1, 3] as const)
        for (const facing of FACINGS)
          for (let age = 0; age < seconds; age += 1 / 30) {
            const time = START + age;
            let eyes: Oval[] = [];
            const breath = pictured(low, { boss: "somnara", time }, (stage) => {
              eyes = standing(
                stage,
                { time, phase, ...cue(age / seconds) },
                facing,
              );
              draw(stage, age);
            }).filter((p) => /^(zee|note)-/.test(p.frame));
            seen += breath.length;
            for (const p of breath)
              if ((p.alpha ?? 1) > 0.02 && eyes.some((eye) => covers(p, eye)))
                over.push(`facing ${facing} at ${age.toFixed(2)} s`);
          }
      expect(seen).toBeGreaterThan(0);
      expect(over).toEqual([]);
    });
  },
);
