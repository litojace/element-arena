import type { CharacterId } from "@arena/shared";
import { afterAll, beforeEach, expect, it, vi } from "vitest";
import {
  alongSpine,
  definitions,
  type Pt,
} from "../../apps/client/src/champion-redesign/kit";
import type { RedesignView } from "../../apps/client/src/champion-redesign/registry";
import { isHeldUp } from "../../apps/client/src/skins/free-paw";
import {
  DRAWN_WIDE,
  UNDER_MITT,
} from "../../apps/client/src/champion-redesign/plush/closed-mitt";
import type {
  handShape,
  palmShape,
} from "../../apps/client/src/skins/tailored/hand-shape";
import {
  fistOverPaw,
  freePawWide,
  handSize,
  type Wearer,
} from "../../apps/client/src/skins/tailored/hand-size";
import "../../apps/client/src/skins/tailored/index";
import {
  armLength,
  MOST_REACH,
  ownArmLength,
} from "../../apps/client/src/skins/tailored/own-arm";
import {
  tailoredFor,
  tailoredSkins,
} from "../../apps/client/src/skins/tailored/preview";
import type { sleeved } from "../../apps/client/src/skins/tailored/sleeve";
import type { TailoredLayer } from "../../apps/client/src/skins/tailored/types";
import { RAISED as LUCKY_PAW } from "../../apps/client/src/skins/tailored/wa-no-kokoro/auralynx/lucky-paw";
import { WAITING } from "../../apps/client/src/skins/tailored/waiting";
import { armsDrawnAs } from "../../apps/client/src/skins/tailored/wear";

// A paw that holds is as large as the champion's other one, a little more, and
// carries on from its forearm (owner, 26 Dec 2026: "Bàn tay cầm nắm vật còn hơi
// nhỏ so với bàn tay bên tay còn lại", "ko nhìn như bị trật và ngược").

type Drawn<F extends (...asked: never[]) => unknown> = Parameters<F>[];
/** Every hand a costume draws from its wrist, and every sleeve. */
const drawn = vi.hoisted(() => ({
  hands: [] as Drawn<typeof handShape>,
  palms: [] as Drawn<typeof palmShape>,
  sleeves: [] as Drawn<typeof sleeved>,
}));
vi.mock("../../apps/client/src/skins/tailored/hand-shape", async (original) => {
  const real =
    await original<
      typeof import("../../apps/client/src/skins/tailored/hand-shape")
    >();
  return {
    ...real,
    handShape: (...asked: Parameters<typeof real.handShape>) => {
      drawn.hands.push(asked);
      return real.handShape(...asked);
    },
    palmShape: (...asked: Parameters<typeof real.palmShape>) => {
      drawn.palms.push(asked);
      return real.palmShape(...asked);
    },
  };
});
vi.mock("../../apps/client/src/skins/tailored/sleeve", async (original) => {
  const real =
    await original<
      typeof import("../../apps/client/src/skins/tailored/sleeve")
    >();
  return {
    ...real,
    sleeved: (...asked: Parameters<typeof real.sleeved>) => {
      drawn.sleeves.push(asked);
      return real.sleeved(...asked);
    },
  };
});
beforeEach(() => {
  drawn.hands.length = drawn.palms.length = drawn.sleeves.length = 0;
});
afterAll(() => vi.restoreAllMocks());

const COSTUMES = [
  ...tailoredSkins().map((skin) => [skin, tailoredFor(skin)!] as const),
  ...Object.entries(WAITING),
];
interface Arm {
  where: string;
  dir: RedesignView;
  wearer: Wearer;
  hands: Drawn<typeof handShape>;
  palms: Drawn<typeof palmShape>;
  sleeves: Drawn<typeof sleeved>;
}
/** Every arm of every costume the game shows, in each view, at rest and raised. */
function* everyArm(): Generator<Arm> {
  for (const [skin, costume] of COSTUMES)
    for (const dir of ["down", "left", "up"] as const)
      for (const arms of ["rest", "raised"] as const) {
        const id = skin.slice(0, skin.indexOf("-")) as CharacterId,
          wearer = { id, arms };
        drawn.sleeves.length = 0;
        const layers = costume.dress({
          dir,
          facing: dir,
          armsDir: armsDrawnAs(id, dir),
          arms,
          stage: 1,
          small: false,
        });
        const sleeves = [...drawn.sleeves];
        for (const part of ["armL", "armR"] as const) {
          const layer: TailoredLayer | undefined = layers[part];
          if (!layer) continue;
          drawn.hands.length = drawn.palms.length = 0;
          const svg = [layer.under, layer.over]
            .map((piece) => piece?.({ ...definitions(part), wearer }) ?? "")
            .join("");
          // A paw that holds something up is never raised (assets.ts).
          if (arms === "raised" && isHeldUp(svg)) continue;
          const where = `${skin} ${dir} ${arms} ${part}`;
          yield {
            where,
            dir,
            wearer,
            hands: [...drawn.hands],
            palms: [...drawn.palms],
            sleeves,
          };
        }
      }
}
it("measures a champion's own paw, and names one that has none", () => {
  expect(freePawWide({ id: "terradon", arms: "rest" })).toBeGreaterThan(
    freePawWide({ id: "lumoth", arms: "rest" }),
  );
  expect(() => handSize({ id: "nobody" as CharacterId, arms: "rest" })).toThrow(
    /nobody has no paw/,
  );
});

it("closes a large paw to its own size, any other a little wider", () => {
  const share = (id: CharacterId) =>
    fistOverPaw(freePawWide({ id, arms: "rest" }));
  for (const id of ["terradon", "wombolder", "mossloth"] as const)
    expect(share(id), id).toBeCloseTo(1);
  for (const id of ["lumoth", "voltkit", "coilemur"] as const)
    expect(share(id), id).toBeCloseTo(1.12);
});

it("gives every fist, hooked paw and open palm the size of the other paw", () => {
  const seen = { fists: 0, palms: 0 };
  for (const { where, wearer, hands, palms } of everyArm()) {
    if (!hands.length && !palms.length) continue;
    const free = freePawWide(wearer),
      share = fistOverPaw(free);
    seen.fists += hands.length;
    seen.palms += palms.length;
    for (const [, , half] of hands)
      expect(((half / UNDER_MITT) * DRAWN_WIDE) / free, where).toBeCloseTo(
        share,
        1,
      );
    for (const [, , size] of palms)
      expect((size * DRAWN_WIDE) / free, where).toBeCloseTo(share, 1);
  }
  expect(seen.fists).toBeGreaterThan(100);
  expect(seen.palms).toBeGreaterThan(20);
});

/** As far as a wrist bends to the side before it looks out of joint. */
const MOST_BENT = 36;
/** Drawn upside down, so that its arm comes from below (played.ts): not as asked. */
const FROM_BELOW = Object.fromEntries(
  ["coilemur", "pangrove", "voltkit"].map((id) => [
    `${id}-starlight-idol up`,
    "the fist on the instrument's neck is turned over after it is drawn",
  ]),
);
/** Wrists that bend further, where nobody sees the bend. */
const BENT_UNSEEN: Record<string, string> = {
  ...FROM_BELOW,
  "sunbara-goldmend": "arms folded on the belly, the wrist under the sleeve",
  "pyranda-goldmend": "arms folded on the belly, the wrist under the cape",
  "cindrake-hon-viet left":
    "the wrist is behind the body, and the bamboo has to clear the muzzle",
};
const angle = ([ax, ay]: Pt, [bx, by]: Pt) => Math.atan2(by - ay, bx - ax);
/** How far a hand turns from the forearm that ends at its wrist, in degrees. */
const bendOf = (
  [wrist, middle]: Parameters<typeof handShape>,
  sleeves: Arm["sleeves"],
) => {
  const ends = sleeves
    .map(([, arm]) => {
      const [from, to] = alongSpine(arm.spine, 2, [
        Math.max(0, arm.wrist - 0.3),
        arm.wrist,
      ]);
      return {
        forearm: angle([from!.x, from!.y], [to!.x, to!.y]),
        away: Math.hypot(to!.x - wrist[0], to!.y - wrist[1]),
      };
    })
    .sort((a, b) => a.away - b.away);
  // A paw without a sleeve of the kit's (a wide cloak, a bare arm).
  if (!ends[0] || ends[0].away > 12) return undefined;
  const turn = ((angle(wrist, middle) - ends[0].forearm) * 180) / Math.PI;
  return Math.abs(((turn + 540) % 360) - 180);
};
it("carries every hand on from its forearm", () => {
  const over: string[] = [];
  let measured = 0;
  for (const { where, hands, sleeves } of everyArm())
    for (const hand of hands) {
      const bend = bendOf(hand, sleeves);
      if (bend === undefined) continue;
      if (Object.keys(BENT_UNSEEN).some((known) => where.startsWith(known)))
        continue;
      measured++;
      if (bend > MOST_BENT) over.push(`${where}: ${bend.toFixed(0)}`);
    }
  expect(over).toEqual([]);
  expect(measured).toBeGreaterThan(80);
});

/** Arms that reach further than they may, where it has to be. */
const FAR_REACH: Record<string, string> = {
  "mossloth-hon-viet down raised": "it has no raised drawing: never shown",
  "mossloth-hon-viet up raised": "it has no raised drawing: never shown",
  "mossloth-wa-no-kokoro down raised": "it has no raised drawing: never shown",
  "mossloth-wa-no-kokoro up raised": "it has no raised drawing: never shown",
  ...FROM_BELOW,
};
/** From the shoulder along the sleeve, then on to the middle of the hand. */
const reachOf = (wrist: Pt, middle: Pt, sleeves: Arm["sleeves"]) => {
  const [nearest] = sleeves
    .map(([, arm]) => {
      const end = alongSpine(arm.spine, 2, [0, arm.wrist]).at(-1)!;
      return {
        arm,
        end,
        away: Math.hypot(end.x - wrist[0], end.y - wrist[1]),
      };
    })
    .sort((a, b) => a.away - b.away);
  if (!nearest || nearest.away > 16) return undefined;
  const { arm, end } = nearest;
  return (
    armLength(arm.spine, arm.wrist) +
    Math.hypot(middle[0] - end.x, middle[1] - end.y)
  );
};
it("holds nothing further out than the champion's own arm reaches", () => {
  const over: string[] = [];
  let measured = 0;
  for (const { where, dir, wearer, hands, palms, sleeves } of everyArm()) {
    const own = ownArmLength(wearer.id, dir);
    if (!own) continue;
    for (const [wrist, middle] of [...hands, ...palms]) {
      const reach = reachOf(wrist, middle, sleeves);
      if (reach === undefined) continue;
      measured++;
      const share = reach / own;
      if (
        share > MOST_REACH &&
        !Object.keys(FAR_REACH).some((known) => where.startsWith(known))
      )
        over.push(`${where}: ${share.toFixed(2)}`);
    }
  }
  // Every arm that is over, so that a new set can mend its own.
  expect(over).toEqual([]);
  expect(measured).toBeGreaterThan(250);
});

// Its arm is its own drawing, no sleeve's, and went out half as long again as
// the other one (owner, 1 Jan 2027: "tay cầm tiền hơi dài").
it.each([
  ["front", "down"],
  ["side", "left"],
] as const)("raises the lucky cat's paw on its own arm, %s", (view, dir) => {
  const { spine, paw } = LUCKY_PAW[view],
    spots = alongSpine(spine, 200),
    away = spots.map(({ x, y }) => Math.hypot(x - paw[0], y - paw[1])),
    at = away.indexOf(Math.min(...away)) / (spots.length - 1);
  expect(Math.min(...away)).toBeLessThan(1.5);
  expect(armLength(spine, at) / ownArmLength("auralynx", dir)!).toBeLessThan(
    MOST_REACH,
  );
});
