import { describe, expect, it } from "vitest";
import { grown } from "../../apps/client/src/boss-redesign/kit/ladder";
import { INKPURR_A } from "../../apps/client/src/boss-redesign/inkpurr/design-a";
import { LUMIWICK_BALLOON } from "../../apps/client/src/boss-redesign/lumiwick-balloon/design";
import { PRISMELL_A } from "../../apps/client/src/boss-redesign/prismell/design-a";
import { SNOOZAKU_A } from "../../apps/client/src/boss-redesign/snoozaku/design-a";
import { TIDELOTL_CASTLE } from "../../apps/client/src/boss-redesign/tidelotl-castle/design-castle";
import { TWINS_UMBRELLA } from "../../apps/client/src/boss-redesign/twins-umbrella/design-umbrella";
import { inkPose } from "../../apps/client/src/boss-inkpurr";
import { lumiwickPose } from "../../apps/client/src/boss-lumiwick";
import { prismellPose } from "../../apps/client/src/boss-prismell";
import { snoozakuPose } from "../../apps/client/src/boss-snoozaku";
import { tidelotlPose } from "../../apps/client/src/boss-tidelotl";
import { twinPose } from "../../apps/client/src/boss-vector-twins";
import * as inkpurr from "../../scripts/boss-redesign/page/inkpurr-moves";
import * as lumiwick from "../../scripts/boss-redesign/page/lumiwick-moves";
import * as prismell from "../../scripts/boss-redesign/page/prismell-moves";
import * as snoozaku from "../../scripts/boss-redesign/page/snoozaku-moves";
import * as tidelotl from "../../scripts/boss-redesign/page/tidelotl-moves";
import * as twins from "../../scripts/boss-redesign/page/twins-moves";

/** Each boss's calm pose, its temper, and a cue at rest. */
const BOSSES: Record<string, [any, any, any]> = {
  Inkpurr: [inkPose, INKPURR_A.build.temper, inkpurr.AT_REST],
  Tidelotl: [tidelotlPose, TIDELOTL_CASTLE.build.temper, tidelotl.AT_REST],
  Snoozaku: [snoozakuPose, SNOOZAKU_A.build.temper, snoozaku.AT_REST],
  Prismell: [prismellPose, PRISMELL_A.build.temper, prismell.AT_REST],
  Lumiwick: [lumiwickPose, LUMIWICK_BALLOON.build.temper, lumiwick.AT_REST],
  Fizz: [twinPose, TWINS_UMBRELLA.build.temper, twins.AT_REST],
};
/** Which chapter it is, and how far in: a chapter's own, not its bearing. */
const CHAPTER = ["phase", "turned", "stir"];

describe("the anger ladder", () => {
  it("grows from the chapter before, and from nothing when calm", () => {
    const ladder = { 2: { ears: 0.4 }, 3: { ears: 1 } },
      ears = (phase: number, turned: number) =>
        grown(ladder, phase, turned, (at) => at.ears);
    expect(ears(1, 1)).toBe(0);
    expect(ears(2, 0)).toBe(0);
    expect(ears(2, 1)).toBe(0.4);
    expect(ears(3, 0)).toBe(0.4);
    expect(ears(3, 1)).toBe(1);
  });

  it.each(Object.keys(BOSSES))(
    "%s starts a chapter as the last one left it, whatever the moment",
    (name) => {
      const [poseOf, temper, AT_REST] = BOSSES[name];
      for (const time of [1, 1.7, 2.6, 4.3])
        for (const phase of [2, 3]) {
          const cue = { ...AT_REST, lavish: true, clock: time, time },
            // One calm pose under both: only what the temper adds may differ.
            calm = poseOf({ ...cue, phase, roarAge: 99 }),
            settled = (phase: number, roarAge: number) => {
              const pose = { ...calm };
              if ("phase" in pose) pose.phase = phase;
              temper.settle(pose, { ...cue, phase, roarAge });
              return pose;
            },
            before = settled(phase - 1, 99),
            after = settled(phase, 0);
          for (const [key, value] of Object.entries(after))
            if (typeof value === "number" && !CHAPTER.includes(key))
              expect(
                Math.abs(value - (before[key] ?? 0)),
                `${name} at ${time} s, into chapter ${phase}: its ${key}`,
              ).toBeLessThan(0.02);
        }
    },
  );

  it.each(Object.keys(BOSSES).filter((name) => name !== "Inkpurr"))(
    "%s roars a chapter in with that chapter's eyes, not a laugh",
    (name) => {
      const [poseOf, temper, AT_REST] = BOSSES[name];
      for (const [phase, eyes] of [
        [2, "annoyed"],
        [3, "furious"],
      ] as const) {
        const cue = { ...AT_REST, lavish: true, phase, roarAge: 0.8 },
          pose = poseOf(cue);
        temper.settle(pose, cue);
        expect(pose.mouth).toBe("roar");
        expect(pose.expr ?? pose.look).toBe(eyes);
      }
    },
  );
});
